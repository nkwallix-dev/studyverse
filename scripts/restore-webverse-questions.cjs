/* One-off operator-only recovery of VERIFIED complete WebVerse (17 lessons, 80 questions, 100% boss, Professor Pilhar).
 * No public UI, no automatic execution, no XP/TT credits. Verified title entitlement is restored.
 *
 * Dry run:
 *   FIREBASE_PROJECT_ID=... FIRESTORE_ADMIN_ACCESS_TOKEN=... node scripts/restore-webverse-questions.cjs --uid VERIFIED_FIREBASE_UID
 * Apply only after checking the UID/evidence:
 *   ... node scripts/restore-webverse-questions.cjs --uid UID --confirm-uid UID --apply
 */
'use strict';
const assert=require('node:assert/strict');
const store=require('../public/shared/firestore-data.js');
const options=process.argv.slice(2);
const arg=key=>{const i=options.indexOf(key);return i>=0?options[i+1]:null;};
const uid=arg('--uid'),confirmUid=arg('--confirm-uid'),apply=options.includes('--apply');
const project=process.env.FIREBASE_PROJECT_ID,token=process.env.FIRESTORE_ADMIN_ACCESS_TOKEN;
async function main(){
  if(!uid||!/^[a-zA-Z0-9_-]{8,128}$/.test(uid))throw Error('Provide verified Firebase UID with --uid');
  if(apply&&confirmUid!==uid)throw Error('Apply requires --confirm-uid matching --uid exactly');
  if(!project||!/^[a-z][a-z0-9-]{4,80}$/.test(project)||!token)
    throw Error('Authorized Firebase project and admin access token are required');
  const {ASSESSMENT_CATALOG}=await import('../src/app/features/learning/assessment-catalog.mjs');
  const def=ASSESSMENT_CATALOG['wmc-pa-01'];
  const ids=def.practice.filter(p=>p.field==='solved').flatMap(p=>p.ids);
  assert.equal(ids.length,80,'Unexpected quiz catalog length; stop rather than invent progress');
  assert(ids.every(id=>/^q[fp]\d{2}$/.test(id)),'Unexpected WebVerse question IDs');
  const endpoint='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(project)
    +'/databases/(default)/documents/users/'+encodeURIComponent(uid);
  const ctx={endpoint,token,fetcher:fetch,isCurrent:()=>true};
  const state=await store.read(ctx);
  if(!state.snapshot)throw Error('The verified account does not exist in Firestore');
  const next=store.clone(state.snapshot),id='wmc-pa-01';
  const previous=next.trainers[id]||next.profile.trainerSaves?.[id]||{};
  const updated={...previous,
    solved:{...(previous.solved||{})},
    courseDone:{...(previous.courseDone||{})},
    earned:{...(previous.earned||{})},
    purchased:{...(previous.purchased||{})}};
  const before=ids.filter(key=>updated.solved[key]===true).length;
  const lessonsBefore=def.lessons.filter(key=>updated.courseDone[key]===true).length;
  const bossBefore=Number(updated.bestBoss)||0;
  for(const key of ids){
    updated.solved[key]=true;
    updated.earned['quiz:'+key]=true;
  }
  for(const key of def.lessons){
    updated.courseDone[key]=true;
    updated.earned['lesson:'+key]=true;
  }
  updated.bestBoss=100;
  updated.earned.boss80=true;
  updated.earned.boss100=true;
  // Professor Pilhar is a permanent earned title, not a paid shop purchase.
  updated.purchased.web_title_pilhar=true;
  next.trainers[id]=updated;
  next.profile.trainerSaves={...(next.profile.trainerSaves||{}),[id]:updated};
  next.profile.inventory=[...new Set([...(next.profile.inventory||[]),'web_title_pilhar'])];
  // A verified, previously completed account must never receive the same
  // achievement TT/XP a second time during recovery or later page visits.
  const claims={...(next.profile.achievementTokenClaims||{})};
  for(const badge of ['hello','code10','code25','code46','plus1','plus10','plus40',
    'learn4','learn8','boss80','boss100'])claims[id+':'+badge]=true;
  next.profile.achievementTokenClaims=claims;
  const changed=JSON.stringify(next)!==JSON.stringify(state.snapshot);
  console.log(JSON.stringify({uid,quizBefore:before,quizAfter:ids.length,
    lessonsBefore,lessonsAfter:def.lessons.length,bossBefore,bossAfter:100,
    professorPilharUnlocked:next.profile.inventory.includes('web_title_pilhar'),
    xpUnchanged:next.profile.xp===state.snapshot.profile.xp,
    tokensUnchanged:next.profile.tokens===state.snapshot.profile.tokens,
    trainerXpUnchanged:updated.xp===previous.xp,
    trainerCoinsUnchanged:updated.coins===previous.coins,
    writeRequested:apply,changed},null,2));
  if(!apply||!changed)return;
  const result=await store.write(ctx,state,next);
  if(!result.ok)throw Error('Firestore recovery write failed ('+result.status+'); do not retry blindly');
  console.log('Verified UID full WebVerse completion saved with Firestore revision protection.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
