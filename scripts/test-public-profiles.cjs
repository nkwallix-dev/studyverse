'use strict';
/* Provisional legacy levels may be DISPLAYED but never edited or trusted as verified scores. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ts=require('typescript');
const source=fs.readFileSync('src/app/cloud.ts','utf8');
const rules=fs.readFileSync('firestore.rules','utf8');
const mirror=fs.readFileSync('firebase/firestore.rules','utf8');
const angular=fs.readFileSync('src/app/app.ts','utf8');
const html=fs.readFileSync('src/app/app.html','utf8');
const topbarHtml=fs.readFileSync('src/app/layout/topbar.component.html','utf8');
const css=fs.readFileSync('src/app/app.scss','utf8');
const shopCss=fs.readFileSync('src/styles.scss','utf8');
assert.equal(rules,mirror,'The repository and Firebase rules copies must stay identical');
assert(/match \/users\/\{userId\}/.test(rules)&&rules.includes('request.auth.uid == userId'),
 'Private cloud saves must remain owner-only');
assert(/match \/publicProfiles\/\{userId\}/.test(rules)
 &&rules.includes('allow get, list: if request.auth != null;')
 &&rules.includes("request.resource.data.keys().hasOnly(['nickname', 'avatar', 'selectedTitle', 'showcase', 'updatedAt'])")
 &&rules.includes("request.resource.data.diff(resource.data).affectedKeys()")
 &&rules.includes(".hasOnly(['nickname', 'avatar', 'selectedTitle', 'showcase', 'updatedAt'])"),
 'Friend cards may be updated only by their owner and never edit an existing level field');
assert(/match \/verifiedProfiles\/\{userId\}\s*\{[\s\S]*?allow get, list: if request.auth != null;[\s\S]*?allow create, update, delete: if false;/.test(rules),
 'The true competitive leaderboard stays server-only');
assert(!angular.includes('publishPlayerProfile('),'No user-supplied level publishing allowed');
assert(source.includes('documents/publicProfiles')&&!source.includes('documents/verifiedProfiles'),
 'The friends directory must be distinct from the verified ranking system');
assert(html.includes("displayPlayerLevel(player) === null ? '–' : displayPlayerLevel(player)")
 &&html.includes('*ngFor="let player of displayedPlayers; let i = index"')
 &&html.includes('#{{i+1}}')&&angular.includes('return this.isOwnPlayer(player)?this.level:player.level'),
 'Own level appears immediately while other cards use the admin snapshot');
assert(html.includes('friend-profile-button')&&html.includes('friend-showcase-veil')&&html.includes('friend-showcase-courses')&&angular.includes('openPlayerProfile(player:PublicPlayer)'),
 'Public player profiles show cosmetics, level, and completed lessons in a modal');
assert(shopCss.includes('.friend-showcase-veil > .friend-showcase.universe{display:flex;')
 &&shopCss.includes('.friend-showcase.universe > .friend-showcase-cover.hero{width:100%;')
 &&shopCss.includes('.friend-showcase-courses{min-height:0;flex:1;')
 &&shopCss.includes('.friend-showcase-loadout{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}'),
 'The modal fits its viewport and scrolls only course progress on phones');
assert(!html.includes('friends-summary')&&!html.includes('friends-directory-note')&&!html.includes('friends-refresh'),
 'Friends page removes clutter and manual refresh button');
assert(html.includes('friends-list')&&html.includes('friend-character'),
 'Friend character cards remain visible');
assert(/<div class="top-pills">[\s\S]*?class="top-pill token"[\s\S]*?class="top-friends-link"[\s\S]*?class="top-profile-link"/.test(topbarHtml),
 'Friends button must be in the right header between TastyTokens and Mein Profil');
assert(!/<div class="topbar-left">[\s\S]*?class="top-friends-link"[\s\S]*?<\/div>\s*<div class="top-pills">/.test(html),
 'Friends button must not remain among the left breadcrumbs');
assert(html.includes('player.avatar')&&html.includes('player.title')&&html.includes('player.nickname'),
 'Friends cards keep the avatar, title and name');
assert(html.includes('SPIELERVERZEICHNIS')&&html.includes('alphabetisch')===false,
 'Friends list must no longer falsely claim to be a verified leaderboard');
assert(html.includes('class="profile-panel own-player-card"')&&html.includes('profile-achievements-preview'),'Own profile retains its player card and achievement preview');
assert(!html.includes('VERIFIZIERTE SPIELER'),'The social directory must not claim verified scores');
assert(!html.includes('No backend available'),'No placeholder error instead of working directory');
assert(html.includes('class="store-filters"')&&html.includes('(ngModelChange)="chooseDrop($event)"'),
 'Shop remains unaffected');
assert(shopCss.includes('COSMETIC CATEGORY SIGNATURES')&&css.includes('.profile-view .profile-grid'),
 'Other site UI remains unaffected');
assert(angular.includes('publishFriendCard(')&&angular.includes('this.cloud.publishFriendProfile('),
 'Existing account cards and user cosmetics must sync from the app');
const feedPath=angular.slice(angular.indexOf('async feedKenny():'),angular.indexOf('private settleKennyIfExpired()'));
assert(feedPath.includes('void this.publishFriendCard();')&&feedPath.indexOf('void this.publishFriendCard();')>feedPath.indexOf('this.cloudStatus!=='),
 'A confirmed Kenny feed must publish the updated Dino-Verse level to the player card');
assert(html.includes('[class.friends-mode]="view===\'friends\'"')&&shopCss.includes('.universe.friends-mode .friends-list{min-height:0;flex:1;overflow-y:auto;'),
 'Friends heading stays fixed and only its player list scrolls');
const registerPath=angular.slice(angular.indexOf('async submitCloudAccount(){'),
 angular.indexOf('private clearDeviceProgress(){'));
const afterHydration=registerPath.indexOf("this.cloudHydrating=false;this.cloudBusy=false;this.cloudStage='';");
const publishes=registerPath.indexOf("void this.refreshExclusiveTitle().then(()=>this.publishFriendCard());");
assert(afterHydration>0&&publishes>afterHydration,
 'New registrations and sign-ins must load entitlements before publishing their public card after hydration');
assert(registerPath.includes("if(this.cloud.session&&this.cloudMaySave&&this.cloudStatus==='✓ Online gespeichert')"),
 'Only a fully saved online account may publish its public social card');
assert(registerPath.includes("await this.cloud.save(this.cloudSnapshot());"),
 'Registration persists the private save before publishing a public card');

assert(angular.includes('void this.publishFriendCard(true)'),
 'Explicit nickname changes must update friends without overriding admin corrections during login');
assert(html.includes('KENNY</span><strong>{{player.showcase.dino?.level')
 &&html.includes('✏️ Benutzernamen ändern')&&!html.includes('☁️ Jetzt synchronisieren')
 &&html.includes('Bisheriger Benutzername')&&html.includes('Neuen Benutzernamen bestätigen'),
 'Friend profile shows Kenny level and account offers a guarded username change');
assert(angular.includes("'nawi-test-01':'1. NAWI Test'")&&
 angular.includes("'dsai-test-01':'1. DSAI Test'")&&
 angular.includes("'pos-pa-01':'1. POS PA'")&&
 angular.includes('Kenny – Season ${KENNY_SEASON.season}'),
 'Inventory collections display readable test and season names');
const session={uid:'user-123',username:'niko',idToken:'token-123',refreshToken:'refresh-123',expiresAt:Date.now()+3600_000};
const store=new Map([['studyverse_cloud_session_v1',JSON.stringify(session)]]);
const requests=[];
const doc=(uid,nickname,level=0,title='Weltenentdecker',extra={})=>({
 name:'projects/t/databases/(default)/documents/publicProfiles/'+uid,
 fields:{nickname:{stringValue:nickname},avatar:{stringValue:'🧪'},
   title:{stringValue:title},level:{integerValue:String(level)},...extra}
});
let page=0;
let existing={name:'projects/t/databases/(default)/documents/publicProfiles/user-123',
 fields:{nickname:{stringValue:'Korrigierter Name'},level:{integerValue:'31'},
  avatar:{stringValue:'🧪'},title:{stringValue:'Cheater'}}};
const fetch=async(url,opts={})=>{
 url=String(url);
 const method=opts.method||'GET';
 requests.push({url,method,body:opts.body?JSON.parse(opts.body):null});
 if(url.endsWith('cloud-config.json'))return {ok:true,json:async()=>({apiKey:'public-example-key-over-fifteen',projectId:'studyverse-unit-tests'})};
 if(url.includes('accounts:signInWithPassword')){
  const body=JSON.parse(opts.body);
  return body.password==='123456'&&body.email==='niko@accounts.studyverse.example.com'
   ?{ok:true,json:async()=>({localId:'user-123',idToken:'reauth-token',refreshToken:'reauth-refresh',expiresIn:'3600'})}
   :{ok:false,json:async()=>({error:{message:'INVALID_LOGIN_CREDENTIALS'}})};
 }
 if(url.includes('accounts:update')){
  const body=JSON.parse(opts.body);
  if(body.email==='taken@accounts.studyverse.example.com')return {ok:false,json:async()=>({error:{message:'EMAIL_EXISTS'}})};
  return {ok:true,json:async()=>({localId:'user-123',email:body.email,idToken:'updated-token',refreshToken:'updated-refresh',expiresIn:'3600'})};
 }
 if(url.includes('/publicProfiles?')){
  const docs=page++===0?
   [doc('user-123','Korrigierter Name',31,'Cheater',{selectedTitle:{stringValue:'Weltenentdecker'}}),
    doc('a','Gwendi',3),doc('bad','n*gga',70000)]:
   [doc('b','Kogi',99999,'Weltenentdecker',{avatar:{stringValue:'kenny_reindeer'}}),doc('c','Niki',5,'Weltenentdecker',{avatar:{stringValue:'kenny_avatar_reindeer'}})];
  return {ok:true,json:async()=>({documents:docs,...(page===1?{nextPageToken:'next-page'}:{})})};
 }
 if(url.includes('/publicProfiles/user-123')){
  if(method==='GET')return {ok:true,status:200,json:async()=>existing};
  if(method==='PATCH'){
   const fields=JSON.parse(opts.body).fields;
   for(const [key,value] of Object.entries(fields))existing.fields[key]=value;
   return {ok:true,json:async()=>existing};
  }
 }
 if(url.includes('/publicProfiles/new-user')){
  if(method==='GET')return {ok:false,status:404,json:async()=>({})};
  if(method==='PATCH')return {ok:true,json:async()=>({})};
 }
 throw Error('Unexpected request '+method+' '+url);
};
const out=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const moduleStub={exports:{}};
const sandbox={module:moduleStub,exports:moduleStub.exports,fetch,
 localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
 document:{baseURI:'https://example.com/studyverse/'},URL,URLSearchParams,AbortController,Date,
 setTimeout,clearTimeout,console};
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
sandbox.require = name => {
 if(name==='./features/learning/assessment-progress.mjs')return require('../src/app/features/learning/assessment-progress.mjs');
 if(name==='./notifications')return {notices:require('../public/shared/notifications.js')};
 if (name !== './features/dinoverse/equipment/companion-equipment.model') throw Error('Unexpected dependency: ' + name);
 return require('../src/app/features/dinoverse/equipment/companion-equipment.model.ts');
};
vm.runInNewContext(out,sandbox);
const {StudyverseCloud,isAllowedNickname,hasExclusiveCheaterTitle,hasExclusiveSubjectCreatorTitle,visiblePublicTitle,parsePublicShowcase,encodePublicAvatar,decodePublicAvatar}=moduleStub.exports;
assert.equal(encodePublicAvatar('kenny_avatar_reindeer'),'kenny_reindeer');
assert.equal(decodePublicAvatar('kenny_reindeer'),'kenny_avatar_reindeer');
assert.equal(decodePublicAvatar('kenny_avatar_reindeer'),'kenny_avatar_reindeer');
assert.equal(encodePublicAvatar('avatar_frog'),'avatar_frog');
assert(angular.includes('this.publicPlayers.map(player=>this.isOwnPlayer(player)?{...player,avatar:this.currentAvatar}:player)'));
assert(angular.indexOf('if(!rename&&stamp===this.friendProfileStamp)return;')>angular.indexOf('this.friendSync=this.friendSync.catch(()=>{}).then(async()=>{'));

assert.equal(parsePublicShowcase(JSON.stringify({
  theme:'gold',frame:'gold',banner:'pink_paradise',font:'serif',
  courses:[{id:'dsai-test-01',done:8,total:16,percent:999}]
})).courses[0].percent,50,'Recalculate percentages from validated completion totals');
const newAssessment={version:1,tasksDone:0,tasksTotal:26,boss:0};
assert.deepEqual(JSON.parse(JSON.stringify(parsePublicShowcase(JSON.stringify({courses:[{id:'bwm-test-02',done:10,total:10,percent:100,assessment:newAssessment}]})).courses[0])),{id:'bwm-test-02',done:10,total:10,percent:33,assessment:newAssessment});
assert.equal(parsePublicShowcase('broken').theme,'base','Old and corrupted cards use safe defaults');
assert.equal(parsePublicShowcase(JSON.stringify({courses:[{id:'nscs-smue-02',done:0,total:15}]})).courses[0].percent,0);
const {TRAINERS}=require('../src/app/trainer-registry.ts');
const {collectCourseProgress,showcaseCourses}=require('../src/app/features/learning/learning-progress.ts');
const completions={ 'nscs-smue-02':15,'maths-sa-01':5,'nawi-test-01':13 };
const aggregate=collectCourseProgress(TRAINERS,t=>({courseDone:Object.fromEntries(Array.from({length:completions[t.id]||0},(_,i)=>[i,true]))}));
assert.equal(aggregate.length,TRAINERS.filter(t=>t.path).length,'Every registered exam has a public aggregate');
assert.equal(aggregate.find(c=>c.id==='wmc-pa-01').total,17);
assert.equal(aggregate.find(c=>c.id==='maths-sa-01').total,11);
assert.deepEqual(showcaseCourses(TRAINERS,aggregate,true).map(c=>c.id),['nscs-smue-02','nawi-test-01']);
const all=showcaseCourses(TRAINERS,aggregate,false);
assert.equal(all.length,aggregate.length);
assert(all.every((c,i)=>!i||all[i-1].percent>=c.percent),'All exams are sorted by progress descending');
assert.equal(showcaseCourses(TRAINERS,[],false).find(c=>c.id==='nscs-smue-02').published,false,'Legacy cards do not invent progress');
assert.equal(parsePublicShowcase(JSON.stringify({dino:{id:'kenny-2026',level:5}})).dino.level,5);
assert.equal(parsePublicShowcase(JSON.stringify({dino:{id:'kenny-2026',level:42}})).dino,undefined);
assert.equal(parsePublicShowcase(JSON.stringify({theme:'url(evil)',courses:[{id:'x',done:999,total:1}]})).courses.length,0,
 'Reject CSS injection and invalid progression data');
assert(isAllowedNickname('Niko')&&isAllowedNickname('Johannes 42'),'Legitimate nicknames permitted');
assert(!isAllowedNickname('n*gga')&&!isAllowedNickname('n1gga')&&!isAllowedNickname('admin'),
 'Known abusive or impersonating nicknames filtered');
assert.equal(visiblePublicTitle({title:{stringValue:'Cheater'},selectedTitle:{stringValue:'Weltenentdecker'}}),'Weltenentdecker');
assert.equal(visiblePublicTitle({title:{stringValue:'Cheater'},selectedTitle:{stringValue:'Cheater'}}),'Cheater');
assert.equal(visiblePublicTitle({selectedTitle:{stringValue:'Cheater'}}),'Weltenentdecker',
 'Client-supplied title alone cannot forge the exclusive title in the public directory');
assert.equal(hasExclusiveCheaterTitle({exclusiveItems:{arrayValue:{values:[{stringValue:'exclusive_title_cheater'}]}}}),true);
assert.equal(hasExclusiveSubjectCreatorTitle({exclusiveItems:{arrayValue:{values:[{stringValue:'exclusive_title_subject_creator'}]}}}),true);
assert.equal(visiblePublicTitle({selectedTitle:{stringValue:'Macht sich seine eigenen Fächer'}}),'Weltenentdecker');
assert.equal(visiblePublicTitle({selectedTitle:{stringValue:'Macht sich seine eigenen Fächer'},exclusiveItems:{arrayValue:{values:[{stringValue:'exclusive_title_subject_creator'}]}}}),'Macht sich seine eigenen Fächer');
assert(angular.includes("if(item.id==='exclusive_title_cheater')return this.exclusiveCheaterTitle;")&&
 angular.includes("i.id!=='exclusive_title_cheater'||this.exclusiveCheaterTitle"),
 'Exclusive item ownership and equipped display must require the admin entitlement');
(async()=>{
 const cloud=new StudyverseCloud();
 await cloud.initialize();
 const entries=await cloud.listPublicProfiles();
 assert.equal(entries.length,4,'Show legitimate names, not one offensive entry');
 assert.equal(entries.find(x=>x.uid==='b').avatar,'kenny_avatar_reindeer');
 assert.equal(entries.find(x=>x.uid==='c').avatar,'kenny_avatar_reindeer');
 assert.equal(entries.map(x=>x.nickname).join(','),'Kogi,Korrigierter Name,Niki,Gwendi',
  'Friends sort by historical level descending, not by nickname');
 assert.equal(entries.map(x=>x.level).join(','),'99999,31,5,3',
  'Read existing immutable public level only; never source it from localStorage');
 assert.equal(entries.find(x=>x.uid==='user-123').title,'Weltenentdecker',
  'The exclusive title must not override the actually equipped title');
 assert.equal(entries.find(x=>x.uid==='user-123').level,31,'Existing level may be shown as a provisional value');
 assert.equal(await cloud.hasExclusiveCheaterTitle(),true,
  'The old admin-only title grants the exclusive inventory entitlement');
 await cloud.publishFriendProfile('Altes Profil','🐱','Matheprofi');
 const update=requests.at(-1);
 assert.equal(update.method,'PATCH');
 assert(!update.url.includes('level')&&!Object.hasOwn(update.body.fields,'nickname'),
  'Automatic cosmetics sync must NEVER overwrite a Firebase-admin-corrected nickname');
 assert(!Object.hasOwn(update.body.fields,'level')&&!Object.hasOwn(update.body.fields,'title'),
  'Automatic owner sync must NEVER overwrite unverified levels or moderator-assigned titles');
 assert.equal(existing.fields.nickname.stringValue,'Korrigierter Name','Admin-corrected nickname preserved');
 assert.equal(existing.fields.title.stringValue,'Cheater','Cheater title preserved');
 assert.equal(existing.fields.level.integerValue,'31','Existing public level is never overwritten by the browser');
 await cloud.publishFriendProfile('Altes Profil','kenny_avatar_reindeer','Matheprofi');
 assert.equal(existing.fields.avatar.stringValue,'kenny_reindeer','Reindeer avatar must publish within the existing rules limit');
 assert.equal(existing.fields.level.integerValue,'31','Avatar sync must preserve level');
 await cloud.publishFriendProfile('Neuer Name','🐱','Matheprofi',true);
 assert.equal(existing.fields.nickname.stringValue,'Neuer Name','Explicit user nickname change must sync');
 cloud.session={...session,uid:'new-user'};
 await cloud.publishFriendProfile('NeuDabei','🧪','Weltenentdecker');
 const create=requests.at(-1);
 assert.deepEqual(Object.keys(create.body.fields).sort(),['avatar','nickname','selectedTitle','showcase','updatedAt'].sort(),
  'New public cards contain no level, XP or token balances');
 assert(!requests.some(x=>x.url.includes('/verifiedProfiles')||x.url.includes('/users/')),
  'Publishing friends never touches competitive scores or private saves');
 cloud.session={...session};
 await assert.rejects(()=>cloud.renameUsername('niko','newniko','000000'),/INVALID_LOGIN_CREDENTIALS/);
 assert.equal(cloud.session.username,'niko','A failed PIN check leaves the account alone');
 await assert.rejects(()=>cloud.renameUsername('niko','taken','123456'),/EMAIL_EXISTS/);
 assert.equal(cloud.session.username,'niko','A taken name leaves the original login intact');
 await cloud.renameUsername('niko','newniko','123456');
 assert.equal(cloud.session.username,'newniko');
 assert.equal(cloud.session.uid,'user-123','The rename preserves the Firebase UID and all private progress');
 assert.equal(JSON.parse(store.get('studyverse_cloud_session_v1')).refreshToken,'updated-refresh');
 assert.equal(requests.at(-1).body.email,'newniko@accounts.studyverse.example.com');
 assert.equal(requests.at(-1).body.password,undefined,'PIN must never be sent to the update endpoint');
 console.log('PASS: Friends ranking returns from immutable legacy levels; old cosmetics/admin title preserved, no new level writes.');
})().catch(e=>{console.error(e);process.exitCode=1});
