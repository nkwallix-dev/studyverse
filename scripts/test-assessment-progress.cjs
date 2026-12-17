'use strict';
const assert=require('node:assert/strict');
const {ASSESSMENT_CATALOG}=require('../src/app/features/learning/assessment-catalog.mjs');
const {assessmentProgress,showcaseAssessments,collectAssessmentProgress,currentAssessmentCatalog,assessmentPercent}=require('../src/app/features/learning/assessment-progress.mjs');
const trainers=Object.keys(ASSESSMENT_CATALOG).map(id=>({id,path:id}));
const marks=ids=>Object.fromEntries(ids.map(id=>[id,true]));
const complete=id=>{
 const def=ASSESSMENT_CATALOG[id],s={courseDone:marks(def.lessons),bestBoss:100};
 for(const set of def.practice)s[set.field]=set.kind==='array'?set.ids:marks(set.ids);
 return s;
};
for(const t of trainers){
 const def=ASSESSMENT_CATALOG[t.id],s=complete(t.id),full=assessmentProgress(t.id,s);
 assert.equal(assessmentProgress(t.id,{}).percent,0,t.id);
 assert.equal(full.percent,100,t.id);
 assert.equal(assessmentProgress(t.id,{courseDone:s.courseDone}).percent,def.boss?33:50,t.id+' lessons alone');
 assert(assessmentProgress(t.id,{...s,courseDone:{...s.courseDone,[def.lessons[0]]:false,fake:true}}).percent<100,t.id+' invalid key');
 for(const set of def.practice){
  const first=set.ids[0];
  const partial={...s,[set.field]:set.kind==='array'?set.ids.slice(1):{...s[set.field],[first]:false}};
  assert(assessmentProgress(t.id,partial).percent<100,t.id+' missing required task');
 }
 if(def.boss){assert(assessmentProgress(t.id,{...s,bestBoss:99}).percent<100);assert(assessmentProgress(t.id,{...s,bestBoss:101}).percent<100);}
 assert.equal(showcaseAssessments([t],[full],true)[0].percent,100);
}
assert.equal(ASSESSMENT_CATALOG['bwm-test-02'].practice[0].ids.length,26);
assert.equal(ASSESSMENT_CATALOG['pos-pa-01'].practice.reduce((n,p)=>n+p.ids.length,0),52);
const legacy=[{id:'pos-pa-01',done:20,total:20,percent:100},{id:'bwm-test-02',done:10,total:10,percent:100}];
assert.equal(showcaseAssessments(trainers,legacy,true).length,0);
assert(showcaseAssessments(trainers,legacy,false).every(c=>!c.published&&c.percent===0));
const valid=collectAssessmentProgress(trainers,t=>complete(t.id));
assert(currentAssessmentCatalog(valid));
assert(!currentAssessmentCatalog(legacy));
const stale={...valid[0],assessment:{...valid[0].assessment,tasksTotal:1,tasksDone:1}};
assert.equal(showcaseAssessments(trainers,[stale],true).length,0);
assert.equal(assessmentPercent(10,10,199,200,100),99);
assert.equal(assessmentProgress('bwm-test-02',{courseDone:Object.fromEntries(Array.from({length:50},(_,i)=>['wrong'+i,true]))}).percent,0);
assert.equal(assessmentProgress('nawi-test-01',{solved:{q1:1},earned:{flash_f0:'2026-01-01'}}).assessment.tasksDone,2);
assert(JSON.stringify(valid).length<2500,'Must fit the 3000-character public showcase limit');
console.log('PASS: all eight assessment catalogs, partial and perfect progress, stale cards, invalid data and legacy ChemVerse markers');
