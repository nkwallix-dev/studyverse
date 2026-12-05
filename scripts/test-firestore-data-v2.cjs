'use strict';
const assert=require('node:assert/strict');
const api=require('../public/shared/firestore-data.js');
const root='projects/demo-studyverse-v2/databases/(default)/documents/users/test-owner';
const prefix='https://firestore.googleapis.com/v1/';
const docs=new Map();
let rev=1,owner=true,calls=[];
const timestamp=()=>new Date(1760000000000+rev++*1000).toISOString();
const snapshot={version:1,profile:{nickname:'Synthetic',xp:100,tokens:450,inventory:['kenny_skin_zebra'],equipped:{avatar:'kenny'},trainerSaves:{test:{xp:21}},notifications:[],notificationOwner:'test-owner'},trainers:{test:{xp:21}},daily:{claimed:true}};
const legacy={name:root,updateTime:timestamp(),fields:{profile:{stringValue:JSON.stringify(snapshot)},updatedAt:{timestampValue:timestamp()}}};
docs.set(root,legacy);
const response=(status,body)=>({ok:status>=200&&status<300,status,json:async()=>structuredClone(body)});
const fetcher=async(url,init)=>{
  const u=new URL(url),name=decodeURIComponent(u.pathname.slice(4));calls.push({name,method:init.method||'GET'});
  assert.equal(init.headers.Authorization,'Bearer mock-id-token');
  if(!init.method){
    const d=docs.get(name);
    if(!d)return response(404,{});
    const result=structuredClone(d);
    const mask=u.searchParams.getAll('mask.fieldPaths');
    if(mask.length)result.fields=Object.fromEntries(Object.entries(result.fields).filter(([k])=>mask.includes(k)));
    return response(200,result);
  }
  assert.equal(init.method,'POST');
  assert(name.endsWith('/documents:commit'));
  const {writes}=JSON.parse(init.body);
  const next=new Map(docs),writeResults=[];
  for(const w of writes){
    const path=w.update?.name||w.delete,previous=next.get(path),condition=w.currentDocument;
    if(condition?.updateTime!==undefined&&previous?.updateTime!==condition.updateTime)return response(412,{});
    if(condition?.exists!==undefined&&condition.exists!==!!previous)return response(412,{});
    if(w.delete){next.delete(path);writeResults.push({});continue;}
    const fields=w.updateMask?{...previous?.fields,...w.update.fields}:w.update.fields;
    const updateTime=timestamp();next.set(path,{name:path,fields,updateTime});writeResults.push({updateTime});
  }
  docs.clear();for(const [k,v] of next)docs.set(k,v);
  return response(200,{writeResults});
};
const ctx={endpoint:prefix+root,token:'mock-id-token',fetcher,isCurrent:()=>owner,migrationEnabled:false};
async function run(){
  const initial=await api.read(ctx);
  assert.deepEqual(initial.snapshot,snapshot);
  assert.equal(initial.parts,null);
  assert.equal(await api.migrateIfAllowed(ctx,initial),initial);
  assert.equal(calls.length,1,'Disabled migration does not read controls');
  const controls=root.slice(0,root.indexOf('/users/'))+'/schemaMigrations/v2';
  docs.set(controls,{name:controls,fields:{enabled:{booleanValue:true},allowExisting:{booleanValue:false},allowNew:{booleanValue:true}}});
  ctx.migrationEnabled=true;
  assert.equal(await api.migrateIfAllowed(ctx,initial),initial,'Global approval alone does not migrate existing accounts');
  const approval=root.slice(0,root.indexOf('/users/'))+'/migrationApprovals/test-owner';
  docs.set(approval,{name:approval,fields:{approved:{booleanValue:true}}});
  const state=await api.migrateIfAllowed(ctx,initial);
  assert.deepEqual(state.snapshot,snapshot);
  assert.equal(docs.get(root).fields.profile.stringValue,legacy.fields.profile.stringValue);
  assert.equal(docs.get(root).fields.revision.integerValue,'0');
  const next=structuredClone(snapshot);next.profile.tokens=250;next.profile.inventory.push('item');
  const before=docs.get(root+'/learning/id-test').updateTime;
  const saved=await api.write(ctx,state,next);assert(saved.ok);
  assert.equal(docs.get(root+'/learning/id-test').updateTime,before,'Unrelated learning data not written');
  assert.equal(docs.get(root).fields.revision.integerValue,'1');
  calls=[];const reloaded=await api.read(ctx);assert.deepEqual(reloaded.snapshot,next);
  assert.equal(calls.length,1,'Unchanged root revision reuses the owner-scoped cache');
  reloaded.snapshot.profile.tokens=0;assert.equal((await api.read(ctx)).snapshot.profile.tokens,250,'UI mutations cannot corrupt the cache');
  assert.equal((await api.write(ctx,state,{...snapshot,profile:{...snapshot.profile,tokens:1}})).status,412,'Stale revision aborts entire write');
  api.clear(ctx.endpoint);calls=[];const notices=await api.readNotice(ctx);assert.equal(calls.length,4,'Root, manifest, notices, consistency check only');
  assert(!calls.some(c=>c.name.includes('/learning/')));
  const profile={...JSON.parse(notices.notice.payload),notifications:[{id:'one',read:true}],notificationOwner:'test-owner'};
  assert((await api.writeNotice(ctx,notices,profile)).ok);
  const after=await api.read(ctx);
  assert.deepEqual(after.snapshot.profile.notifications,profile.notifications);
  assert.equal(after.snapshot.profile.tokens,250);
  const local=structuredClone(next);local.profile.nickname='Renamed';
  const remote=structuredClone(next);remote.profile.tokens=123;
  assert.equal(api.mergeChanges(next,local,remote).profile.tokens,123);
  assert.equal(api.mergeChanges(next,local,remote).profile.nickname,'Renamed');
  const both=structuredClone(next);both.profile.tokens=10;
  assert.throws(()=>api.mergeChanges(next,both,both),/Concurrent/,'Equal numeric concurrent changes cannot silently collapse separate rewards');
  owner=false;await assert.rejects(()=>api.read(ctx),/Konto gewechselt/);owner=true;
  api.clear();calls=[];await api.read(ctx);assert(calls.length>1,'Logout clears the owner cache');
  const freshRoot=root.replace('test-owner','fresh-owner');
  const freshCtx={...ctx,endpoint:prefix+freshRoot};
  const empty=await api.read(freshCtx);
  const fresh={version:1,profile:{nickname:'Fresh',xp:0,tokens:0,inventory:[],equipped:{}},trainers:{}};
  assert((await api.write(freshCtx,empty,fresh)).ok);
  assert.equal(docs.get(freshRoot).fields.profile,undefined);
  assert.deepEqual((await api.read(freshCtx)).snapshot,fresh);
  console.log('PASS: shared v2 REST adapter, guarded migration, targeted notice operations, atomic writes, stale revisions, UID guard and fresh accounts');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
