// Smoke-test the standalone Chemverse HTML trainer in CI.
// This checks JavaScript syntax plus the repeatable daily rewards and answer reshuffling.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('public/nawi/test-01/index.html','utf8');
const match=html.match(/<script>([\s\S]*?)<\/script>/i);
assert(match,'Expected inline Chemverse <script> source');
const js=match[1];
new Function(js); // Syntax check for the entire learning app, not just Angular.

function extract(start,end){
 const a=js.indexOf(start),b=js.indexOf(end,a);
 assert(a>=0&&b>a,'Missing '+start+' or '+end);
 return js.slice(a,b);
}
// Test multiple correct answers, repeat runs, and rolling local-day caps.
let today='2026-11-09';
let writes=0;
const state={coins:0,quizAnswerOrders:{},dailyCoin:{date:'',quizIds:[],bossPaid:false}};
const rewardFactory=new Function('state','dayString','save','toast','window',
  extract('const DAILY_QUIZ_COUNT','function randomizedChoices(')+
  ';return {dailyCoinState,awardDailyQuiz,awardDailyBoss};');
const {awardDailyQuiz,awardDailyBoss}=rewardFactory(state,()=>today,()=>writes++,()=>{},{});
for(let i=0;i<20;i++)assert.equal(awardDailyQuiz('q'+i),true);
assert.equal(state.coins,200,'20 unique correct quiz answers = 200 Tokens');
assert.equal(awardDailyQuiz('q0'),false,'No duplicate payment for the same question on the same day');
assert.equal(awardDailyQuiz('q20'),false,'No more than 20 unique quiz payments each day');
assert.equal(state.coins,200);
assert.equal(awardDailyBoss(69),false,'Boss below 70% must not pay');
assert.equal(awardDailyBoss(70),true,'Boss at 70% pays 100');
assert.equal(awardDailyBoss(100),false,'Boss pays at most once per day');
assert.equal(state.coins,300);
today='2026-11-10';
assert.equal(awardDailyQuiz('q0'),true,'Daily quiz resets the next day');
assert.equal(awardDailyBoss(85),true,'Daily Boss resets the next day');
assert.equal(state.coins,410);

const shuffleFactory=new Function('state','shuffledIndices','save',
  extract('function randomizedChoices(','function coinRain(')+
  ';return randomizedChoices;');
const stableShuffle=n=>Array.from({length:n},(_,i)=>i);
const randomize=shuffleFactory(state,stableShuffle,()=>writes++);
const q={id:'repeat-q',choices:['right','wrong1','wrong2','wrong3'],a:0};
let prev=-1;
for(let i=0;i<80;i++){
 const order=randomize(q);
 assert.deepEqual([...order].sort(),[0,1,2,3],'Choice order must remain a permutation');
 const current=order.indexOf(q.a);
 if(prev>=0)assert.notEqual(current,prev,'Repeated questions must move the right answer');
 prev=current;
}
assert(js.includes('quizSession.order=randomizedChoices(quizSession.question)'),'Quiz must use new randomization');
assert(js.includes('orders:core.map(q=>randomizedChoices(q))'),'Boss must use new randomization');
assert(js.includes("reward(q.id,15,'Quizfrage gemeistert');awardDailyQuiz(q.id);"),
 'Daily tokens must be granted only from the correct-answer branch');
assert(js.includes("awardDailyBoss(pct)"),'Boss payout must use real final score');

// Prestige title requirement must match the main Studyverse shop and be based on a perfect Boss run.
const chemFischer=js.split('\n').find(line=>line.includes("id:'title_chaos',kind:'title'"));
assert(chemFischer?.includes("requirement:{metric:'boss',value:100}"),
 'Chemverse Professor Fischer must require 100% Boss, not merely profile Level 4');
assert(!chemFischer.includes('level:4'), 'Professor Fischer is never an automatic level-4 reward');
const legacyGateFactory=new Function('state',
  extract('function shopUnlocked(s)','function shopSlot(s)')+';return shopUnlocked;');
const titleRule={requirement:{metric:'boss',value:100}};
assert.equal(legacyGateFactory({bestBoss:99})(titleRule),false,
 '99% Boss result cannot unlock Professor Fischer');
assert.equal(legacyGateFactory({bestBoss:100})(titleRule),true,
 'Only a perfect 100% Boss result unlocks Professor Fischer');

console.log('CHEMVERSE tests passed: syntax, daily caps, Boss scoring, repeat choice reshuffle.');


// Drop gate regression: learning worlds must NEVER require global profile levels.
const catalog=fs.readFileSync('src/app/shop-items.ts','utf8');
const allItems=catalog.split('\n').map(line=>line.trim()).filter(line=>line.startsWith("{id:")&&line.includes("group:"));
const seasonal=allItems.filter(line=>line.includes("drop:'christmas-2026'"));
assert.deepEqual(seasonal.map(line=>line.match(/id:'([^']+)'/)[1]).sort(),["christmas_candy","christmas_fireplace","christmas_gluhwein_title","christmas_icicles","christmas_snowflakes"]);
const maths=allItems.filter(line=>line.includes("drop:'maths-sa-01'"));
assert.equal(maths.length,14);
assert(maths.every(line=>line.includes(",requirement:")));
const chem2=allItems.filter(line=>line.includes("drop:'nawi-test-02'"));
assert.equal(chem2.length,8);assert(chem2.some(line=>line.includes("id:'chem_fossil_title'")&&line.includes("metric:'fossilQuiz',value:37")));
const reserved=allItems.filter(line=>/drop:'nawi-test-0[34]'/.test(line));
assert.equal(reserved.length,6);
const net=allItems.filter(line=>line.includes("drop:'nscs-smue-02'"));
assert.equal(net.length,4,'NetVerse contributes exactly four cosmetics');
assert.deepEqual(net.map(line=>line.match(/group:'([^']+)'/)[1]).sort(),['avatar','frame','theme','title']);
assert(net.every(line=>line.includes(',requirement:')&&!/,level:\d+/.test(line)),'NetVerse must use learning-only gates');
assert(net.find(line=>line.includes("id:'net_professor'")).includes("metric:'boss',value:100"),'Professor Fuxreiter is a perfect boss reward');
const bwm=allItems.filter(line=>line.includes("drop:'bwm-test-02'"));
assert.deepEqual(bwm.map(line=>line.match(/group:'([^']+)'/)[1]).sort(),['avatar','banner','title']);
assert(bwm.every(line=>line.includes(',requirement:')&&!/,level:\d+/.test(line)),'BWMVerse must use learning-only gates');
const community=allItems.filter(line=>line.includes("drop:'community'"));
assert.equal(community.length,2,'Community contains Graphit and Kawaii');
assert.deepEqual(community.map(line=>line.match(/id:'([^']+)'/)[1]).sort(),['graphite','sakura']);
assert(community.every(line=>line.includes("group:'theme'")&&!/,level:\d+/.test(line)&&!/,requirement:/.test(line)),'Community themes are always available without gates');
const items=allItems.filter(line=>!seasonal.includes(line)&&!maths.includes(line)&&!chem2.includes(line)&&!reserved.includes(line)&&!net.includes(line)&&!bwm.includes(line)&&!community.includes(line));
assert.equal(items.length,75,'Existing live drops exclude reservations, migrated Test 2 cosmetics and Community themes');
let global=0,chem=0,dsai=0,sharp=0;
for(const item of items){
 if(item.includes("drop:'global'")){
   global++;
   assert.match(item,/,level:\d+/,'Global item should have a profile-level requirement');
   assert.doesNotMatch(item,/,requirement:/,'Global items must not require subject-specific progress');
 }else{
   if(item.includes("drop:'nawi-test-01'"))chem++;
   else if(item.includes("drop:'dsai-test-01'"))dsai++;
    else if(item.includes("drop:'pos-pa-01'"))sharp++;
   else throw new Error('Unknown shop drop '+item);
   assert.match(item,/,requirement:/,'Verse item must require actual study progress');
   assert.doesNotMatch(item,/,level:\d+/,'Verse item MUST NOT have global level lock');
 }
}
assert.equal(global,33);assert.equal(chem,7);assert.equal(dsai,19);assert.equal(sharp,16);

// Every global profile level has at most two newly unlockable cosmetics.
const globalByLevel=new Map();
for(const line of items.filter(line=>line.includes("drop:'global'"))){
 const id=line.match(/id:'([^']+)'/)[1],level=Number(line.match(/,level:(\d+)/)?.[1]);
 assert(Number.isInteger(level)&&level>=1,'Global items must have a level gate, including level-one starter cosmetics: '+id);
 globalByLevel.set(level,[...(globalByLevel.get(level)||[]),id]);
}
for(const [level,ids] of globalByLevel){
 assert(ids.length<=2,'At most two global cosmetic unlocks at level '+level+': '+ids.join(', '));
}
for(const [id,level] of [['frost',12],['lava',13],['legend',15]]){
 const line=items.find(x=>x.includes("id:'"+id+"'"));
 assert(line?.includes("drop:'global',level:"+level),id+' must be available only from global level '+level);
}
assert(items.every(line=>!line.includes("name:'Professor Prestige'")),
 'Remove Professor Prestige theme, not the actual Professor Fischer prestige title');
for(const id of ['chem_radical','title','chem_reactor','ocean','avatar_atom','avatar_dragon']){
 assert(!items.some(line=>line.startsWith("{id:'"+id+"',")),
  'Requested removed cosmetic still exists: '+id);
}
for(const [id,drop] of [
 ['pixel','pos-pa-01'],['goldframe','pos-pa-01'],['dashed','dsai-test-01'],
 ['g_thread_sparks','pos-pa-01'],['effect_coinrain','dsai-test-01'],
 ['sharp_pink','global'],['sakura','community']
]){
 assert(items.some(line=>line.includes("id:'"+id+"'")&&line.includes("drop:'"+drop+"'")),
  id+' must be assigned to '+drop);
}
const golden=items.find(line=>line.includes("id:'goldframe'"));
assert(golden?.includes("metric:'draw',value:44"),'Sharpverse golden frame requires ALL 44 code & transfer questions');
assert(items.some(line=>line.includes("id:'g_cloud_banner'")&&line.includes("level:5")),
 'Cloudy Sky must be available at level 5');
assert(items.some(line=>line.includes("id:'sharp_pink'")&&line.includes("level:1")),
 'Pink Paradise must be purchasable immediately at account level 1');
assert(items.some(line=>line.includes("id:'sakura'")&&line.includes("name:'Kawaii'")),
 'Kawaii theme must have the shorter requested name');
for(const id of ['sharp_cutline','sharp_rain','sharp_wool']){
 assert(items.some(line=>line.includes("id:'"+id+"'")&&line.includes("drop:'pos-pa-01'")),
  'New Sharpverse equipment is missing: '+id);
}


// Standalone Chemverse must keep the same cap for its own level-gated offers.
const localShop=js.slice(js.indexOf('const SHOP=['),js.indexOf('];\nconst MENUS='));
const localItems=localShop.split('\n').filter(x=>x.startsWith("{id:"));
const localLevels=new Map();
for(const line of localItems.filter(x=>/level:\d+/.test(x))){
 const level=Number(line.match(/level:(\d+)/)[1]);
 localLevels.set(level,[...(localLevels.get(level)||[]),line.match(/id:'([^']+)'/)[1]]);
}
for(const [level,ids] of localLevels){
 assert(ids.length<=2,'At most two Chemverse level-gated cosmetics at level '+level+': '+ids.join(', '));
}
for(const id of ['title','ocean','avatar_atom','avatar_dragon']){
 assert(!localItems.some(line=>line.startsWith("{id:'"+id+"',")),
  'Local Chemverse shop still offers a removed cosmetic: '+id);
}
assert(!localItems.some(line=>line.includes("name:'Professor Prestige'")),
 'The duplicate retired Professor Prestige theme must also leave the standalone trainer');
assert(localItems.some(line=>line.includes("id:'legend'")&&line.includes("cost:330,level:15")),
 'The golden glowing legend frame must be a Level-15 purchase in standalone Chemverse too');
assert(localItems.some(line=>line.includes("id:'frost'")&&line.includes("level:12"))&&
       localItems.some(line=>line.includes("id:'lava'")&&line.includes("level:13")),
 'Absolute Null and Reaktor-Kern must have matching Level-12/13 gates in Chemverse');
assert(js.includes('legendLevel15MigrationV1')&&js.includes('state.purchased.legend=true'),
 'Players who legitimately owned the old free Level-5 legendary frame must keep it');

const studyTs=fs.readFileSync('src/app/app.ts','utf8');
assert.match(studyTs,/if\(item\.drop==='global'\)return this\.level>=\(item\.level\|\|1\)/,
 'Profile level gate applies only to global items');
assert.doesNotMatch(studyTs,/if\(this\.level<\(item\.level\|\|1\)\)return false/,
 'Subject drops may not be gated by profile level');
const studyHtml=fs.readFileSync('src/app/app.html','utf8');
assert.doesNotMatch(studyHtml,/item\.drop!=='global' && item\.level/,
 'Do not show obsolete subject-drop profile level requirements');
console.log('STUDYVERSE shop gate tests passed: 52 world cosmetics and 34 global items, at most two per level.');

// Ensure the standalone trainer and global shop retain the same title ID, name and description.
const shopCatalog=fs.readFileSync('src/app/shop-items.ts','utf8');
const professor=shopCatalog.split('\n').find(x=>x.startsWith("{id:'title_chaos',"));
assert(professor,'Existing cosmetic ID must be preserved for save compatibility');
assert(professor.includes("name:'Professor Fischer'"),'Professor title must match the requested new name');
assert(professor.includes("Unterschätz niemals jemals jemand... Unterschätz den Mann.") &&
 professor.includes("100 %"),'Professor Fischer keeps his quote and shows the 100% Boss requirement');
assert(js.includes("title_chaos:'☠️ PROFESSOR FISCHER'"),'Trainer profile must use same title');
const studyTemplate=fs.readFileSync('src/app/app.html','utf8');
assert(!studyTemplate.includes('Drop-Shop'),'Navigation and heading must say Item-Shop');
assert(!studyTemplate.includes('learning-milestones'),'Shop must not show module-level course progress');
console.log('Item-Shop rename, module summary removal and Professor Fischer naming verified.');

// Regression: completion shortcut must jump straight to unsolved reaction IDs.
assert(js.includes("case'reactionfinish':startReactionFinish()"),'Dashboard finish button must route to unfinished reactions');
assert(js.includes('data-rxjump'),'Missing reactions must be directly selectable');
assert(js.includes("$('[data-rxjump]').forEach"), 'Reaction Finish must wire every pending experiment button, not call forEach on a single DOM element');
assert(js.includes("if(reactionSession.onlyMissing&&!pending.length)"),'Completed reaction focus mode needs a success screen');
const reactionSource=extract('function remainingReactions(){','function renderReactions(){');
const reactionFactory=new Function('REACTIONS','state','reactionSession','toast','activatePage',
  reactionSource+';return {remainingReactions,jumpToReaction,startReactionFinish};');
const completed=Object.fromEntries(Array.from({length:10},(_,i)=>['r'+i,1]));
const focusState={solved:completed};
const focusSession={idx:0,step:1,answered:true,correct:true,failed:true,onlyMissing:false};
let opened='';
const focus=reactionFactory(Array.from({length:12},(_,i)=>({id:'r'+i})),focusState,focusSession,()=>{},page=>opened=page);
assert.deepEqual(focus.remainingReactions().map(x=>x.task.id),['r10','r11'],'10/12 must show only the remaining two tasks');
focus.startReactionFinish();
assert.equal(opened,'reactions');
assert.equal(focusSession.onlyMissing,true);
assert.equal(focusSession.idx,10,'Finish must jump to the first unsolved reaction');
assert.equal(focusSession.step,0,'Finish must restart the incomplete task from step one');
assert.equal(focusSession.answered,false);
focusState.solved['r10']=1;
assert.deepEqual(focus.remainingReactions().map(x=>x.task.id),['r11'],'Completing one should leave only the other');
focusState.solved['r11']=1;
assert.equal(focus.remainingReactions().length,0);
console.log('Reaction Finish tests passed: 10/12 -> two missing missions -> all completed.');

const inventoryAppTs=fs.readFileSync('src/app/app.ts','utf8');
const inventoryHtml=fs.readFileSync('src/app/app.html','utf8');
const inventoryTemplate=fs.readFileSync('src/app/features/inventory/inventory.component.html','utf8');
const inventoryStyles=fs.readFileSync('src/app/app.scss','utf8')+'\n'+fs.readFileSync('src/app/layout/shell.scss','utf8');
assert(inventoryHtml.includes("*ngSwitchCase=\"'locker'\"")&&inventoryHtml.includes("*ngSwitchCase=\"'shop'\""),'Shop and inventory must be independent pages');
const lockerTs=fs.readFileSync('src/app/features/inventory/inventory.component.ts','utf8');
assert(inventoryAppTs.includes('get inventoryCards()')&&inventoryAppTs.includes('this.ownedCatalogItems.slice()'),'Spind must list owned items only');
assert(fs.readFileSync('src/app/layout/sidebar.component.html','utf8').includes('aria-label="Spind"')&&inventoryHtml.includes('<app-inventory')&&inventoryTemplate.includes('class="locker-grid"'),'Spind navigation and slot grid missing');
const order=[...lockerTs.matchAll(/\{ id: '(avatar|title|theme|banner|atm|fx|frame|font)', label:/g)].map(x=>x[1]);
assert.deepEqual(order,['avatar','title','theme','banner','atm','fx','frame','font'],'Eight fixed loadout slots in the requested order');
assert(lockerTs.includes('card.item.group === this.category')&&inventoryAppTs.includes('planCosmeticEquip(owned,i=>this.owns(i)')&&inventoryAppTs.includes('if(!owned)return;'),'Only owned category items may be equipped');
assert(inventoryTemplate.includes('locker-picker')&&inventoryTemplate.includes('locker-preview')&&!inventoryTemplate.includes('inventory-filter-bar'),'Category selection and inline preview replace persistent filters');
assert(!inventoryTemplate.includes('✓ OWNED')&&!inventoryTemplate.includes('IM INVENTAR'),'No redundant owned badges');
assert(inventoryStyles.includes('overflow-x:clip'),'Layout must not create a scroll ancestor that breaks sticky sidebar');
assert(inventoryStyles.includes('height:100dvh;align-self:flex-start'),'Sidebar should remain full viewport height');
console.log('STUDYVERSE inventory + sidebar smoke tests passed.');

// User-facing wallet vocabulary & fair achievement reward estimates.
const shopTs=fs.readFileSync('src/app/app.ts','utf8');
const shopTemplate=fs.readFileSync('src/app/app.html','utf8');
assert(shopTs.includes('dailyStatus(day,parse(read(CLOUD_DAILY_KEY))')&&fs.readFileSync('src/app/features/dashboard/dashboard.model.ts','utf8').includes('quizRemaining=(20-questions)*10'),'Dashboard reads shared daily quotas without writing');
assert(shopTs.includes('openKennyVerse(mode:')&&shopTs.includes("new URL(companionById('kenny')!.world.path,document.baseURI)")&&fs.readFileSync('src/app/features/companions/companion-registry.ts','utf8').includes("path:'kennyverse/index.html'"),
 'Daily missions must open the companion-specific Kennyverse');
assert(shopTemplate.includes("*ngSwitchCase=\"'season'\"")&&shopTemplate.includes("*ngSwitchCase=\"'companion-designer'\"")&&!shopTs.includes('setShopTab('),
 'Season and companion designer have independent pages; no obsolete shop tab controller');
assert(shopTemplate.includes('app-companion-hub')&&fs.readFileSync('src/app/features/companions/companion-hub.component.html','utf8').includes('Meine <span>Begleiter.')&&fs.readFileSync('src/app/features/companions/companion-registry.ts','utf8').includes("label:'Kennyverse betreten'"),
 'Companions hub must be discoverable and launch Kennyverse');
assert(fs.readFileSync('src/app/layout/topbar.component.html','utf8').includes('TastyTokens (TT)'),'Wallet must explain the renamed currency');
assert(!(shopTemplate+fs.readFileSync('src/app/layout/topbar.component.html','utf8')).includes(' Tokens'),'Use TT, not old Tokens, in visible wallet UI');
assert(!(shopTemplate+fs.readFileSync('src/app/layout/topbar.component.html','utf8')).includes('TastyTT'),'Do not corrupt full currency name when shortening the label');
assert(!shopTemplate.includes("shopTab==='earn'")&&!shopTemplate.includes('coin-earning-station'),
 'The removed TastyTokens earning page must not remain in the shop');
assert(!shopTemplate.includes('openTokenEarning()'),'No obsolete earn navigation may remain');
assert(js.includes('10 TastyTokens (TT)')&&js.includes('100 zusätzliche TT'),'Chemverse must use TT in practice descriptions');
console.log('Shop reward honesty and TastyTokens wording verified.');

// Profile editor: avatar brush and title dropdown must live beside the name input.
const settingsTs=fs.readFileSync('src/app/app.ts','utf8');
const settingsHtml=fs.readFileSync('src/app/app.html','utf8');
assert(settingsHtml.includes('profile-style-link')&&settingsHtml.includes('(click)="openInventory()"'),'Profile styling opens the central Spind');
assert(!settingsHtml.includes('profile-title-select')&&!settingsHtml.includes('avatar-picker-modal'),'No duplicate cosmetics controls');
assert(settingsHtml.includes('profile-settings-link')&&settingsHtml.includes('profile-name-input'),'Existing account settings remain reachable');
assert(settingsTs.includes('recentProfileAchievements')&&settingsTs.includes('visibleAchievementGroups'),'Shared achievements data for overview and detail');
assert(!fs.readFileSync('src/app/layout/sidebar.component.html','utf8').includes('aria-label="Achievements"'),'No separate achievements sidebar destination');
const routeModel=fs.readFileSync('src/app/layout/page-routes.ts','utf8');
assert(routeModel.includes("achievements:'/profile/achievements'")&&routeModel.includes("view:'profile'")&&routeModel.includes("profileTab"),'Legacy achievement links open profile subview');
const topbarHtml=fs.readFileSync('src/app/layout/topbar.component.html','utf8');
assert(topbarHtml.includes('class="top-profile-link"') && topbarHtml.includes('Mein Profil</span>'),
 'Studyverse must show the avatar and Mein Profil together in the top-right');
assert(!fs.readFileSync('src/app/layout/sidebar.component.html','utf8').includes('class="sidebar-bottom"'),
 'Duplicate profile info should not consume the Studyverse sidebar');
assert(routeModel.includes("profile:'/profile'")&&settingsTs.includes('normalizeLegacyHash(window.location.hash)'),
 'Standalone learning worlds must open the central account page via #profile');
const chemverseHeader=fs.readFileSync('public/nawi/test-01/index.html','utf8');
const dsaiverseHeader=fs.readFileSync('public/dsai/test-01/index.html','utf8');
assert(!chemverseHeader.includes('id="menuBtn"')&&!chemverseHeader.includes("$('#menuBtn')"),
 'Chemverse topbar must not include the unused burger button or dangling click handler');
for(const [name,html] of [['Chemverse',chemverseHeader],['Dsaiverse',dsaiverseHeader]]){
 assert(html.includes('href="../../#profile"') && html.includes('Mein Profil</span>'),
  name+' should show the same account navigation with visible label');
}
assert(settingsHtml.includes('class="profile-advanced-tools"') && settingsHtml.includes('[open]="!cloudConfigured"'),
 'Online accounts should keep old JSON controls collapsed by default');

console.log('Profile title + avatar editing form tests passed.');

// The DSAI Professorin Weber and spider avatar are new; the Chemverse fish keeps the old frog ID.
const shopSource=fs.readFileSync('src/app/shop-items.ts','utf8');
const dsaiWeberLine=shopSource.split('\n').find(x=>x.includes("id:'dsai_title_weber'"));
const dsaiSpiderLine=shopSource.split('\n').find(x=>x.includes("id:'dsai_spider'"));
const fishLine=shopSource.split('\n').find(x=>x.includes("id:'avatar_frog'"));
assert(dsaiWeberLine?.includes("name:'Professorin Weber'")&&dsaiWeberLine.includes("drop:'dsai-test-01'"),'DSAI teacher title in DSAI shop');
assert(dsaiSpiderLine?.includes("icon:'🕷️'")&&dsaiSpiderLine.includes("drop:'dsai-test-01'"),'Spinning spider avatar in DSAI shop');
assert(fishLine?.includes("icon:'🐟'")&&fishLine.includes("name:'Laborfisch'"),'Frog item ID preserved with fish emoji');
assert(js.includes("if(state.loadout.avatar==='🐸')state.loadout.avatar='🐟'"),'Old equipped frogs migrated in local trainer');
assert(js.includes("dsai_title_weber:'🕷️ PROFESSORIN WEBER'"),'Global DSAI title recognized by Chemverse');
assert(shopTs.includes("if(restored.equipped['avatar']==='🐸')"),'Global equipment migrated too');
console.log('DSAIVERSE new teacher title and spider avatar, CHEMVERSE fish migration verified.');

assert(html.includes('src="../../shared/daily-rewards.js"'),'Chemverse must use the common daily reward ledger');
assert(js.includes("STUDYVERSE_DAILY.claimQuiz('chem',questionId)"),'Chemverse daily quizzes must obey shared limit');
assert(js.includes("STUDYVERSE_DAILY.claimBoss()"),'Chemverse boss must obey shared daily limit');
console.log('Shared daily ledger integration in Chemverse verified.');
