'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const source=fs.readFileSync('public/shared/cloud-progress.js','utf8');
async function exercise(expired){
  const values=new Map();
  const set=(k,x)=>values.set(k,JSON.stringify(x));
  const profile={xp:132,tokens:500,nickname:'Test',inventory:['stars'],equipped:{atm:'stars'},claimedLevels:{},activity:[],trainerSaves:{}};
  set('studyverse_profile_v1',profile);
  set('studyverse_cloud_session_v1',{uid:'firebase-user-123',username:'test',refreshToken:'refresh-123',
    idToken:'access-123',expiresAt:expired?1:Date.now()+3600_000});
  set('chemverse_niklas_v1',{xp:21,coins:499,purchased:{stars:true},learned:{basis:true}});
  set('dsai_studyverse_v1',{xp:9,coins:499,learned:{a:true}});
  set('mathsverse_hw02_v1',{xp:42,coins:503,solved:{'q1.55a':true},learned:{Stammfunktionen:true}});
  set('webverse_pa01_v1',{xp:24,coins:520,solved:{ds1:true},courseDone:{},bestBoss:0});
  set('mathsverse_sa01_v1',{xp:84,coins:505,solved:{q1:true,n1:true},courseDone:{derivative:true},bestBoss:80});
  set('studyverse_trainer_launch_v2',{id:'nawi-test-01',saveKey:'chemverse_niklas_v1',xp:0});
  set('studyverse_shared_daily_v1',{today:'2026-11-09',bossPaid:true});
  let scheduled=null;const calls=[];let remote=null,revision=1;
  const fetch=async(url,opts)=>{
    calls.push({url:String(url),options:opts});
    if(String(url).endsWith('cloud-config.json'))return {ok:true,json:async()=>({apiKey:'example-web-key-for-test-only',projectId:'studyverse-test'})};
    if(String(url).startsWith('https://securetoken.googleapis.com'))return {ok:true,json:async()=>({id_token:'refreshed-access',refresh_token:'refreshed-secret',expires_in:'3600'})};
    if(String(url).startsWith('https://firestore.googleapis.com')){
      if(opts.method==='PATCH'){
        remote=JSON.parse(JSON.parse(opts.body).fields.profile.stringValue);revision++;
        return {ok:true,status:200,json:async()=>({})};
      }
      return remote?{ok:true,status:200,json:async()=>({updateTime:'rev'+revision,fields:{profile:{stringValue:JSON.stringify(remote)}}})}:{ok:false,status:404,json:async()=>({})};
    }
    throw new Error('Unexpected URL '+url);
  };
  const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const browser={window:{STUDYVERSE_FIRESTORE_DATA:require('../public/shared/firestore-data.js'),STUDYVERSE_NOTIFICATIONS:require('../public/shared/notifications.js')},document:{currentScript:{src:'https://example.com/studyverse/shared/cloud-progress.js'},addEventListener(){}},
    localStorage:storage,fetch,URL,URLSearchParams,Date,JSON,Promise,
    setTimeout:fn=>{scheduled=fn;return 123},clearTimeout:()=>{scheduled=null},console};
  vm.runInNewContext(source,browser);
  assert.equal(typeof browser.window.studyverseCloudTouch,'function');
  browser.window.studyverseCloudTouch();
  assert.equal(typeof scheduled,'function');
  scheduled();
  // Let the mocked asynchronous config and Firestore calls settle.
  for(let i=0;i<10;i++)await new Promise(resolve=>setTimeout(resolve,1));
  const upload=calls.find(x=>x.url.startsWith('https://firestore.googleapis.com')&&x.options.method==='PATCH');
  assert.ok(upload,'Firestore upload must be invoked');
  assert.ok(upload.url.includes('/users/firebase-user-123'));
  const payload=JSON.parse(upload.options.body);
  const snapshot=JSON.parse(payload.fields.profile.stringValue);
  assert.equal(snapshot.profile.xp,132);
  assert.equal(snapshot.trainers['nawi-test-01'].xp,21);
  assert.equal(snapshot.trainers['dsai-test-01'].xp,9);
  assert.equal(snapshot.trainers['maths-hw-02'].xp,42,'Archived MathsVerse homework progress must remain in cloud backups');
  assert.equal(snapshot.trainers['wmc-pa-01'].xp,24,'Webverse progress must sync');
  assert.equal(snapshot.trainers['maths-sa-01'].xp,84,'Current MathsVerse SA1 progress must sync across devices');
  assert.equal(snapshot.bridge.xp,0);
  assert.equal(snapshot.daily.bossPaid,true);
  assert.ok(!payload.fields.profile.stringValue.includes('refresh-123'),'Tokens must stay out of Firestore');
  const model=browser.window.STUDYVERSE_NOTIFICATIONS;
  const event=model.add([],{id:'daily-boss:2026-12-03',title:'Boss abgeschlossen',date:'2026-12-03T08:00:00Z',importance:'special',target:'companions'})[0];
  remote.profile.notifications=[event];remote.profile.notificationOwner='firebase-user-123';remote.profile.tokens=987;
  set('studyverse_profile_v1',{...profile,notificationOwner:'firebase-user-123',notifications:[]});
  const loaded=await browser.window.studyverseCloudNoticeSync();
  assert.equal(loaded[0].id,event.id);
  const local=JSON.parse(values.get('studyverse_profile_v1'));
  set('studyverse_profile_v1',{...local,notifications:model.mark(loaded,event.id)});
  const before=JSON.parse(JSON.stringify(remote));
  await browser.window.studyverseCloudNoticeSync(true);
  assert.deepEqual(remote,{...before,profile:{...before.profile,notifications:[{...event,read:true}]}},'Standalone read update preserves remote economy and trainer data');
  // Old unowned cache may hydrate, but its unknown-account notices cannot upload.
  set('studyverse_profile_v1',{...profile,notifications:[{...event,id:'unowned'}]});
  const hydrated=await browser.window.studyverseCloudNoticeSync(true);
  assert(hydrated.some(e=>e.id===event.id&&e.read));assert(!hydrated.some(e=>e.id==='unowned'));
  assert(!remote.profile.notifications.some(e=>e.id==='unowned'));
  // Reopening retries a previously local-only receipt; a fresh device reads the same state.
  const patch=model.add([],{...event,id:'patch:2026-12-14-bwmverse',title:'Neue Lernwelt'})[0];
  set('studyverse_profile_v1',{...local,notificationOwner:'firebase-user-123',notifications:model.mark([patch],patch.id)});
  await browser.window.studyverseCloudNoticeSync(true);
  set('studyverse_profile_v1',{...profile,notificationOwner:'firebase-user-123',notifications:[]});
  assert((await browser.window.studyverseCloudNoticeSync()).some(e=>e.id===patch.id&&e.read));
  assert.equal(remote.profile.tokens,987);
  set('studyverse_profile_v1',{...local,notificationOwner:'other-user',notifications:[{...event,id:'foreign'}]});
  await assert.rejects(()=>browser.window.studyverseCloudNoticeSync(true),/Konto nicht abgeglichen/);
  assert(!remote.profile.notifications.some(e=>e.id==='foreign'));
  if(expired){
    assert.ok(calls.some(x=>x.url.startsWith('https://securetoken.googleapis.com')),'Expired session must be refreshed');
    assert.equal(JSON.parse(values.get('studyverse_cloud_session_v1')).idToken,'refreshed-access');
  }
}

function exerciseMultiDeviceLearning(){
  const store=require('../public/shared/firestore-data.js');
  const phone={xp:720,coins:800,bestBoss:65,
    solved:{qf01:true,qf02:true},courseDone:{Signals:true},earned:{'quiz:qf01':true}};
  const laptop={xp:360,coins:100,bestBoss:90,
    solved:{qp01:true,qf01:true},courseDone:{Forms:true},earned:{'quiz:qp01':true}};
  const result=store.mergeTrainerLearning(phone,laptop);
  assert(result.solved.qf01&&result.solved.qf02&&result.solved.qp01);
  assert(result.courseDone.Signals&&result.courseDone.Forms);
  assert(result.earned['quiz:qf01']&&result.earned['quiz:qp01']);
  assert.equal(result.bestBoss,90);
  assert.equal(result.xp,720,'Never add XP awarded separately on two devices');
  assert.equal(result.coins,800,'Do not add or replace the authoritative TT balance');
  const base={trainers:{'wmc-pa-01':{solved:{qf01:false},xp:0,bestBoss:0}}};
  const local={trainers:{'wmc-pa-01':{solved:{qf01:true},xp:100,bestBoss:70}}};
  const remote={trainers:{'wmc-pa-01':{solved:{qf01:true},xp:200,bestBoss:85}}};
  const concurrent=store.mergeChanges(base,local,remote);
  assert.equal(concurrent.trainers['wmc-pa-01'].solved.qf01,true);
  assert.equal(concurrent.trainers['wmc-pa-01'].xp,200);
  assert.equal(concurrent.trainers['wmc-pa-01'].bestBoss,85);
  assert.throws(()=>store.mergeChanges({profile:{tokens:10}},{profile:{tokens:25}},{profile:{tokens:7}}),
    /Concurrent cloud change/,'Concurrent currency writes must not be added or silently lost');
}

(async()=>{await exercise(false);await exercise(true);exerciseMultiDeviceLearning();console.log('PASS: cloud trainers, daily, bridge, owner-scoped upload and token refresh');})().catch(e=>{console.error(e);process.exitCode=1});
