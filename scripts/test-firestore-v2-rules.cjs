'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,getDoc,setDoc,updateDoc,deleteDoc,writeBatch,Timestamp}=require('firebase/firestore');
const {splitSnapshot,joinSnapshot}=require('./firestore-snapshot-v2.cjs');
async function run(){
  if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Emulator required; no production tests');
  const rulesPath=process.env.FIRESTORE_RULES_FILE||'firebase/firestore-v2.candidate.rules';
  if(!['firestore.rules','firebase/firestore-v2.candidate.rules'].includes(rulesPath))throw Error('Unexpected rules test file');
  const env=await initializeTestEnvironment({projectId:'demo-studyverse-v2',firestore:{rules:fs.readFileSync(rulesPath,'utf8')}});
  try {
    await env.clearFirestore();
    const db=env.authenticatedContext('owner').firestore(),other=env.authenticatedContext('foreign').firestore(),anon=env.unauthenticatedContext().firestore();
    const root=doc(db,'users/owner'),child=p=>doc(db,'users/owner/'+p);
    const fixture={version:1,profile:{nickname:'Synthetic',xp:150,tokens:450,inventory:['kenny_skin_zebra','kenny_skin_reindeer'],equipped:{avatar:'kenny'},activity:[],claimedLevels:{a:true},companions:{version:1,pickups:{a:'triceratops-frill'}},dinoSeasons:{'kenny-2026':{level:5}},notifications:[{id:'one',read:false}],trainerSaves:{test:{xp:21}},unknown:{preserve:true}},trainers:{test:{xp:21},large:{xp:42,history:'ä🦖'.repeat(70000)}},daily:{claimed:true},bridge:{id:'test'}};
    const legacy={profile:JSON.stringify(fixture),updatedAt:Timestamp.fromMillis(1760000000000)};
    const parts=splitSnapshot(fixture);
    assert(JSON.parse(parts['state/manifest']).segments['learning/id-large'].length>=2);
    await assertSucceeds(setDoc(root,legacy));
    await assertSucceeds(getDoc(root));
    await assertFails(getDoc(doc(other,'users/owner')));
    await assertFails(getDoc(doc(anon,'users/owner')));
    await assertFails(setDoc(child('state/wallet'),{schemaVersion:2,payload:'{}'}));
    await assertFails(updateDoc(root,{schemaVersion:2,revision:0}));
    await assertFails(setDoc(doc(db,'schemaMigrations/v2'),{enabled:true,allowNew:true,allowExisting:true}));
    await assertFails(setDoc(doc(db,'migrationApprovals/owner'),{approved:true}));
    await env.withSecurityRulesDisabled(async context=>{
      const admin=context.firestore();
      await setDoc(doc(admin,'schemaMigrations/v2'),{enabled:true,allowNew:true,allowExisting:false});
      await setDoc(doc(admin,'migrationApprovals/owner'),{approved:true});
    });
    await assertFails(getDoc(doc(other,'migrationApprovals/owner')));
    const oldDb=env.authenticatedContext('old-client').firestore();
    await assertFails(setDoc(doc(oldDb,'users/old-client'),legacy));
    const migration=writeBatch(db);
    for(const [path,payload] of Object.entries(parts))migration.set(child(path),{schemaVersion:2,payload});
    migration.update(root,{schemaVersion:2,revision:0});
    await assertSucceeds(migration.commit());
    const migrated=await assertSucceeds(getDoc(root));
    assert.equal(migrated.data().profile,legacy.profile);
    assert.equal(migrated.data().revision,0);
    const actual={};
    for(const path of Object.keys(parts))actual[path]=(await assertSucceeds(getDoc(child(path)))).data().payload;
    assert.deepEqual(joinSnapshot(actual),fixture);
    await assertFails(updateDoc(root,{profile:legacy.profile,updatedAt:Timestamp.now()}));
    await assertFails(setDoc(root,legacy));
    await assertFails(getDoc(doc(other,'users/owner/state/wallet')));
    await assertFails(getDoc(doc(anon,'users/owner/state/wallet')));
    await assertFails(updateDoc(child('state/wallet'),{payload:'{"tokens":1}'}));
    await assertFails(deleteDoc(child('state/wallet')));
    const invalid=writeBatch(db);
    invalid.update(root,{revision:1,updatedAt:Timestamp.now()});
    invalid.update(child('state/wallet'),{payload:42});
    await assertFails(invalid.commit());
    assert.equal((await getDoc(root)).data().revision,0);
    const purchase=writeBatch(db);
    purchase.update(root,{revision:1,updatedAt:Timestamp.now()});
    purchase.update(child('state/wallet'),{payload:JSON.stringify({claimedLevels:{a:true},tokens:250,xp:150})});
    purchase.update(child('state/inventory'),{payload:JSON.stringify({inventory:['kenny_skin_zebra','kenny_skin_reindeer','new-item']})});
    await assertSucceeds(purchase.commit());
    assert.equal((await getDoc(root)).data().revision,1);
    assert.equal(JSON.parse((await getDoc(child('state/wallet'))).data().payload).tokens,250);
    await assertFails(updateDoc(root,{revision:0}));
    await assertFails(updateDoc(root,{schemaVersion:1,revision:2}));
    await assertFails(updateDoc(root,{profile:'{}',revision:2}));
    const forbidden=writeBatch(db);
    forbidden.update(root,{revision:2,updatedAt:Timestamp.now()});
    forbidden.set(child('unknown/part'),{schemaVersion:2,payload:'{}'});
    await assertFails(forbidden.commit());
    await assertFails(deleteDoc(child('state/manifest')));
    await assertFails(setDoc(doc(db,'verifiedProfiles/owner'),{level:99}));
    await assertFails(setDoc(doc(db,'accountNotices/owner'),{id:'warning'}));
    // Only the production rule set has the narrowly scoped admin-approved gift.
    // The v2 candidate intentionally remains an unchanged storage-only baseline.
    if(rulesPath==='firestore.rules'){
    // Admin-approved exclusive gift: only the verified Firebase login can claim,
    // once, and may not alter existing moderator entitlements.
    await env.withSecurityRulesDisabled(async context=>{
      const admin=context.firestore();
      for(const uid of ['alpha-recipient','alpha-imposter'])
        await setDoc(doc(admin,'publicProfiles/'+uid),{
          nickname:'Recipient',avatar:'🧪',selectedTitle:'Weltenentdecker',showcase:'{}',
          updatedAt:Timestamp.now(),exclusiveItems:['exclusive_title_cheater']
        });
    });
    const gifted=env.authenticatedContext('alpha-recipient',{email:'duschendieb07@accounts.studyverse.example.com'}).firestore();
    const impostor=env.authenticatedContext('alpha-imposter',{email:'someoneelse@accounts.studyverse.example.com'}).firestore();
    const giftDoc=doc(gifted,'publicProfiles/alpha-recipient');
    await assertFails(updateDoc(doc(impostor,'publicProfiles/alpha-imposter'),{
      exclusiveItems:['exclusive_title_cheater','exclusive_title_subject_creator']
    }));
    await assertSucceeds(updateDoc(giftDoc,{exclusiveItems:['exclusive_title_cheater','exclusive_title_subject_creator']}));
    await assertFails(updateDoc(giftDoc,{exclusiveItems:['exclusive_title_subject_creator']}));
    await assertFails(updateDoc(giftDoc,{exclusiveItems:['exclusive_title_cheater','exclusive_title_subject_creator','another_title']}));
    }
    await env.withSecurityRulesDisabled(async context=>{
      await updateDoc(doc(context.firestore(),'schemaMigrations/v2'),{enabled:false});
    });
    const stillWritable=writeBatch(db);
    stillWritable.update(root,{revision:2,updatedAt:Timestamp.now()});
    stillWritable.update(child('state/wallet'),{payload:'{"tokens":249,"xp":150}'});
    await assertSucceeds(stillWritable.commit());
    await env.withSecurityRulesDisabled(async context=>{
      await updateDoc(doc(context.firestore(),'schemaMigrations/v2'),{enabled:true});
    });
    const freshDb=env.authenticatedContext('fresh').firestore(),freshRoot=doc(freshDb,'users/fresh');
    const fresh=writeBatch(freshDb);
    for(const [path,payload] of Object.entries(splitSnapshot({version:1,profile:{xp:0,tokens:0},trainers:{}})))fresh.set(doc(freshDb,'users/fresh/'+path),{schemaVersion:2,payload});
    fresh.set(freshRoot,{schemaVersion:2,revision:0,updatedAt:Timestamp.now()});
    await assertSucceeds(fresh.commit());
    assert.equal((await getDoc(freshRoot)).data().profile,undefined);
    // The production administrative cutover archives the original separately
    // and removes the large profile field from the active root.
    await env.withSecurityRulesDisabled(async context=>{
      const admin=context.firestore(),batch=writeBatch(admin);
      const save={version:1,profile:{nickname:'Archived',xp:150,tokens:450,inventory:[],equipped:{}},trainers:{}};
      batch.set(doc(admin,'migrationBackups/archived'),{profile:JSON.stringify(save),schemaVersion:1,updatedAt:Timestamp.now()});
      for(const [path,payload] of Object.entries(splitSnapshot(save)))batch.set(doc(admin,'users/archived/'+path),{schemaVersion:2,payload});
      batch.set(doc(admin,'users/archived'),{schemaVersion:2,revision:0,updatedAt:Timestamp.now()});
      await batch.commit();
    });
    const archiveDb=env.authenticatedContext('archived').firestore();
    const archivedRoot=doc(archiveDb,'users/archived');
    assert.equal((await assertSucceeds(getDoc(archivedRoot))).data().profile,undefined);
    await assertFails(getDoc(doc(archiveDb,'migrationBackups/archived')));
    await assertFails(getDoc(doc(other,'migrationBackups/archived')));
    await assertFails(setDoc(doc(archiveDb,'migrationBackups/archived'),legacy));
    const archivedUpdate=writeBatch(archiveDb);
    archivedUpdate.update(archivedRoot,{revision:1,updatedAt:Timestamp.now()});
    archivedUpdate.update(doc(archiveDb,'users/archived/state/wallet'),{payload:'{"tokens":400,"xp":150}'});
    await assertSucceeds(archivedUpdate.commit());
    await assertFails(setDoc(archivedRoot,legacy));
    console.log('PASS: v2 emulator owner isolation, legacy compatibility, atomic migration, old-client lock, atomic purchase, fresh profile and protected moderation/ranks');
  } finally {await env.cleanup();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
