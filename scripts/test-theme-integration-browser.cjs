'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {TRAINERS}=require('../src/app/trainer-registry.ts');
const examCount=TRAINERS.filter(t=>!!t.path&&Number.isInteger(t.lessonTotal)&&t.lessonTotal>0).length;
module.exports=async function(browser,base,screenshots){

 // The original brand banner must survive missing/default/none and yield to an equipped banner.
 for(const width of [320,390,1366]){
  const c=await browser.newContext({viewport:{width,height:width===320?568:850},reducedMotion:'reduce'}),p=await c.newPage();
  try{
   await p.addInitScript(()=>{localStorage.setItem('studyverse_import_prompt_seen_v1','1');if(!localStorage.getItem('studyverse_profile_v1'))localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:0,nickname:'Banner Test',inventory:['banner_gold'],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],equipped:{theme:'base',frame:'none'}}));});
   await p.goto(base,{waitUntil:'load'});
   const art=p.locator('.dashboard-hero .scene-studyverse-default img');
   const verify=async()=>{
    await art.waitFor({state:'visible'});
    assert(await art.evaluate(async img=>{await img.decode();const r=img.getBoundingClientRect();return img.naturalWidth===1800&&img.naturalHeight===677&&r.width>0&&r.height>0;}),'Original banner must render at '+width);
    assert.equal(await p.locator('.dashboard-hero .planet-stage').count(),0);
    assert(await p.locator('.dashboard-hero .hero-actions button').last().isVisible(),'Learning CTA stays available');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Default banner does not widen viewport');
   };
   await verify();
   for(const banner of ['gold','none','default']){
    await p.evaluate(banner=>{const profile=JSON.parse(localStorage.getItem('studyverse_profile_v1'));profile.equipped.banner=banner;localStorage.setItem('studyverse_profile_v1',JSON.stringify(profile));},banner);
    await p.reload({waitUntil:'load'});
    await p.locator('.ux-shell[data-banner="'+banner+'"]').waitFor();
    if(banner==='gold'){
     await p.locator('.dashboard-hero .scene-gold').waitFor({state:'visible'});
     assert.equal(await art.isVisible(),false,'Equipped gold banner takes priority');
    }else await verify();
   }
   await p.screenshot({path:path.join(screenshots,'studyverse-default-banner-'+width+'.png')});
  }finally{await c.close();}
 }
 console.log('PASS StudyVerse original standard banner, missing/none/default, equipped priority and viewport');
 // Real routes with all saved cosmetic slots independent of the selected theme.
 const trainers=[
  ['Chemverse 1','nawi/test-01/','nawi','[data-nav="academy"]'],
  ['Chemverse 2','nawi/test-02/','nawi','[data-page="academy"]'],
  ['DSAIVerse','dsai/test-01/','dsai','[data-nav="academy"]'],
  ['Sharpverse','pos/pa-01/','pos',null],
  ['MathsVerse','maths/sa-01/','mat','[data-nav="academy"]'],
  ['Webverse','wmc/pa-01/','wmc','[data-nav="academy"]'],
  ['NetVerse','nscs/smue-02/','nscs','[data-nav="academy"]']
 ];
 for(const [name,url,subject,nav] of trainers){
  const c=await browser.newContext({viewport:{width:1366,height:850},reducedMotion:'reduce'}),p=await c.newPage();
  const issues=[];p.on('pageerror',err=>issues.push(err.message));
  try{
   await p.addInitScript(()=>{localStorage.setItem('studyverse_import_prompt_seen_v1','1');if(!localStorage.getItem('studyverse_profile_v1'))localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:55,tokens:123,nickname:'Theme Integration',inventory:['sharp_cutline','goldframe','paper','sakura','cosmic','legend','pixel'],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],equipped:{theme:'sharp_cutline',frame:'gold',atm:'dots',banner:'pink_paradise',font:'serif',fx:'thread_sparks',avatar:'kenny_avatar_zebra'}}));});
   await p.goto(base+url,{waitUntil:'load'});
   await p.waitForFunction(()=>document.querySelector('[data-sv-adapter="trainer"] svg[data-sv-layer][data-sv-theme="sharp_cutline"][data-sv-frame="gold"]'));
   const verify=async(theme,frame)=>{
    await p.waitForFunction(({theme,frame})=>{const el=[...document.querySelectorAll('[data-sv-adapter="trainer"] svg[data-sv-layer]')].filter(s=>s.clientWidth&&s.clientHeight);return el.length&&el.every(s=>s.dataset.svTheme===theme&&s.dataset.svFrame===frame)}, {theme,frame});
    const result=await p.evaluate(()=>{const s=[...document.querySelectorAll('[data-sv-adapter="trainer"][data-sv-rendered]')].find(x=>x.offsetWidth&&x.offsetHeight);const c=getComputedStyle(s);return {border:c.borderTopColor,clip:c.clipPath,theme:document.body.dataset.theme,frame:document.body.dataset.frame,banner:document.body.dataset.banner,atm:document.body.dataset.atm,font:document.body.dataset.font,fx:document.body.dataset.fx,over:document.documentElement.scrollWidth-innerWidth,fxCount:document.querySelectorAll('.verse-fx i').length}});
    assert.equal(result.border,'rgba(0, 0, 0, 0)',name+' native frame must be transparent');
    assert.equal(result.clip,'none');assert.equal(result.theme,theme);assert.equal(result.frame,frame);
    assert.equal(result.banner,'pink_paradise');assert.equal(result.atm,'dots');assert.equal(result.font,'serif');assert.equal(result.fx,'thread_sparks');assert.equal(result.fxCount,0);
    assert(result.over<=2,name+' horizontal overflow '+result.over);
   };
   await verify('sharp_cutline','gold');
   if(nav){await p.locator(nav).first().click();await verify('sharp_cutline','gold');}
   else {
    const academy=p.getByRole('button',{name:/Lernakademie|Lernmodus|Von Null lernen/i}).first();
    if(await academy.isVisible()){await academy.click();await verify('sharp_cutline','gold');}
   }
   for(const [theme,frame] of [['paper','pixel'],['cosmic','legend'],['sakura','gold']]){
    await p.evaluate(({theme,frame})=>{const s=JSON.parse(localStorage.getItem('studyverse_profile_v1'));Object.assign(s.equipped,{theme,frame});localStorage.setItem('studyverse_profile_v1',JSON.stringify(s));window.dispatchEvent(new Event('pageshow'));},{theme,frame});
    await verify(theme,frame);
   }
   await p.setViewportSize({width:390,height:844});await verify('sakura','gold');
   await p.screenshot({path:path.join(screenshots,'theme4-'+subject+'-'+url.replaceAll('/','-')+'-390.png')});
   // Restore default and prove no renderer remains on adapter-owned legacy surfaces.
   await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('studyverse_profile_v1'));s.equipped.theme='base';s.equipped.frame='none';localStorage.setItem('studyverse_profile_v1',JSON.stringify(s));window.dispatchEvent(new Event('pageshow'));});
   await p.waitForFunction(()=>document.body.dataset.theme==='base'&&!document.querySelector('[data-sv-adapter="trainer"] svg[data-sv-layer]'));
   assert(!issues.length,name+' JS errors '+issues.join('; '));
   console.log('PASS Theme 4 trainer '+name+' direct entry, navigation, four designs, mobile and legacy fallback');
  }finally{await c.close();}
 }
 // Angular public-facing surfaces and nested preview isolation, without real account writes.
 for(const width of [390,1366]){
  const c=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'}),p=await c.newPage();
  try{
   await p.addInitScript(()=>{localStorage.setItem('studyverse_import_prompt_seen_v1','1');localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:55,tokens:777,nickname:'Integration Tester',inventory:['paper','goldframe'],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],equipped:{theme:'paper',frame:'gold',banner:'default',avatar:'default'}}));});
   await p.goto(base,{waitUntil:'load'});
   const check=async(sel)=>{await p.locator(sel+'[data-sv-auto] svg[data-sv-layer]').first().waitFor();assert.equal(await p.locator(sel+'[data-sv-auto] svg[data-sv-layer]').first().getAttribute('data-sv-theme'),'paper');};
   await p.locator('.navigation button[aria-label="Item-Shop"]').click();await p.getByRole('tab',{name:'Entdecken'}).click();await check('.store-item');
   await p.locator('.store-item[data-item="cosmic"]').click();await p.locator('.preview-after .shop-frame-card svg[data-sv-layer][data-sv-theme="cosmic"]').first().waitFor();
   assert.equal(await p.locator('.preview-before .shop-frame-card svg[data-sv-layer]').first().getAttribute('data-sv-theme'),'paper');
   await p.locator('.navigation button[aria-label="Spind"]').click();await check('.locker-slot');
   assert.equal(await p.locator('.locker-grid .locker-slot').count(),8);
   assert.equal(await p.locator('.locker-preview').evaluate(el=>getComputedStyle(el).overflowY),'visible');
   await p.locator('.notification-bell').click();await check('.notification-panel');
   await p.locator('.notification-bell').click();
   await p.locator('.top-profile-link').click();await check('.own-player-card');
   assert.equal(await p.locator('.own-player-card [role="progressbar"]').getAttribute('aria-valuenow'),'50');
   await p.screenshot({path:path.join(screenshots,'theme4-profile-'+width+'.png')});
   const save=await p.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
   assert.equal(save.xp,55);assert.equal(save.tokens,777);assert.equal(save.equipped.theme,'paper');assert.equal(save.equipped.frame,'gold');
   console.log('PASS Theme 4 real Angular Shop, preview, Spind, notifications and profile '+width);
  }finally{await c.close();}
 }
 // Two real directory entries, with independent public showcase values.
 const c=await browser.newContext({viewport:{width:1366,height:850},reducedMotion:'reduce'}),p=await c.newPage();
 try{
  const uid='theme4-owner',project='demo-theme4',root='projects/'+project+'/databases/(default)/documents/users/'+uid,time='2026-12-11T09:00:00Z';
  const save={version:1,profile:{nickname:'ThemeOwner',xp:55,tokens:777,inventory:['paper','goldframe'],equipped:{theme:'paper',frame:'gold',banner:'default'},claimedLevels:{},activity:[],trainerSaves:{},christmas2026Granted:true,christmas2026PopupSeen:true,noticeBackfillV1:true,rewardSeen:{},rewardQueue:[],shopDropMigrationV1:true},trainers:{}};
  const parts=require('./firestore-snapshot-v2.cjs').splitSnapshot(save);
  const docs=new Map([[root,{name:root,updateTime:time,fields:{schemaVersion:{integerValue:'2'},revision:{integerValue:'0'},updatedAt:{timestampValue:time}}}]]);
  for(const [key,payload] of Object.entries(parts))docs.set(root+'/'+key,{name:root+'/'+key,updateTime:time,fields:{schemaVersion:{integerValue:'2'},payload:{stringValue:payload}}});
  const profile=(id,nickname,theme,frame,avatar)=>({name:'projects/'+project+'/databases/(default)/documents/publicProfiles/'+id,fields:{nickname:{stringValue:nickname},avatar:{stringValue:avatar},selectedTitle:{stringValue:'Weltenentdecker'},level:{integerValue:'10'},showcase:{stringValue:JSON.stringify({theme,frame,atm:'dots',banner:'pink_paradise',font:'serif',fx:'thread_sparks',courses:[{id:'dsai-test-01',done:2,total:16,assessment:{version:1,tasksDone:0,tasksTotal:170,boss:0}},{id:'nscs-smue-02',done:15,total:15,assessment:{version:1,tasksDone:38,tasksTotal:38,boss:100}},{id:'wmc-pa-01',done:0,total:4,assessment:{version:1,tasksDone:0,tasksTotal:46,boss:0}},{id:'bwm-test-02',done:10,total:10,percent:100,assessment:{version:1,tasksDone:0,tasksTotal:26,boss:0}},{id:'pos-pa-01',done:20,total:20,percent:100}],dino:{id:'kenny-2026',level:5}})}}});
  const publicDocs=[profile('one','Razor Tester','sharp_cutline','gold','kenny_avatar_zebra'),profile('two','Galaxy Tester','cosmic','legend','dsai_panda')];
  let seq=0;
  await c.route('**/cloud-config.json',r=>r.fulfill({json:{apiKey:'synthetic-test-api-key',projectId:project,migrationV2:true}}));
  await c.route('https://firestore.googleapis.com/**',async r=>{
   const u=new URL(r.request().url()),name=decodeURIComponent(u.pathname.slice(4)),method=r.request().method();
   if(method==='POST'&&name.endsWith('/documents:commit')){
    const writes=r.request().postDataJSON().writes,writeResults=[];
    for(const w of writes){const key=w.update?.name||w.delete;if(w.delete){docs.delete(key);writeResults.push({});continue;}const old=docs.get(key),updateTime=new Date(Date.parse(time)+ ++seq*1000).toISOString();docs.set(key,{name:key,updateTime,fields:w.updateMask?{...old?.fields,...w.update.fields}:w.update.fields});writeResults.push({updateTime});}
    return r.fulfill({json:{writeResults}});
   }
   if(method==='GET'&&docs.has(name))return r.fulfill({json:docs.get(name)});
   if(method==='GET'&&name.endsWith('/publicProfiles'))return r.fulfill({json:{documents:publicDocs}});
   if(method==='PATCH'&&name.includes('/publicProfiles/'))return r.fulfill({json:{name,fields:{}}});
   return r.fulfill({status:404,json:{error:{status:'NOT_FOUND'}}});
  });
  await p.addInitScript(uid=>{localStorage.setItem('studyverse_import_prompt_seen_v1','1');localStorage.setItem('studyverse_cloud_session_v1',JSON.stringify({uid,username:'themeowner',idToken:'mock-id-token',refreshToken:'mock-refresh-token',expiresAt:Date.now()+3600000}));},uid);
  await p.goto(base+'#/community',{waitUntil:'load'});
  await p.waitForFunction(()=>document.querySelector('.ux-shell')?.dataset.theme==='paper'&&!document.querySelector('.cloud-auth-veil'));
  const one=p.locator('.friend-card').filter({hasText:'Razor Tester'}),two=p.locator('.friend-card').filter({hasText:'Galaxy Tester'});
  await one.locator(':scope > svg[data-sv-layer][data-sv-theme="sharp_cutline"][data-sv-frame="gold"]').waitFor();
  await two.locator(':scope > svg[data-sv-layer][data-sv-theme="cosmic"][data-sv-frame="legend"]').waitFor();
  for(const [card,theme,frame] of [[one,'sharp_cutline','gold'],[two,'cosmic','legend']]){
   await card.locator('.friend-profile-button').click();
   await p.locator('.friend-showcase > svg[data-sv-layer][data-sv-theme="'+theme+'"][data-sv-frame="'+frame+'"]').waitFor();
   assert.equal(await p.locator('.ux-shell').getAttribute('data-theme'),'paper');
   const filter=p.getByRole('checkbox',{name:'Abgeschlossene Prüfungen'});
   assert(await filter.isChecked(),'Every player card defaults to completed exams only');
   const courses=p.locator('.friend-showcase-course');
   assert.equal(await courses.count(),1);
   assert((await courses.first().innerText()).includes('NetVerse'));
   await filter.uncheck();
   await p.waitForFunction(expected=>document.querySelectorAll('.friend-showcase-course').length===expected,examCount);
   assert.equal(await courses.count(),examCount,'All registered exams appear with the filter disabled');
    assert((await courses.allTextContents()).some(t=>t.includes('BWMVerse')),'BWMVerse must appear even without published progress');
   assert((await courses.nth(1).innerText()).includes('BWMVerse'));
   assert((await courses.nth(1).innerText()).includes('33%'),'All BWM lessons alone are only a third of the exam preparation');
   assert(/dsaiverse/i.test(await courses.nth(2).innerText()));
   const legacySharp=courses.filter({hasText:'SharpVerse'});
   assert((await legacySharp.innerText()).includes('Lernstand wird neu synchronisiert'),'Legacy lesson-only 100% is not presented as an exam result');
   await filter.check();
   await p.waitForFunction(()=>document.querySelectorAll('.friend-showcase-course').length===1);
   assert.equal(await courses.count(),1);
   await p.screenshot({path:path.join(screenshots,'theme4-public-'+theme+'.png')});
   await p.locator('.friend-showcase-close').click();await p.locator('.friend-showcase').waitFor({state:'detached'});
  }
  console.log('PASS Theme 4 actual authenticated public directory fixture, two independent cards and modal contexts');
 }finally{await c.close();}
};
