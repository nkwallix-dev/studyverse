'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
const read=p=>fs.readFileSync(p,'utf8');
function load(path){
 const m={exports:{}};
 new Function('module','exports',ts.transpileModule(read(path),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
 return m.exports;
}
const {SHOP_ITEMS:items,SHOP_DROPS:drops}=load('src/app/shop-items.ts');
const {fossilQuizProgress,FOSSIL_QUIZ_IDS,chemProgress,CHEM2_ACHIEVEMENT_IDS}=load('src/app/trainer-registry.ts');
const {advanceFischer,sharedFischerProgress,itemInChemDrop}=load('src/app/fischer-rewards.ts');
const app=read('src/app/app.ts'),html=read('src/app/app.html');
assert(items.length>65);
assert.equal(new Set(items.map(i=>i.id)).size,items.length);
const free=new Set(['net_professor','chem_fossil_title','chem_title_underestimated']);
for(const i of items){
 assert(Number.isInteger(i.cost)&&i.cost>=0,i.id);
 if(i.drop==='global')assert(i.cost>0&&i.level>=1,i.id);
 else if(i.drop==='community'){
  assert.equal(i.group,'theme',i.id);assert.equal(i.cost,500,i.id);assert.equal(i.level,undefined,i.id);assert.equal(i.requirement,undefined,i.id);
 }
 else if(i.drop!=='christmas-2026'&&i.id!=='chem_title_underestimated'){
  assert(i.requirement?.metric&&i.requirement.value>0,i.id);
  assert.equal(i.cost===0,free.has(i.id),i.id);
 }
}
const item=id=>items.find(x=>x.id===id);
const archived=['neon','bubbles','avatar_frog','paper','ionstorm','title_legend'];
for(const id of archived)assert.equal(drops.find(d=>d.id===item(id).drop).status,'upcoming');
assert.equal(item('title_chaos').drop,'nawi-test-01');
assert(itemInChemDrop(item('title_chaos'),'nawi-test-02'));
assert(!itemInChemDrop(item('pizza'),'nawi-test-02'));
assert.equal(sharedFischerProgress([{bestBoss:100},{bestBoss:0}]),100);
assert.equal(sharedFischerProgress([{bestBoss:0},{bestBoss:100}]),100);
assert.equal(sharedFischerProgress([{bestBoss:99},{bestBoss:101}]),99);
assert.equal(sharedFischerProgress([{bestBoss:'100'}]),0);
for(const [id,value,cost] of [['chem_fossil_title',37,0]]){
 const i=item(id);assert.equal(i.drop,'nawi-test-02');assert.equal(i.requirement.metric,'fossilQuiz');assert.equal(i.requirement.value,value);assert.equal(i.cost,cost);
 const solved=Object.fromEntries(FOSSIL_QUIZ_IDS.slice(0,value-1).map(k=>[k,true]));
 solved['q-other']=true;solved[FOSSIL_QUIZ_IDS[value-1]]=false;
 assert.equal(fossilQuizProgress({solved}),value-1);
 solved[FOSSIL_QUIZ_IDS[value-1]]=true;
 assert.equal(fossilQuizProgress({solved}),value);
}
for(const [id,metric,value] of [
 ['chem_refinery_font','chemQuiz',10],['chem_oil_film_fx','chemLab',25],
 ['banner_warning','chemLab',10],['chem_flask','chemLesson',1],['chem_safety','chemWorkshop',10]
]){
 const i=item(id);assert.equal(i.drop,'nawi-test-02');assert.deepEqual(i.requirement,{metric,value});
 const field=metric==='chemLesson'?'courseDone':'solved',ids=CHEM2_ACHIEVEMENT_IDS[metric];
 const save={[field]:Object.fromEntries(ids.slice(0,value-1).map(k=>[k,true]))};
 assert.equal(chemProgress(save,metric),value-1);
 save[field][ids[value-1]]=true;
 assert.equal(chemProgress(save,metric),value);
}
assert.deepEqual(item('hologram').requirement,{metric:'boss',value:80});
const p={inventory:['pizza','title_chaos'],equipped:{theme:'pizza',title:'title_chaos'},tokens:500,activity:[]};
assert.equal(advanceFischer(p,{bestBoss:99}).completed,false);
p.equipped.title='other';
assert.equal(advanceFischer(p,{bestBoss:100}).unlocked,true);
assert.equal(p.tokens,500);
p.equipped.title='title_chaos';p.inventory=p.inventory.filter(x=>x!=='pizza');
assert.equal(advanceFischer(p,{}).completed,false,'Equipment alone is insufficient');
p.inventory.push('pizza');
assert.equal(advanceFischer(p,{}).paid,200);
assert.equal(p.tokens,700);
assert.equal(p.inventory.filter(x=>x==='chem_title_underestimated').length,1);
assert.equal(advanceFischer(p,{bestBoss:100}).paid,0);
assert.equal(p.tokens,700);
assert(app.includes("if(this.owns(item))return true;")&&app.includes("d.status==='upcoming'"));
assert(app.includes('this.drops.some(d=>d.id===i.drop)&&!this.owns(i)'));
assert(app.includes('this.profile.tokens>=item.cost')&&app.includes('this.profile.tokens-=item.cost'));
assert(app.includes('const offer=this.shopUnowned.find(i=>i.id===item.id)'));
assert(app.includes('ownedPlayerCosmetics([...this.items,...LEGACY_OWNED_ITEMS]'));
assert(app.includes('this.checkFischerEasterEgg();')&&html.includes('acknowledgeFischerHint()'));
assert(html.includes('(equipmentRequested)="equipLockerCosmetic($event)"'));
assert(!fs.existsSync('public/maths/hw-02/index.html'));
console.log('PASS: prices, catalogue uniqueness, archive and ownership guards, exact fossil progress, shared prestige gate and idempotent 200 TT secret reward.');
