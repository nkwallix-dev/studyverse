'use strict';
// Bounded, resumable production migration. No player values or UIDs in public logs.
// Dry-run is default. Apply only through the dedicated, reviewed rollout workflow.
const assert=require('node:assert/strict');
const {codec,planner}=require('../public/shared/firestore-data.js');
const project='studyverse-logins';
const db='projects/'+project+'/databases/(default)/documents';
const url='https://firestore.googleapis.com/v1/'+db;
const mode=process.env.MIGRATION_MODE||'check';
const token=process.env.GCLOUD_ACCESS_TOKEN;
const bytes=s=>Buffer.byteLength(s,'utf8');
const maxAccounts=30,maxWrites=1000,maxReads=2500;
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const own=(o,k)=>Object.hasOwn(o,k);
let reads=0,writes=0;
function fail(code){throw Error(code);}
function log(data){console.log('MIGRATION '+JSON.stringify(data));}
function uidOf(doc){const uid=doc?.name?.slice((db+'/users/').length);if(!doc?.name?.startsWith(db+'/users/')||! /^[A-Za-z0-9_-]{1,128}$/.test(uid||''))fail('INVALID_ACCOUNT_PATH');return uid;}
function validSnapshot(s){
 const p=s?.profile;
 if(s?.version!==1||!p||typeof p.nickname!=='string'||!p.nickname.trim()||!Number.isFinite(p.xp)||p.xp<0||!Number.isFinite(p.tokens)||p.tokens<0||!Array.isArray(p.inventory)||!p.inventory.every(i=>typeof i==='string')||!p.equipped||typeof p.equipped!=='object'||Array.isArray(p.equipped)||!s.trainers||typeof s.trainers!=='object'||Array.isArray(s.trainers))fail('INVALID_LEGACY_PROFILE');
}
function pathUrl(name){if(!name.startsWith(db+'/'))fail('FOREIGN_DOCUMENT');return url+'/'+name.slice(db.length+1).split('/').map(encodeURIComponent).join('/');}
async function request(endpoint,body){
 const r=await fetch(endpoint,{headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
 if(!r.ok){
  let status='';try{status=(await r.json()).error?.status||'';}catch{}
  const e=Error('API_'+r.status+(/^[A-Z_]{1,60}$/.test(status)?'_'+status:''));e.http=r.status;e.status=status;throw e;
 }
 return r.json();
}
async function get(name,readTime){
 if(++reads>maxReads)fail('READ_BUDGET');
 return request(pathUrl(name)+(readTime?'?readTime='+encodeURIComponent(readTime):''));
}
async function list(){
 const docs=[];let page='';
 do{
  const result=await request(url+'/users?pageSize=50'+(page?'&pageToken='+encodeURIComponent(page):''));
  const batch=result.documents||[];reads+=batch.length;
  docs.push(...batch);page=result.nextPageToken||'';
  if(docs.length>maxAccounts||reads>maxReads)fail('ACCOUNT_BUDGET');
 }while(page);
 return docs;
}
function makePlan(doc){
 const uid=uidOf(doc),legacy=JSON.parse(doc.fields.profile.stringValue);validSnapshot(legacy);
 const p=planner.planMigration(project,uid,doc);
 if(!equal(codec.joinSnapshot(p.documents),legacy))fail('ROUNDTRIP_MISMATCH');
 if(bytes(p.legacyPayload)>850000)fail('BACKUP_SIZE_BUDGET');
 // The exact legacy snapshot is retained in an admin-only archive, outside the live account root.
 const backup=db+'/migrationBackups/'+uid;
 const rootWrite=p.request.writes.at(-1);
 rootWrite.updateMask.fieldPaths.push('profile');
 p.request.writes.splice(-1,0,{update:{name:backup,fields:{profile:{stringValue:p.legacyPayload},updatedAt:{timestampValue:p.legacyUpdatedAt},schemaVersion:{integerValue:'1'}}},currentDocument:{exists:false}});
 if(p.request.writes.length>100||bytes(JSON.stringify(p.request))>4*1024*1024)fail('COMMIT_BUDGET');
 return {...p,uid,backup,legacy};
}
async function verify(plan,stamp){
 const root=await get(plan.root,stamp);
 if(root.fields.profile!==undefined||root.fields.schemaVersion?.integerValue!=='2'||root.fields.revision?.integerValue!=='0')fail('ROOT_VERIFICATION');
 const backup=await get(plan.backup,stamp);
 if(backup.fields.profile?.stringValue!==plan.legacyPayload||backup.fields.updatedAt?.timestampValue!==plan.legacyUpdatedAt)fail('BACKUP_VERIFICATION');
 const parts=[];
 for(const path of Object.keys(plan.documents))parts.push(await get(plan.root+'/'+path,stamp));
 const reconstructed=planner.readVersioned(project,plan.uid,root,parts);
 if(!equal(reconstructed.documents,plan.documents)||!equal(reconstructed.snapshot,plan.legacy))fail('READBACK_MISMATCH');
}
async function verifyCurrent(doc){
 const uid=uidOf(doc),stamp=doc.updateTime;
 const manifestDoc=await get(doc.name+'/state/manifest');
 const manifest=JSON.parse(manifestDoc.fields.payload.stringValue);
 if(!Array.isArray(manifest.paths)||manifest.paths.length>98||new Set(manifest.paths).size!==manifest.paths.length)fail('MANIFEST_INVALID');
 const parts=[manifestDoc];
 for(const path of manifest.paths){
  if(typeof path!=='string'||! /^(state\/[a-z-]+|(?:learning|seasons|segments)\/id-[A-Za-z0-9_.!~*'()%\-]*|companions\/kenny-2026)$/.test(path))fail('MANIFEST_PATH');
  parts.push(await get(doc.name+'/'+path));
 }
 const root=await get(doc.name);
 if(root.updateTime!==stamp)fail('CONCURRENT_VERIFICATION');
 const result=planner.readVersioned(project,uid,root,parts);
 validSnapshot(result.snapshot);
 return result;
}
async function commit(requestBody){
 const n=requestBody.writes.length;if(writes+n>maxWrites)fail('WRITE_BUDGET');
 // Count attempted writes conservatively, including retries.
 writes+=n;
 const r=await request(url+':commit',requestBody);
 if(!r.commitTime||r.writeResults?.length!==n)fail('COMMIT_RESPONSE');
 return r.commitTime;
}
async function activateNewAccounts(){
 const name=db+'/schemaMigrations/v2';
 const fields={enabled:{booleanValue:true},allowNew:{booleanValue:true},allowExisting:{booleanValue:false}};
 let current=null;
 try{current=await get(name);}catch(e){if(e.http!==404)throw e;}
 if(current&&!equal(current.fields,fields))fail('UNEXPECTED_MIGRATION_CONTROL');
 if(!current)await commit({writes:[{update:{name,fields},currentDocument:{exists:false}}]});
 const confirmed=await get(name);
 if(!equal(confirmed.fields,fields))fail('CONTROL_VERIFICATION');
 log({stage:'new_accounts_enabled',enabled:true,allowNew:true,allowExisting:false});
}
async function run(){
 if(!token||!['check','apply','activate'].includes(mode))fail('CONFIG');
 const docs=await list();
 const plans=[];let existing=0,bad=0,legacyBytes=0,splitBytes=0,parts=0,largest=0;
 for(const doc of docs){
  try{
   if(doc.fields.schemaVersion!==undefined){
    await verifyCurrent(doc);existing++;continue;
   }
   const p=makePlan(doc),m=codec.measure(p.legacy);
   plans.push(p);legacyBytes+=bytes(p.legacyPayload);splitBytes+=m.splitPayloadBytes;parts+=m.documentCount;largest=Math.max(largest,m.largestPayloadBytes);
  }catch(e){bad++;log({stage:'preflight_issue',reason:/^[A-Z0-9_]{1,100}$/.test(e.message)?e.message:'INVALID_OR_UNSUPPORTED_SNAPSHOT'});}
 }
 const plannedWrites=plans.reduce((n,p)=>n+p.request.writes.length,0);
 log({stage:'preflight',accounts:docs.length,ready:plans.length,alreadyV2:existing,invalid:bad,legacyBytes,splitBytes,parts,largestPartBytes:largest,plannedWrites,estimatedVerificationReads:parts+plans.length*2,readBudget:maxReads,writeBudget:maxWrites,mode});
 if(bad||plannedWrites+30>maxWrites||reads+parts+plans.length*5>maxReads)fail('PREFLIGHT_BLOCKED');
 if(mode==='check')return;
 // Smallest account first; never migrate a later account if the previous commit fails verification.
 plans.sort((a,b)=>a.request.writes.length-b.request.writes.length);
 let migrated=0,deferred=0;
 for(let p of plans){
  try{
   const fresh=await get(p.root);
   if(fresh.fields.schemaVersion!==undefined){await verifyCurrent(fresh);existing++;continue;}
   p=makePlan(fresh);
   const stamp=await commit(p.request);
   await verify(p,stamp);
   migrated++;
  }catch(e){
   // CAS rejects stale snapshots, and no partial writes occur. Stop rather than force overwrite.
   deferred=plans.length-migrated;
   log({stage:'migration_stopped',migrated,deferred,reason:/^[A-Z0-9_]{1,100}$/.test(e.message)?e.message:'VERIFICATION_FAILED'});
   fail('MIGRATION_STOPPED');
  }
 }
 if(mode==='activate')await activateNewAccounts();
 const final=await list();let verified=0;
 for(const d of final){
  if(d.fields.schemaVersion?.integerValue!=='2')fail('LEGACY_REMAINS');
  await verifyCurrent(d);verified++;
 }
 log({stage:'completed',migrated,alreadyV2:existing,verified,reads,writes});
}
if(require.main===module)run().catch(e=>{log({stage:'blocked',reason:/^[A-Z0-9_]{1,100}$/.test(e.message)?e.message:'UNEXPECTED_ERROR',reads,writes});process.exitCode=1;});
module.exports={makePlan,validSnapshot};
