'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
const mod={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync('src/app/layout/page-routes.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod,mod.exports);
const {normalizeLegacyHash,resolvePage,VIEW_PATH,LOCKER_CATEGORIES}=mod.exports;
const resolve=url=>resolvePage(url,id=>['mat','nawi','wmc'].includes(id),(world,id)=>world==='mat'&&id==='maths-sa-01','kenny-2026');
for(const [hash,path] of [['#inventar','/locker'],['#inventory','/locker'],['#profile/achievements','/profile/achievements'],['#settings','/profile/settings'],['#kenny-platformer','/play/kenny/expeditions'],['#kenny-platformer-tutorial','/play/kenny/expeditions?tutorial=1'],['#notification=one%3Atwo','/?notice=one%3Atwo'],['#/learning/mat','/learning/mat'],['#unknown','/']])assert.equal(normalizeLegacyHash(hash),path);
for(const [view,path] of Object.entries(VIEW_PATH))assert.equal(resolve(path).view,view==='achievements'?'profile':view);
for(const category of LOCKER_CATEGORIES)assert.equal(resolve('/locker/'+category).category,category);
assert.equal(resolve('/locker/not-real').path,'/locker');
assert.equal(resolve('/learning/mat/maths-sa-01').chapter,'maths-sa-01');
assert.equal(resolve('/learning/mat/assessment/maths-sa-01').assessment,'maths-sa-01');
assert.equal(resolve('/learning/mat/assessment/unknown').path,'/learning/mat');
assert.equal(resolve('/learning/mat/wrong').path,'/learning/mat');
assert.equal(resolve('/learning/wrong').path,'/learning');
assert.equal(resolve('/companions/missing').path,'/companions');
assert.equal(resolve('/companions/kenny/skins').view,'companion-designer');
assert.equal(resolve('/companions/kenny/achievements').companionTab,'achievements');
assert.equal(resolve('/season/missing').path,'/season');
assert.equal(resolve('/season').view,'season');
assert.equal(resolve('/locker').view,'locker');
assert(!/shopTab|setShopTab/.test(sourceFor('src/app/app.ts')+sourceFor('src/app/app.html')+sourceFor('src/app/layout/page-routes.ts')));
function sourceFor(path){return fs.readFileSync(path,'utf8');}
assert.equal(resolve('/season/kenny-2026').season,true);
assert.equal(resolve('/play/kenny/expeditions?tutorial=1').tutorial,true);
assert.equal(resolve('/play/kenny/research').path,'/play/kenny/research');
for(const path of ['/play/kenny','/play/kenny/missions','/play/kenny/quiz','/play/kenny/boss'])assert.equal(resolve(path).view,'gameplay-entry');
assert.equal(resolve('/play/kenny/expeditions?return=kennyverse').path,'/play/kenny/expeditions?return=kennyverse');
assert.equal(resolve('/play/kenny/expeditions?return=https://example.com').path,'/play/kenny/expeditions');
assert.equal(resolve('/community').view,'friends');
assert.equal(resolve('/unknown').path,'/');
const html=fs.readFileSync('src/app/app.html','utf8'),sidebar=fs.readFileSync('src/app/layout/sidebar.component.html','utf8'),topbar=fs.readFileSync('src/app/layout/topbar.component.html','utf8'),nav=sidebar.match(/<nav class="navigation"[\s\S]*?<\/nav>/)[0];
assert.equal((nav.match(/routerLink="/g)||[]).length,5);
assert(!nav.includes('Dino-Verse'));
assert(sidebar.includes('sidebar-season-link')&&topbar.includes('top-season-link')&&html.includes('<router-outlet'));
assert(html.includes('studyverseSidebar')&&html.includes('studyverseTopbar'));
console.log('PASS: routing model, aliases, invalid IDs, five destinations and separate season');

// Verify every registered trainer remains available and old external links have a route.
const path=require('node:path');
const registry=sourceFor('src/app/trainer-registry.ts');
const trainers=[...registry.matchAll(/\bpath:\s*'([^']+\/index\.html)'/g)].map(m=>m[1]);
assert.equal(trainers.length,8,'All eight current trainers remain registered');
assert(trainers.includes('nscs/smue-02/index.html'));
for(const trainer of trainers)assert(fs.existsSync(path.join('public',trainer)),trainer+' entry missing');
const legacySources=[...trainers.map(p=>'public/'+p),'public/daily/app.js','public/kennyverse/index.html','public/pos/pa-01/app.js'];
for(const p of legacySources){
 const source=sourceFor(p);
 for(const m of source.matchAll(/(?:\.\.\/)+#([a-z][a-z0-9/-]*)/gi)){
  const alias=m[1];
  assert(Object.hasOwn(mod.exports.LEGACY_HASHES,alias),'Unregistered standalone return link: '+p+' #'+alias);
 }
}
assert(sourceFor('public/daily/index.html').includes("../kennyverse/index.html'+location.search+location.hash"));
assert(sourceFor('public/daily/app.js').includes('?kenny-panel=designer'));
assert(sourceFor('src/app/layout/topbar.component.html').includes('notification-bell'),'Central Studyverse keeps its notification entry point');
assert(!sourceFor('public/shared/notifications.js').includes('standalone-notifications'),'Standalone worlds do not mount an inbox');
console.log('PASS: eight trainer entry points, standalone return aliases, daily redirect and panel/notification entry points');

assert.equal(resolve('/companions/kenny/equipment').companionSection,'equipment');
assert.equal(resolve('/companions/kenny/skills').companionSection,'skills');
assert.equal(resolve('/companions/kenny/achievements').companionSection,'achievements');
assert.equal(resolve('/companions/kenny').companionId,'kenny');
assert.equal(resolvePage('/companions/test-only',()=>false,()=>false,[],id=>id==='test-only').companionId,'test-only');

assert.equal(LOCKER_CATEGORIES.length,8);
assert.equal(resolve('/locker/skin').path,'/companions/kenny/skins');
assert.equal(resolve('/locker/dinoSkin').path,'/companions/kenny/skins');
for(const slot of ['offense','defense'])assert.equal(resolve('/locker/'+slot).path,'/companions/kenny/equipment');
assert.equal(resolve('/locker/avatar?item=kenny_avatar_pink').path,'/locker/avatar?item=kenny_avatar_pink');
assert.equal(resolve('/locker/avatar?item=%2Fbad').path,'/locker/avatar');
