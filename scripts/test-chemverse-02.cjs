'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const read=p=>fs.readFileSync(p,'utf8');
const root='public/nawi/test-02',sandbox={window:{}};vm.createContext(sandbox);
for(const p of ['content.js','missions.js','molecule.js','mission-view.js'])vm.runInContext(read(root+'/'+p),sandbox,{filename:p});
vm.runInContext(read('public/shared/exam-question-policy.js'),sandbox);
const {questions,lessons,oral,fossilIds,displayOrder}=sandbox.window.CHEM2_CONTENT;
const {tasks,bossSlots}=sandbox.window.CHEM2_MISSIONS,G=sandbox.window.CHEM2_MOLECULE,L=sandbox.window.CHEM2_LAB;
assert.equal(lessons.length,23);assert.equal(questions.length,93);assert.equal(tasks.length,92);assert(oral.length>=25);
assert.equal(new Set([...questions,...tasks].map(q=>q.id)).size,questions.length+tasks.length);
assert.equal(new Set(displayOrder).size,lessons.length);assert(displayOrder.every(id=>lessons.some(l=>l.id===id)));
for(const q of questions){assert.equal(q.choices.length,4,q.id);assert(q.choices[q.answer]&&q.explanation,q.id);assert(lessons[q.lesson-1],q.id);assert(['core','bonus'].includes(q.scope));}
const mod={exports:{}};
vm.runInNewContext(ts.transpileModule(read('src/app/trainer-registry.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:mod.exports,module:mod});
const {FOSSIL_QUIZ_IDS,fossilQuizProgress}=mod.exports;
const {TRAINERS,achievementValue,CHEM2_ACHIEVEMENT_IDS}=mod.exports;
const chem=TRAINERS.find(t=>t.id==='nawi-test-02');
assert.equal(chem.achievements.length,12);
assert.equal(new Set(chem.achievements.map(a=>a.id)).size,12);
const expected={chemLesson:lessons.map(l=>l.id),chemQuiz:questions.map(q=>q.id),chemWorkshop:tasks.filter(t=>t.lab==='workshop').map(t=>t.id),chemLab:tasks.filter(t=>t.lab!=='workshop').map(t=>t.id)};
for(const [metric,ids] of Object.entries(expected)){
 assert.deepEqual(Array.from(CHEM2_ACHIEVEMENT_IDS[metric]),Array.from(ids));
 for(const badge of chem.achievements.filter(a=>a.metric===metric)){
  assert(badge.target<=ids.length);
  const field=metric==='chemLesson'?'courseDone':'solved';
  const state={[field]:Object.fromEntries(ids.slice(0,badge.target-1).map(id=>[id,true]))};
  state[field]['invented-id']=true; state[field][ids[badge.target-1]]=false;
  assert.equal(achievementValue(badge,state),badge.target-1);
  state[field][ids[badge.target-1]]=true;
  assert.equal(achievementValue(badge,state),badge.target);
 }
}
const complete={courseDone:Object.fromEntries(lessons.map(l=>[l.id,true])),solved:Object.fromEntries([...questions,...tasks].map(t=>[t.id,true])),bestBoss:100};
const grantSource=read('src/app/app.ts').match(/private grantAchievementTokens\(\):number\{([\s\S]*?)\n \}/)[1];
const grantCode=ts.transpileModule('function grant(){'+grantSource+'}',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
const grant=new Function('TRAINERS','achievementValue',grantCode+';return grant;')([chem],achievementValue);
const host={profile:{tokens:0,activity:[]},snapshot:()=>complete,save(){}};
const total=chem.achievements.reduce((n,a)=>n+a.reward,0);
assert.equal(grant.call(host),total);assert.equal(grant.call(host),0);assert.equal(host.profile.tokens,total);
assert(!chem.achievements.some(a=>a.id==='fischer-underestimated'));

assert.deepEqual(Array.from(FOSSIL_QUIZ_IDS),Array.from(fossilIds));assert.equal(fossilIds.length,37);
assert(fossilIds.every(id=>questions.some(q=>q.id===id&&q.category==='erdoelaufbereitung')));
const solved=Object.fromEntries(fossilIds.map(id=>[id,true]));
assert.equal(fossilQuizProgress({solved}),37);
assert.equal(fossilQuizProgress({solved:{...solved,[fossilIds[0]]:false,'q-other-powerpoint-01':true}}),36);
assert.equal(fossilQuizProgress({solved:{'q-other-powerpoint-01':true}}),0);
const all=new Map([...questions,...tasks].map(t=>[t.id,t]));
assert.equal(bossSlots.length,16);assert.equal(new Set(bossSlots.flat()).size,bossSlots.flat().length);
for(const slot of bossSlots){assert(slot.every(id=>all.has(id)&&all.get(id).scope==='core'));assert(slot.some(id=>tasks.some(t=>t.id===id)||sandbox.window.STUDYVERSE_IS_EXAM_QUESTION(all.get(id))),String(slot));}
assert(bossSlots.some(slot=>slot.every(id=>all.get(id).image?.includes('roz-original')||all.get(id).type==='chartpoints')));
assert(bossSlots.some(slot=>slot.every(id=>all.get(id).type==='molecule')));
assert(bossSlots.some(slot=>slot.every(id=>all.get(id).type==='tower')));
assert(bossSlots.some(slot=>slot.every(id=>all.get(id).type==='detect')));
for(const m of tasks){
 const s=L.session(m);assert(!L.evaluate(s),m.id+' accepts default');
 switch(m.type){
  case 'pick':case 'reaction':case 'chartpoints':s.selected=Array.from(m.correct);break;
  case 'sort':case 'boil':s.order=m.items.map((_,i)=>i);if(m.reasons)m.reasons.forEach((v,i)=>s.reason[i]=v);break;
  case 'match':case 'experiment':m.pairs.forEach((v,i)=>s.answers[i]=v[1]);break;
  case 'tower':m.answers.forEach((v,i)=>s.answers[i]=v);break;
  case 'numbers':m.fields.forEach((v,i)=>s.numbers[i]=String(v.value));break;
  case 'name':s.text=m.name;s.klass=m.klass;break;
  case 'detect':s.count=m.count;m.regions.forEach((v,i)=>s.answers[i]=v.answer);break;
  case 'molecule':s.g=G.parse(m.smiles);assert.equal(G.formula(s.g),m.formula,m.id);assert(G.valid(s.g),m.id);break;
  default:throw Error('Missing test for '+m.type);
 }
 assert(L.ready(s)&&L.evaluate(s),m.id+' rejects correct solution');
 assert(L.render(s,{boss:true}).length>100,m.id+' render');
 if(m.image){const img=m.image.startsWith('../')?m.image.slice(3):'assets/'+m.image;assert(fs.existsSync(path.join(root,img)),img);}
}
assert(G.equivalent(G.parse('C1=CC=CC=C1'),G.parse('C1C=CC=CC=1')));
assert(G.equivalent(G.parse('C1(C=O)=CC(OC)=C(O)C=C1'),G.parse('C1(C=O)C=C(OC)C(O)=CC=1')));
assert(!G.equivalent(G.parse('CC(=O)OC'),G.parse('CCC(=O)O')));
assert(!G.equivalent(G.parse('CCCO'),G.parse('CC(O)C')));
assert(!G.equivalent(G.parse('CCCCCC'),G.parse('CC(C)CCC')));
new Function(read(root+'/trainer.js'));
assert(read('public/shared/cloud-progress.js').includes("'nawi-test-02':'chemverse_test02_v1'"));
assert(read('public/shared/daily-rewards.js').includes("['chem2','chemverse_test02_v1']"));
assert(read('src/app/shop-items.ts').includes("item.id==='chem_fossil_title'"));
assert(/\{id:'chem_fossil_title',kind:'title',[^\n]*name:'Fossiler Chemiker'/.test(read('src/app/shop-items.ts')),'Central catalog retains fossil title and saved ID');
console.log('PASS Chemverse 2: 23 lessons, 93 quiz questions, 92 practice missions, 16 boss slots, graph equivalence, legacy fossil title and shared daily economy.');
