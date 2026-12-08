'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
const source=fs.readFileSync('src/app/dino-season.ts','utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const definition=require('../public/shared/season-registry.json');
const registryStub={exports:{}};
const registrySource=fs.readFileSync('src/app/features/seasons/season-registry.ts','utf8');
vm.runInNewContext(ts.transpileModule(registrySource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,{module:registryStub,exports:registryStub.exports,require:()=>definition,Date,Math,Number,Object,Set,String,Error});
const stub={exports:{}};vm.runInNewContext(compiled,{module:stub,exports:stub.exports,require:()=>registryStub.exports,Date,Math,Number,Object,Set,String,Error});
const d=stub.exports;
assert.deepEqual(Array.from({length:5},(_,i)=>d.dinoLevel([0,3,8,15,25][i])),[1,2,3,4,5]);
assert.equal(d.dinoLevel(24),4);assert.equal(d.dinoLevel(100),5);
assert.equal(d.KENNY_SEASON.price,300);
assert.equal(d.KENNY_SEASON.season,1);
assert.equal(d.isKennyActive(d.KENNY_SEASON.start),true);
assert.equal(d.isKennyActive(d.KENNY_SEASON.end),false);
for(const o of d.KENNY_ODDS)assert.equal(Object.values(o).reduce((n,x)=>n+x,0),100);
assert.deepEqual(Array.from(d.KENNY_ODDS,x=>x.event),[1,3,5,7,9]);
assert.deepEqual(Array.from(d.KENNY_ODDS,x=>x.token1000),[1,1,1,2,2]);
assert.deepEqual(Array.from(d.KENNY_ODDS,x=>x.token500),[5,5,5,5,5]);
assert.deepEqual(Array.from(d.KENNY_ODDS,x=>x.token100),[30,29,28,27,26]);
const professors=['title_chaos','dsai_title_weber','sharp_title_spermann'].map(id=>({id,drop:id.startsWith('sharp_')?'pos-pa-01':id.startsWith('dsai_')?'dsai-test-01':'nawi-test-01',group:'title',requirement:{metric:'boss',value:100},cost:1200}));
const ordinary=[{id:'small',drop:'nawi-test-01',group:'avatar',cost:200},{id:'medium',drop:'dsai-test-01',group:'frame',cost:200},{id:'large',drop:'nawi-test-01',group:'theme',cost:900}];
const pool=d.eligibleDinoItems([...professors,...ordinary],new Set());
assert.equal(pool.event.length,5);
assert.equal(pool.zebra.length,1);
assert.equal(pool.reindeer.length,1);
assert.equal(pool.reindeer[0].id,'kenny_skin_reindeer');
assert.deepEqual(Array.from(d.KENNY_ODDS,x=>x.reindeer),[1.5,1.5,1.5,5,5]);
assert.equal(d.KENNY_ZEBRA_SKIN.id,'kenny_skin_zebra');
assert.equal(d.KENNY_ODDS[4].zebra,0.5,'Level 5 zebra chance must be 0.5%');
assert.deepEqual(Array.from(d.KENNY_ODDS,x=>x.zebra),[0,0,0,0.5,0.5],
 'Zebra MUST NOT be obtainable below level 4; level 4 and 5 have fixed 0.5% odds');
assert.equal(d.KENNY_BLUE_AVATAR.id,'kenny_avatar');
assert.equal(d.KENNY_BLUE_SKIN.id,'kenny_skin_blue');
assert(!pool.event.some(item=>item.id==='kenny_avatar'),'Blue Kenny must unlock at level 5, not by chance');
assert(!pool.event.some(item=>item.id==='kenny_skin_blue'),'Blue skin accompanies the first colored skin, not a separate draw');
assert.equal(d.KENNY_SKIN_AVATARS.length,5);
for(const color of ['pink','green','red','zebra','reindeer']){
 const avatar=d.kennyAvatarForSkin('kenny_skin_'+color);
 assert.equal(avatar.id,'kenny_avatar_'+color);
 assert.equal(d.kennyAvatarSkin(avatar.id),color);
 assert(!pool.event.some(item=>item.id===avatar.id),'Matching avatars must not take extra draw slots');
}
assert.equal(d.kennyAvatarSkin('🦖'),'blue','Existing blue equips must remain recognizable');
assert.equal(pool.small.length,1);assert.equal(pool.medium.length,1);assert.equal(pool.large.length,1);
const typedRewards=[
 ['avatar','small',900],['title','small',800],['fx','medium',100],['frame','medium',200],
 ['banner','large',200],['atm','large',100],['theme','large',300]
].map(([group,tier,cost])=>({id:'type_'+group,drop:'nawi-test-01',group,tier,cost}));
const typedPool=d.eligibleDinoItems(typedRewards,new Set());
for(const item of typedRewards){
 assert(typedPool[item.tier].some(x=>x.id===item.id),item.group+' must use its cosmetic category regardless of price');
 assert.equal(Object.values(typedPool).flat().filter(x=>x.id===item.id).length,1);
}
const ownedTypes=d.eligibleDinoItems(typedRewards,new Set(['type_banner','type_fx','type_title']));
for(const id of ['type_banner','type_fx','type_title'])assert(!Object.values(ownedTypes).flat().some(x=>x.id===id));
assert.equal(d.actualDinoOdds(5,typedPool).reindeer,5,'Grouping must preserve the Reindeer drop chance');
assert(!Object.values(pool).flat().some(x=>professors.some(p=>p.id===x.id)));
assert.equal(d.drawDinoReward(5,pool,()=>.995).tokens,1000);
assert.equal(d.drawDinoReward(1,pool,()=>0).item.id,'small');
const noSmall=d.eligibleDinoItems(ordinary,new Set(['small','kenny_skin_red']));
assert.equal(noSmall.small.length,0);assert.equal(noSmall.event.length,4);
assert.equal(Object.values(d.actualDinoOdds(5,noSmall)).reduce((n,x)=>n+x,0),100);
assert.equal(d.actualDinoOdds(5,noSmall).token1000,2,'Removing owned items must not inflate token jackpots');
const rich=d.eligibleDinoItems([...ordinary,...Array.from({length:24},(_,i)=>({id:'extra_'+i,drop:'dsai-test-01',group:'avatar',cost:200}))],new Set());
assert.equal(rich.small.length,25);
assert.equal(d.actualDinoOdds(5,rich).event,9,'More than 20 ordinary rewards must not raise the level-five exclusive chance');
assert.equal(d.actualDinoOdds(5,noSmall).token100,43.5,'Empty small-item tier shifts to 100 TT, not the remaining cosmetics');
const sparse=d.eligibleDinoItems([{id:'sharp_only',drop:'pos-pa-01',group:'avatar',cost:200,requirement:{metric:'boss',value:99}}],new Set());
assert.equal(sparse.small.length,0,'Kenny must never drop Sharpverse cosmetics');
assert(Math.abs(d.actualDinoOdds(2,sparse).token100-89.5)<1e-8,'Empty regular tiers shift their chance to 100 TT');
const empty=d.eligibleDinoItems([...professors,...ordinary],new Set([
 ...professors.map(item=>item.id),...ordinary.map(item=>item.id),...d.KENNY_EVENT_ITEMS.map(item=>item.id)
]));
assert.equal(Object.values(empty).flat().length,0);
assert.equal(d.actualDinoOdds(5,empty).zebra,0,'Owned zebra cannot drop twice');
assert.equal(d.drawDinoReward(5,pool,()=>0.6675).item?.id,'kenny_skin_zebra','Zebra owns a reserved 0.5% slot');
assert.equal(d.drawDinoReward(4,pool,()=>0.6575).item?.id,'kenny_skin_zebra','Level 4 Zebra also has a reserved 0.5% slot');
for(let level=1;level<=5;level++){
 assert.equal(d.actualDinoOdds(level,pool).zebra,level<4?0:0.5,
   'Wrong effective Zebra chance for Kenny level '+level);
 const zebraRolls=Array.from({length:10000},(_,i)=>d.drawDinoReward(level,pool,()=>(i+0.5)/10000))
   .filter(prize=>prize.tier==='zebra').length;
 assert.equal(zebraRolls,level<4?0:50,
   'Every 10,000 equally spaced rolls must give exactly 0 / 50 Zebra slots at level '+level);
}
const emptyOdds=d.actualDinoOdds(5,empty);
assert.equal(Object.values(emptyOdds).reduce((n,x)=>n+x,0),100);
assert.deepEqual([emptyOdds.token100,emptyOdds.token500,emptyOdds.token1000],[93,5,2]);
for(const [roll,tokens] of [[0,100],[.95,500],[.995,1000]]){
 const reward=d.drawDinoReward(5,empty,()=>roll);
 assert.equal(reward.tokens,tokens,'Exhausted item pools must still pay token prizes');
 assert.equal(reward.item,undefined);
}
const state={feeds:35,overfeeds:10,overTokenWins:1400,skin:'blue',settled:false,settlement:0};
assert.equal(d.cashbackDue(state),1500);
assert.equal(d.normalizeDinoState({...state,overfeeds:0}).overfeeds,10,
 'Old max-level feeds must count retroactively even if the former counter is stale');
const end=d.settleDinoSeason(state,d.KENNY_SEASON.end);
assert.equal(end.tokens,1500);assert.equal(end.item.id,'kenny_fossil_frame');
assert.equal(d.settleDinoSeason(end.state,d.KENNY_SEASON.end+1000),null,'Settlement must be once per season');
assert.equal(d.settleDinoSeason({...state,feeds:24,overfeeds:0},d.KENNY_SEASON.end).item,undefined);
assert.equal(d.settleDinoSeason(state,d.KENNY_SEASON.end-1),null);
assert(d.hasKennyCompanion(d.freshDinoState(),d.KENNY_SEASON.start),'Kenny visits during his active season');
assert(!d.hasKennyCompanion(d.freshDinoState(),d.KENNY_SEASON.end),'Kenny leaves at season end below level 5');
assert(!d.kennyStaysAfterSeason({...state,feeds:24}),'24 feeds do not grant permanent companionship');
assert(d.kennyStaysAfterSeason({...state,feeds:25}),'25 feeds retain Kenny permanently');
assert(d.hasKennyCompanion({...state,feeds:25},d.KENNY_SEASON.end+180*86400000),
 'Kennyverse stays unlocked beyond the season after reaching level 5');
const html=fs.readFileSync('src/app/app.html','utf8')+fs.readFileSync('src/app/features/seasons/season-page.component.html','utf8'),css=fs.readFileSync('src/styles.scss','utf8');
const designer=fs.readFileSync('src/app/features/dinoverse/dino-designer/dino-designer.component.html','utf8');
const rewardOverview=fs.readFileSync('src/app/features/dinoverse/rewards/kenny-reward-overview.component.html','utf8');
const poolDialog=fs.readFileSync('src/app/features/dinoverse/rewards/kenny-pool-dialog.component.html','utf8');
assert(html.includes('kenny-sprite')&&html.includes('kenny-feeding')&&designer.includes('kennyPortrait(skin.id)'));
assert(html.includes('Kennyverse betreten')&&html.includes('[celebration]="true"')&&html.includes('openCompanions()'));
assert(rewardOverview.includes('Ab Level 5 schließt sich Kenny deinen Begleitern an.'),
 'Level-5 hint must correctly say Kenny joins your companions');
assert(html.includes("player.showcase.dino?.level===5?'max.'"),
 'Player showcase must display the earned maximum Dino Level as max.');
assert(!html.includes("shopTab===\'earn\'"),'No leftover earning tab');
const appTS=fs.readFileSync('src/app/app.ts','utf8');
assert(!html.includes('kenny-test-unlock')&&!appTS.includes('testUnlockZebra')&&!appTS.includes('canTestUnlockZebra'),
 'Temporary zebra Test control and its unlock logic must be removed, without removing the earned reward');
assert(appTS.includes('KENNY_ZEBRA_SKIN')&&appTS.includes('get kennySkin()'),
 'Zebra cosmetic and its equipped skin must remain compatible with saved profiles');
assert(html.includes('kenny-action-row')&&html.includes('kenny-style-btn')&&
 html.includes('<app-dino-designer')&&html.includes('(skinSelected)="setKennySkin($event)"')&&
 designer.includes('let skin of ownedSkins')&&designer.includes('(click)="skinSelected.emit(selected)"'),
 'Dino Designer must be accessible beside the feeding button and show attainable skins');
const equipSource=fs.readFileSync('src/app/features/inventory/cosmetic-equip.service.ts','utf8');
assert(appTS.includes('ownedPlayerCosmetics([...this.items,...LEGACY_OWNED_ITEMS]')&&appTS.includes('i.cost>0&&isPlayerCosmeticSlot(i.group)')&&equipSource.includes('!isPlayerCosmeticSlot(item.group)'),
 'Dino skins are not regular Shop or Inventory cosmetics');
assert(html.includes('<app-kenny-pool-dialog')&&poolDialog.includes('kenny-pool-dialog')&&!poolDialog.includes('Ein Futter kostet 300 TT. Du erhältst'),
 'Prize dialog must no longer waste vertical room on redundant instructions');
const serviceSource=fs.readFileSync('src/app/features/seasons/season-progress.service.ts','utf8');
assert(serviceSource.includes('Banner, Hintergründe & Themes')&&serviceSource.includes('Effekte & Rahmen')&&serviceSource.includes('Avatare & Titel'));
assert(serviceSource.includes('[...pools.event,...pools.reindeer,...pools.zebra]'),'Rare skins belong to Saisonexklusiv');
assert(html.includes('kenny-season-summary')&&html.includes('[kennyRegularExclusivesComplete]')&&
 poolDialog.includes('kenny-pool-complete-regular')&&poolDialog.includes('kenny-pool-complete-zebra')&&
 poolDialog.includes('(click)="closeRequested.emit()"'), 'Reward tiles and popup must retain parent data and close events');
assert(css.includes('.universe.kenny-mode.kenny-mode{height:100dvh;min-height:0;overflow:hidden}'));
for(const skin of ['blue','pink','green','red','zebra']){
 for(const action of ['idle','feed']){
  const name='kenny-'+skin+'-'+action+'-strip.png';
  assert(css.includes(name),'CSS must load the dedicated '+skin+' '+action+' sprite sheet');
  assert(fs.existsSync('src/assets/kenny/skins/'+name),'Missing actual '+name+' PNG');
 }
 assert(fs.existsSync('public/kenny/skins/kenny-'+skin+'-portrait.png'),'Missing '+skin+' skin portrait');
}
assert(!css.includes('kenny-zebra-mask')&&!css.includes('.kenny-sprite[data-skin="zebra"]::after'),
 'No zebra overlay is allowed on the live sprite');
assert(css.includes('kenny-drone-flight')&&css.includes('kenny-meat-drop'),
 'Feeding drone and meat animation must keep working');
console.log('PASS: Kenny odds, professor exclusions, unique items, levels, cashback and one-time finale.');

// Validate the committed artwork with the same checks as npm prebuild.
require('node:child_process').execFileSync(process.execPath,['scripts/prepare-kenny-reindeer-frames.cjs'],{stdio:'inherit'});
for(const anim of ['idle','feed']){
 const png=fs.readFileSync('src/assets/kenny/skins/kenny-reindeer-'+anim+'-strip.png');
 const blue=fs.readFileSync('src/assets/kenny/skins/kenny-blue-'+anim+'-strip.png');
 assert.equal(png.readUInt32BE(16),blue.readUInt32BE(16));
 assert.equal(png.readUInt32BE(20),blue.readUInt32BE(20));
 assert(d.isFourFrameKennyAtlas(png.readUInt32BE(16),png.readUInt32BE(20)));
 assert(png.length>100000&&!png.equals(blue),'Genuine new four-pose Reindeer artwork');
 assert(css.includes('assets/kenny/skins/kenny-reindeer-'+anim+'-strip.png'));
}
const portrait=fs.readFileSync('public/kenny/skins/kenny-reindeer-portrait.png');
const avatar=fs.readFileSync('public/cosmetics/avatars/kenny_reindeer_avatar.png');
assert(portrait.readUInt32BE(16)>=540&&avatar.readUInt32BE(16)>=540);
assert(portrait.equals(avatar),'Keep the approved Reindeer portrait/avatar unchanged');
assert.equal(d.kennyPortrait('reindeer'),'kenny/skins/kenny-reindeer-portrait.png');
assert.equal(d.isFourFrameKennyAtlas(4096,688),false);
assert(!css.includes('kenny-reindeer-idle-frames')&&!css.includes('kenny-reindeer-feed-frames'),'Use shared animations, not special timing');
assert(!designer.includes('Rig testen')&&!designer.includes('app-kenny-rig-preview'),'Retired rig controls must not be in the designer');
console.log('PASS: Committed Reindeer artwork uses four poses and shared animation timing.');

// Shared registry and standalone parity, including planned and exact boundaries.
const registry=registryStub.exports;
assert.equal(registry.SEASONS.length,1);
assert.equal(registry.seasonStatus(d.KENNY_SEASON,d.KENNY_SEASON.start-1),'planned');
assert.equal(registry.activeSeason(d.KENNY_SEASON.start-1),null);
assert.equal(registry.activeSeason(d.KENNY_SEASON.end),null);
assert.equal(registry.activeSeason(d.KENNY_SEASON.start).id,'kenny-2026');
const access=fs.readFileSync('public/shared/kenny-access.js','utf8');
assert.deepEqual(JSON.parse(access.match(/const SEASON=(.*);/)[1]),definition[0]);
for(const feeds of [0,24,25,35]){
 const window={};
 vm.runInNewContext(access,{window,Date,Number,JSON,localStorage:{getItem:()=>JSON.stringify({dinoSeasons:{'kenny-2026':{feeds}}})}});
 for(const now of [d.KENNY_SEASON.start-1,d.KENNY_SEASON.start,d.KENNY_SEASON.end-1,d.KENNY_SEASON.end]){
  assert.equal(window.STUDYVERSE_KENNY_ACCESS.current(now).available,d.hasKennyCompanion({...d.freshDinoState(),feeds},now));
 }
}
const serviceStub={exports:{}};
vm.runInNewContext(ts.transpileModule(serviceSource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:serviceStub,exports:serviceStub.exports,require:()=>d,Date,Math,Number,Object,Set,String,Error});
const service=new serviceStub.exports.SeasonProgressService();
const gate={now:d.KENNY_SEASON.start,busy:false,animating:false,celebrating:false,tokens:300,ready:true,configured:true,signedIn:true,maySave:true};
assert(service.canFeed(gate));
for(const invalid of [{busy:true},{animating:true},{celebrating:true},{tokens:299},{ready:false},{signedIn:false},{maySave:false},{now:d.KENNY_SEASON.end},{now:d.KENNY_SEASON.start-1}])assert(!service.canFeed({...gate,...invalid}));
const feed=service.feed({...d.freshDinoState(),feeds:24},pool,[],{},()=>.995);
assert.equal(feed.next.feeds,25);assert(feed.reachedLevelFive);assert(feed.inventory.includes('kenny_avatar'));
assert.equal(feed.prize.tokens,1000);
console.log('PASS: registry, shared access parity, feed gates and pure reward service');
