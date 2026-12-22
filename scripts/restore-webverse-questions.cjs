/* One-off operator-only recovery of VERIFIED complete WebVerse (17 lessons, 80 questions, 100% boss, Professor Pilhar).
 * No public UI, no automatic execution, no TT credits. XP recovery requires a verified pre-WebVerse balance.
 *
 * Dry run:
 *   FIREBASE_PROJECT_ID=... FIRESTORE_ADMIN_ACCESS_TOKEN=... node scripts/restore-webverse-questions.cjs --uid VERIFIED_FIREBASE_UID
 * Apply only after checking the UID/evidence:
 *   ... node scripts/restore-webverse-questions.cjs --uid UID --confirm-uid UID --apply --verified-pre-webverse-xp EXACT_NUMBER
 * Omitting the verified XP baseline restores learning completion ONLY (never guesses currency).
 */
'use strict';
const assert=require('node:assert/strict');
const store=require('../public/shared/firestore-data.js');
const options=process.argv.slice(2);
const arg=key=>{const i=options.indexOf(key);return i>=0?options[i+1]:null;};
const uid=arg('--uid'),confirmUid=arg('--confirm-uid'),apply=options.includes('--apply');
const verifiedPriorText=arg('--verified-pre-webverse-xp');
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
  // 17 lessons * 35 XP + 80 unique questions * 18 XP + boss 80/100 bonuses.
  const earnedWebXp=def.lessons.length*35+ids.length*18+150+200;
  assert.equal(earnedWebXp,2385,'Reward rules changed: review recovery before applying');
  updated.xp=Math.max(Number(previous.xp)||0,earnedWebXp);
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
  // A level number is a range, not a balance. Only an independently verified
  // pre-WebVerse XP value allows exact, once-only global XP reconciliation.
  const profileXp=next.profile.xp;
  if(!Number.isSafeInteger(profileXp)||profileXp<0)throw Error('Invalid cloud XP balance');
  const existingReceipt=next.profile.webverseXpRecoveryV1;
  let creditedXp=0;
  if(verifiedPriorText!==null){
    const preXp=Number(verifiedPriorText);
    if(!/^\d+$/.test(verifiedPriorText)||!Number.isSafeInteger(preXp)||
       preXp<3960||preXp>=5390)
      throw Error('Verified pre-WebVerse XP must be an exact Level-7 balance (3960–5389)');
    if(existingReceipt){
      if(existingReceipt.uid!==uid||existingReceipt.preWebverseXp!==preXp)
        throw Error('Existing recovery receipt differs; manual review required');
    }else{
      // Do not add a flat 2385 XP to a wallet that may already include some/all
      // WebVerse rewards. Enforce only the verified earned minimum.
      creditedXp=Math.max(0,preXp+earnedWebXp-profileXp);
      next.profile.xp=profileXp+creditedXp;
      next.profile.webverseXpRecoveryV1={
        uid,preWebverseXp:preXp,earnedWebXp,creditedXp
      };
    }
  }
  const changed=JSON.stringify(next)!==JSON.stringify(state.snapshot);
  console.log(JSON.stringify({uid,quizBefore:before,quizAfter:ids.length,
    lessonsBefore,lessonsAfter:def.lessons.length,bossBefore,bossAfter:100,
    professorPilharUnlocked:next.profile.inventory.includes('web_title_pilhar'),
    previousGlobalXp:profileXp,newGlobalXp:next.profile.xp,
    creditedXp,requiredWebverseXp:earnedWebXp,
    xpRecoveryStatus:verifiedPriorText===null?'NEEDS_VERIFIED_PRE_WEBVERSE_XP':
      existingReceipt?'ALREADY_RECORDED':'VERIFIED_MINIMUM',
    tokensUnchanged:next.profile.tokens===state.snapshot.profile.tokens,
    trainerXp:updated.xp,
    trainerCoinsUnchanged:updated.coins===previous.coins,
    writeRequested:apply,changed},null,2));
  if(!apply||!changed)return;
  const result=await store.write(ctx,state,next);
  if(!result.ok)throw Error('Firestore recovery write failed ('+result.status+'); do not retry blindly');
  console.log('Verified UID full WebVerse completion saved with Firestore revision protection.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
