#!/usr/bin/env node
'use strict';
/**
 * Admin-only PUBLIC DISPLAY LEVEL sync. Never accepts a browser-supplied
 * level, never modifies private saves, wallets, tokens, inventories or titles.
 * Reads existing legacy (currently client-editable) XP and publishes a
 * PROVISIONAL display level, not a verified anti-cheat score.
 * GitHub OIDC obtains short-lived access tokens; no service account JSON keys.
 */
const {joinSnapshot,decodePart}=require('./firestore-snapshot-v2.cjs');
const {assessmentsFromSnapshot,currentAssessmentCatalog}=require('../src/app/features/learning/assessment-progress.mjs');
const PROJECT='studyverse-logins';
const BASE='https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents';
const levelFor=xp=>1+Math.floor(Math.sqrt(xp/110));
const validUid=uid=>/^[A-Za-z0-9_-]{6,160}$/.test(uid);
// Read the canonical world registry: new tests update public levels automatically.
// The archived Maths homework is intentionally retained as an extra legacy bridge.
const {readFileSync}=require('node:fs');
const {join:joinPath}=require('node:path');
const registry=readFileSync(joinPath(__dirname,'../src/app/trainer-registry.ts'),'utf8');
const trainerEntries=[...registry.matchAll(
 /\bid:\s*'([a-z0-9-]+)'\s*,\s*subjectId:\s*'[a-z0-9-]+'[\s\S]*?\bsaveKey:\s*'([a-z0-9_]+)'/g
)].map(([,id,key])=>[id,key]);
if(trainerEntries.length<8||new Set(trainerEntries.map(([id])=>id)).size!==trainerEntries.length)
 throw Error('Trainer registry incomplete; refusing partial leaderboard publication');
const trainerKeys=Object.fromEntries([...trainerEntries,['maths-hw-02','mathsverse_hw02_v1']]);
function profileFromDoc(doc){
 try{
  const raw=doc?.fields?.profile?.stringValue;
  if(typeof raw!=='string')return null;
  const envelope=JSON.parse(raw),p=envelope?.profile;
  if(!p||typeof p!=='object'||!Number.isSafeInteger(p.xp)||p.xp<0)return null;
  return p;
 }catch{return null}
}
// Standalone learning worlds upload their progress before the home page applies
// the XP delta. Project that pending delta for display without changing the
// private save. trainerSaves records how much was already included globally.
function displayXpFromDoc(doc,p){
 try{
  const envelope=JSON.parse(doc.fields.profile.stringValue);
  const bridge=envelope.bridge,id=bridge?.id;
  if(!Object.hasOwn(trainerKeys,id)||bridge.saveKey!==trainerKeys[id]||
   !Number.isSafeInteger(bridge.xp)||bridge.xp<0)return p.xp;
  const next=envelope.trainers?.[id]?.xp;
  const included=p.trainerSaves?.[id]?.xp;
  if(!Number.isSafeInteger(next)||next<0||
   (included!==undefined&&(!Number.isSafeInteger(included)||included<0)))return p.xp;
  const xp=p.xp+Math.max(0,next-Math.max(bridge.xp,included??0));
  return Number.isSafeInteger(xp)?xp:p.xp;
 }catch{return p.xp}
}
function allowedName(v){
 if(typeof v!=='string')return false;
 let n=v.trim();if(n.length<2||n.length>24||!/^[\p{L}\p{N} _.-]+$/u.test(n))return false;
 n=n.normalize('NFKD').toLowerCase().replace(/[4@]/g,'a').replace(/3/g,'e')
  .replace(/[1!|]/g,'i').replace(/0/g,'o').replace(/9/g,'g').replace(/[^a-z]/g,'');
 return !/n(?:i)?gg(?:a|e|er|ers)|^(?:admin|administrator|moderator|support|studyverse)$/.test(n);
}
function savedShowcase(doc){try{const v=JSON.parse(doc?.fields?.showcase?.stringValue||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:null;}catch{return null;}}
const needsAssessmentRefresh=doc=>!currentAssessmentCatalog(savedShowcase(doc)?.courses);
function showcaseFromDoc(doc,p){
 const defaults={theme:'base',frame:'none',banner:'default',font:'standard',atm:'none',fx:'none'};
 const equipped=p.equipped&&typeof p.equipped==='object'?p.equipped:{};
 const showcase={};
 for(const [key,fallback] of Object.entries(defaults)){
  const value=equipped[key];
  showcase[key]=typeof value==='string'&&/^[a-z0-9_-]{1,40}$/.test(value)?value:fallback;
 }
 let envelope={};
 try{envelope=JSON.parse(doc?.fields?.profile?.stringValue||'{}')}catch{}
 showcase.courses=assessmentsFromSnapshot({...envelope,profile:p});
 return JSON.stringify(showcase);
}
function fieldsForNewCard(p,doc){
 const avatar=p.equipped?.avatar==='kenny_avatar_reindeer'?'kenny_reindeer':p.equipped?.avatar;
 return {nickname:{stringValue:p.nickname},avatar:{stringValue:typeof avatar==='string'&&avatar.length<=20?avatar:'🧪'},
  selectedTitle:{stringValue:'Weltenentdecker'},showcase:{stringValue:showcaseFromDoc(doc,p)},updatedAt:{timestampValue:new Date().toISOString()},
  level:{integerValue:String(levelFor(p.xp))}};
}
async function run({token,fetcher=fetch,base=BASE,project=PROJECT,readOnly=false,since=null}){
 if(!token||token.length<30)throw Error('Missing short-lived OIDC access token');
 if(project!==PROJECT)throw Error('Unexpected Firebase project');
 const api=async(url,method='GET',body)=>{
  const r=await fetcher(url,{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},
   ...(body?{body:JSON.stringify(body)}:{})});
  if(r.status===404)return null;
  if(!r.ok){const msg=await r.text();throw Error('Firestore '+method+' '+r.status+': '+msg.slice(0,350));}
  return r.json();
 };
 const users=[];
 if(since!==null){
  if(typeof since!=='string'||!Number.isFinite(Date.parse(since)))throw Error('Invalid rank sync checkpoint');
  // Durable checkpoint from the previous successful Actions run, with overlap.
  // The root updatedAt field is a legacy client timestamp; manual full backfill
  // remains available for anomalous clocks or old accounts missing that field.
  const lower=new Date(Date.parse(since)-10*60*1000).toISOString();
  const upper=new Date().toISOString();
  let startAt;
  for(let page=0;page<10;page++){
   const structuredQuery={from:[{collectionId:'users'}],
    where:{compositeFilter:{op:'AND',filters:[
      {fieldFilter:{field:{fieldPath:'updatedAt'},op:'GREATER_THAN_OR_EQUAL',value:{timestampValue:lower}}},
      {fieldFilter:{field:{fieldPath:'updatedAt'},op:'LESS_THAN_OR_EQUAL',value:{timestampValue:upper}}}
    ]}},
    orderBy:[{field:{fieldPath:'updatedAt'},direction:'ASCENDING'},{field:{fieldPath:'__name__'},direction:'ASCENDING'}],
    limit:100,...(startAt?{startAt}:{})};
   const result=await api(base+':runQuery','POST',{structuredQuery});
   if(!Array.isArray(result))throw Error('Invalid Firestore incremental query response');
   const batch=result.map(row=>row.document).filter(Boolean);
   users.push(...batch);
   if(batch.length<100)break;
   if(page===9)throw Error('Rank sync budget cap reached; manual checkpoint review required');
   const last=batch.at(-1),stamp=last.fields?.updatedAt?.timestampValue;
   if(!stamp||!last.name)throw Error('Invalid rank cursor');
   startAt={values:[{timestampValue:stamp},{referenceValue:last.name}],before:false};
  }
 }else{
  let cursor='';
  for(let page=0;page<100;page++){
   const data=await api(base+'/users?pageSize=100'+(cursor?'&pageToken='+encodeURIComponent(cursor):''));
   if(!data)break;
   users.push(...(data.documents||[]));cursor=data.nextPageToken||'';if(!cursor)break;
   if(page===99)throw Error('User pagination safety cap reached');
  }
 }
 let patched=0,created=0,skipped=0,pendingVerse=0,showcasesBackfilled=0;
 const globalLevels={},projectedLevels={},publicLevels={};
 const count=(counts,level)=>{counts[level]=(counts[level]||0)+1};
 for(let doc of users){
  const uid=doc.name?.split('/').pop();
  // Never publish the frozen legacy backup as a current v2 rank.
  // Read only the wallet, envelope and the pending trainer for normal v2 sync.
  const schema=doc.fields?.schemaVersion?.integerValue;
  if(schema!==undefined){
   if(schema!=='2'||!validUid(uid||'')){skipped++;continue;}
   const ownerUrl=base+'/users/'+encodeURIComponent(uid);
   const getRawPart=async path=>{
    if(typeof path!=='string'||! /^(state\/[a-z-]+|(?:learning|seasons|segments)\/id-[A-Za-z0-9_.!~*'()%\-]*|companions\/kenny-2026)$/.test(path))throw Error('Invalid v2 rank part path');
    const d=await api(ownerUrl+'/'+path.split('/').map(encodeURIComponent).join('/'));
    if(!d)return null;
    if(d.name!==doc.name+'/'+path||d.fields?.schemaVersion?.integerValue!=='2'||typeof d.fields?.payload?.stringValue!=='string')throw Error('Invalid v2 rank part');
    return d.fields.payload.stringValue;
   };
   const getPart=async path=>{
    const raw=await getRawPart(path);
    if(raw===null)return null;
    const value=JSON.parse(raw);
    if(path.startsWith('learning/')&&Number.isSafeInteger(value?.segmentCount)){
      const manifestRaw=await getRawPart('state/manifest'),manifest=JSON.parse(manifestRaw||'null');
      const paths=manifest?.segments?.[path];
      if(!Array.isArray(paths)||paths.length<2||paths.length>98)throw Error('Invalid v2 rank segments');
      const parts={[path]:raw};
      for(const key of paths){
        if(typeof key!=='string'||!key.startsWith('segments/id-'))throw Error('Invalid rank segment path');
        const segment=await getRawPart(key);if(segment===null)throw Error('Missing rank segment');
        parts[key]=segment;
      }
      return decodePart(parts,path,manifest);
    }
    return value;
   };
   const wallet=await getPart('state/wallet'),envelope=await getPart('state/envelope');
   if(!wallet||!Number.isSafeInteger(wallet.xp)||!envelope){skipped++;continue;}
   const p={...wallet},trainers={};
   if(typeof envelope.bridge?.id==='string'&&Object.hasOwn(trainerKeys,envelope.bridge.id)){
    const id=envelope.bridge.id,part=await getPart('learning/id-'+encodeURIComponent(id));
    if(part?.inTop)trainers[id]=part.value;
    if(part?.inProfile)p.trainerSaves={[id]:Object.hasOwn(part,'profileValue')?part.profileValue:part.value};
   }
   const existing=await api(base+'/publicProfiles/'+encodeURIComponent(uid));
   if(!existing||needsAssessmentRefresh(existing)){
    const manifestRaw=await getRawPart('state/manifest'),manifest=JSON.parse(manifestRaw||'null');
    if(!Array.isArray(manifest?.paths)||manifest.paths.length>99)throw Error('Invalid v2 rank manifest');
    const parts={'state/manifest':manifestRaw};
    for(const path of manifest.paths){
     if(typeof path!=='string'||! /^(state\/[a-z-]+|(?:learning|seasons|segments)\/id-[A-Za-z0-9_.!~*'()%\-]*|companions\/kenny-2026)$/.test(path))throw Error('Invalid v2 rank part path');
     const part=await getRawPart(path);
     if(part===null)throw Error('Incomplete v2 rank snapshot');
     parts[path]=part;
    }
    // Use the canonical codec to reconstruct an envelope for existing display helpers.
    const decoded=joinSnapshot(parts);
    doc={...doc,fields:{...doc.fields,profile:{stringValue:JSON.stringify(decoded)}}};
   }else{
    doc={...doc,fields:{...doc.fields,profile:{stringValue:JSON.stringify({...envelope,profile:p,trainers})}}};
   }
   const latest=await api(ownerUrl+'?mask.fieldPaths=revision');
   if(latest?.updateTime!==doc.updateTime){skipped++;continue;}
  }
  const p=profileFromDoc(doc);
  if(!validUid(uid||'')||!p){skipped++;continue;}
  const url=base+'/publicProfiles/'+encodeURIComponent(uid);
  const existing=await api(url);
  const displayXp=displayXpFromDoc(doc,p);
  const desired=String(levelFor(displayXp));
  count(globalLevels,levelFor(p.xp));count(projectedLevels,Number(desired));
  if(displayXp>p.xp)pendingVerse++;
  if(existing)count(publicLevels,existing.fields?.level?.integerValue||'unset');
  if(existing){
   // Preserve owner/admin-corrected nicknames, moderator titles, avatars.
   const fields={};
   if(existing.fields?.level?.integerValue!==desired)fields.level={integerValue:desired};
   // Older cards had no showcase. Fill that gap without overwriting a player's
   // newer self-published cosmetics or their administrator-managed fields.
   if(needsAssessmentRefresh(existing)){
    const previous=savedShowcase(existing),fresh=JSON.parse(showcaseFromDoc(doc,p));
    // Change only aggregated progress. Preserve equipped cosmetics and companion info.
    fields.showcase={stringValue:JSON.stringify(previous?{...previous,courses:fresh.courses}:fresh)};
    showcasesBackfilled++;
   }
   if(!Object.keys(fields).length){skipped++;continue;}
   if(!readOnly){
    const precondition=fields.showcase&&existing.updateTime?'&currentDocument.updateTime='+encodeURIComponent(existing.updateTime):'';
    try{await api(url+'?'+Object.keys(fields).map(k=>'updateMask.fieldPaths='+k).join('&')+precondition,'PATCH',{fields});}
    catch(e){if(fields.showcase&&/Firestore PATCH (409|412):/.test(e.message)){skipped++;continue;}throw e;}
   }
   patched++;
  }else if(allowedName(p.nickname)){
   // Repair older failed registrations without modifying private balance.
   if(!readOnly)await api(url,'PATCH',{fields:fieldsForNewCard({...p,xp:displayXp},doc)});
   created++;
  }else skipped++;
 }
 console.log('Studyverse provisional public levels: scanned='+users.length+
  ' updated='+patched+' missing_cards_created='+created+' showcases_backfilled='+showcasesBackfilled+' unchanged_or_skipped='+skipped+
  (readOnly?' (dry run)':''));
 console.log('XP remains user-editable until backend verification; this is a DISPLAY rank only.');
 console.log('Rank diagnostics (aggregate): global='+JSON.stringify(globalLevels)+
  ' projected='+JSON.stringify(projectedLevels)+' public='+JSON.stringify(publicLevels)+
  ' pending_verse='+pendingVerse);
 return {scanned:users.length,patched,created,skipped};
}
if(require.main===module){
 const token=process.env.GCLOUD_ACCESS_TOKEN;
 const sinceArg=process.argv.indexOf('--since');
 const since=sinceArg>=0?process.argv[sinceArg+1]:null;
 if(sinceArg>=0&&!since)throw Error('Missing --since timestamp');
 run({token,readOnly:process.argv.includes('--dry-run'),since}).catch(e=>{console.error('Rank sync failed:',e.message);process.exitCode=1});
}
module.exports={levelFor,profileFromDoc,displayXpFromDoc,allowedName,showcaseFromDoc,fieldsForNewCard,run};
