'use strict';
const assert=require('node:assert/strict');
const api=require('./firestore-migration-plan.cjs');
const codec=require('./firestore-snapshot-v2.cjs');
function runPlanTests(api,codec,assert){
  const project='demo-studyverse-v2',uid='synthetic-user',root='projects/'+project+'/databases/(default)/documents/users/'+uid;
  const revision='2026-12-05T13:00:00.123456Z';
  const data={version:1,profile:{xp:150,tokens:450,inventory:['kenny_skin_zebra'],trainerSaves:{test:{xp:21}}},trainers:{test:{xp:21}}};
  const legacy={name:root,updateTime:revision,fields:{profile:{stringValue:JSON.stringify(data)},updatedAt:{timestampValue:revision}}};
  const plan=api.planMigration(project,uid,legacy),writes=plan.request.writes;
  assert.equal(writes.length,Object.keys(plan.documents).length+1);
  assert.deepEqual(writes.at(-1),{update:{name:root,fields:{schemaVersion:{integerValue:'2'},revision:{integerValue:'0'}}},updateMask:{fieldPaths:['schemaVersion','revision']},currentDocument:{updateTime:revision}});
  for(const w of writes.slice(0,-1))assert.deepEqual(w.currentDocument,{exists:false});
  // Model preconditions and atomicity; not a substitute for Firebase emulator.
  function commit(current,existing){
    const next=new Map(existing);
    for(const w of writes){
      if(w.update.name===root){
        if(current.updateTime!==w.currentDocument.updateTime)throw Error('stale revision');
      }else if(next.has(w.update.name))throw Error('already exists');
      else next.set(w.update.name,w.update);
    }
    return {rootDoc:{...current,fields:{...current.fields,schemaVersion:{integerValue:'2'},revision:{integerValue:'0'}}},children:[...next.values()]};
  }
  const existing=new Map();
  assert.throws(()=>commit({...legacy,updateTime:'2026-12-05T13:00:01Z'},existing),/stale/);
  assert.equal(existing.size,0);
  const first=writes[0].update;
  const collision=new Map([[first.name,first]]);
  assert.throws(()=>commit(legacy,collision),/already exists/);
  assert.equal(collision.size,1);
  const v2=commit(legacy,existing);
  assert.deepEqual(api.verifyInitialCommit(project,uid,plan,v2.rootDoc,v2.children),data);
  assert.throws(()=>api.planMigration(project,uid,v2.rootDoc),/Already versioned/);
  assert.throws(()=>api.verifyInitialCommit(project,uid,plan,v2.rootDoc,v2.children.slice(1)),/Incomplete/);
  assert.throws(()=>api.readVersioned(project,'other-user',v2.rootDoc,v2.children),/mismatched/);
  assert.throws(()=>api.readVersioned(project,uid,v2.rootDoc,[...v2.children,v2.children[0]]),/Duplicate/);
  assert.throws(()=>api.readVersioned(project,uid,v2.rootDoc,[...v2.children,{...first,name:root.replace(uid,'foreign')+'/state/profile'}]),/Foreign/);
  assert.throws(()=>api.planMigration(project,uid,{...legacy,fields:{...legacy.fields,unknown:{stringValue:'retain'}}}),/Unexpected root/);
  const wallet=v2.children.find(d=>d.name.endsWith('/state/wallet'));
  const currentChildren=v2.children.map(d=>d===wallet?{...d,fields:{...d.fields,payload:{stringValue:'{"tokens":300,"xp":175}'}}}:d);
  assert.throws(()=>api.verifyInitialCommit(project,uid,plan,v2.rootDoc,currentChildren),/mismatch/);
  const recovered=JSON.parse(api.exportRecovery(project,uid,v2.rootDoc,currentChildren));
  assert.equal(recovered.profile.tokens,300);
  assert.equal(recovered.profile.xp,175);
  assert.deepEqual(recovered.trainers,data.trainers);
  const fresh=api.planNewAccount(project,'fresh-user',data,revision);
  assert.deepEqual(fresh.request.writes.at(-1).currentDocument,{exists:false});
  assert.equal(fresh.request.writes.at(-1).update.fields.profile,undefined);
  assert.equal(fresh.request.writes.at(-1).update.fields.revision.integerValue,'0');
  const rollback=api.planRollback(project,uid,v2.rootDoc,currentChildren,revision);
  assert.deepEqual(JSON.parse(rollback.currentBackup),recovered);
  assert.equal(rollback.legacyBackup,legacy.fields.profile.stringValue);
  assert.equal(rollback.request.writes[0].currentDocument.updateTime,revision);
  assert.equal(rollback.request.writes.length,1,'Retain v2 children for recovery; no destructive cleanup');
  assert(rollback.request.writes[0].updateMask.fieldPaths.includes('schemaVersion'));
  const huge={version:1,profile:{},trainers:Object.fromEntries(Array.from({length:101},(_,i)=>['test-'+i,{xp:i}]))};
  assert.throws(()=>api.planMigration(project,uid,{...legacy,fields:{...legacy.fields,profile:{stringValue:JSON.stringify(huge)}}}),/budget exceeded/);
  return 'PASS: atomic plan, stale revision, collision, repeat guard, readback and current-state recovery';
}
console.log(runPlanTests(api,codec,assert));
