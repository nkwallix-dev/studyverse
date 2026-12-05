'use strict';
const assert=require('node:assert/strict');
const codec=require('./firestore-snapshot-v2.cjs');
function runTests(codec, assert) {
  const {splitSnapshot,joinSnapshot,measure}=codec;
  const save={xp:42,coins:503,learned:{a:true},history:'ä🦖'.repeat(27000)};
  const legacy={version:1,profile:{xp:663,tokens:34142,nickname:'Synthetic',inventory:['kenny_skin_reindeer','kenny_skin_zebra'],equipped:{dinoSkin:'reindeer'},claimedLevels:{'2':true},achievementTokenClaims:{first:true},dinoSeasons:{'kenny-2026':{level:5,skin:'reindeer',feedCount:12}},companions:{version:1,pickups:{receipt:'triceratops-frill'},amberPickups:{amber:true},fusionRuns:{'full-trike':['run']}},notifications:[{id:'one',read:false}],notificationOwner:'synthetic',trainerSaves:{'maths-sa-01':save,'profile-only':{xp:3},conflict:{xp:1}},unknown:{keep:true}},trainers:{'maths-sa-01':save,conflict:{xp:2},'top-only':{xp:4}},daily:{claimed:true},bridge:{id:'maths-sa-01'},extra:null};
  const d=splitSnapshot(legacy);
  assert.deepEqual(joinSnapshot(d),legacy);
  assert.deepEqual(splitSnapshot(joinSnapshot(d)),d);
  assert.equal(JSON.parse(d['learning/id-maths-sa-01']).profileValue,undefined);
  assert.deepEqual(JSON.parse(d['learning/id-conflict']).profileValue,{xp:1});
  assert.equal(measure(legacy).legacyJsonBytes>320000,true);
  assert.equal(measure(legacy).splitPayloadBytes<measure(legacy).legacyJsonBytes,true);
  const empty={version:1,profile:{},trainers:{}};
  assert.deepEqual(joinSnapshot(splitSnapshot(empty)),empty);
  for(const p of [{trainerSaves:{},dinoSeasons:{}},{trainerSaves:null,dinoSeasons:[]},JSON.parse('{"__proto__":{"keep":true}}')]){
    const v={version:1,profile:p,trainers:{}};
    assert.deepEqual(joinSnapshot(splitSnapshot(v)),v);
  }
  const partial={...d};delete partial['state/wallet'];
  assert.throws(()=>joinSnapshot(partial),/Incomplete/);
  assert.throws(()=>joinSnapshot({...d,'state/unexpected':'{}'}),/unexpected/);
  const largeTrainer={xp:123,history:'ä🦖'.repeat(100000)};
  const large={version:1,profile:{unknown:'x'.repeat(400001),companions:{receipts:'🦖'.repeat(110000)},trainerSaves:{big:largeTrainer}},trainers:{big:largeTrainer}};
  const segmented=splitSnapshot(large),manifest=JSON.parse(segmented['state/manifest']);
  assert(manifest.segments['learning/id-big'].length>=2);
  assert(manifest.segments['companions/kenny-2026'].length>=2);
  assert(manifest.segments['state/legacy-extra'].length>=2);
  assert.deepEqual(joinSnapshot(segmented),large,'Unicode-heavy domains round-trip without truncation');
  assert(measure(large).largestPayloadBytes<=400000);
  assert.deepEqual(splitSnapshot(joinSnapshot(segmented)),segmented);
  const missingSegment={...segmented};delete missingSegment[manifest.segments['learning/id-big'][0]];
  assert.throws(()=>joinSnapshot(missingSegment),/Incomplete/);
  const wrongSegment={...segmented,[manifest.segments['learning/id-big'][0]]:'invalid'};
  assert.throws(()=>joinSnapshot(wrongSegment));
  assert.throws(()=>splitSnapshot({version:1,profile:{inventory:['x'.repeat(400001)]},trainers:{}}),/segmentation/);
  assert.throws(()=>splitSnapshot({version:2,profile:{},trainers:{}}),/Invalid legacy/);
  return measure(legacy);
}
console.log('PASS: Firestore v2 snapshot codec',runTests(codec,assert));
