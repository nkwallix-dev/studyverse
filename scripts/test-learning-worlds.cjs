'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
function load(path){const m={exports:{}};new Function('module','exports',ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);return m.exports;}
const {TRAINERS}=load('src/app/trainer-registry.ts'),{SUBJECTS,WORLD_NAMES,worldName,packagesForWorld,learningPackageMetadata,packageKindLabel,learningChapter,learningAssessment,chapterRoute,assessmentRoute,hasLearningWorld,orderLearningWorlds,filterLearningWorlds}=load('src/app/features/learning/learning-registry.ts');
const {trainerProgress,courseProgress,collectCourseProgress}=load('src/app/features/learning/learning-progress.ts');
assert.equal(new Set(SUBJECTS.map(s=>s.id)).size,SUBJECTS.length);
 const expectedWorldNames={nawi:'ChemVerse',dsai:'DsaiVerse',pos:'SharpVerse',mat:'MathsVerse',wmc:'WebVerse',nscs:'NetVerse',bwm:'BWMVerse'};
 assert.deepEqual(WORLD_NAMES,expectedWorldNames);
 for(const [id,name] of Object.entries(expectedWorldNames)){
  assert.equal(worldName(SUBJECTS.find(s=>s.id===id)),name);
  assert(packagesForWorld(TRAINERS,id).every(t=>t.title.startsWith(name+' ')),name+' trainer titles must use the same casing');
 }
 assert.equal(worldName(SUBJECTS.find(s=>s.id==='ggp')),'Geschichte');

assert.equal(new Set(TRAINERS.map(t=>t.id)).size,TRAINERS.length);
assert.equal(new Set(TRAINERS.map(t=>t.saveKey)).size,TRAINERS.length);
for(const trainer of TRAINERS){
 assert(SUBJECTS.some(s=>s.id===trainer.subjectId));assert(fs.existsSync('public/'+trainer.path));
 assert(packagesForWorld(TRAINERS,trainer.subjectId).includes(trainer));
 assert(learningPackageMetadata(trainer).topic);assert(packageKindLabel(learningPackageMetadata(trainer).kind));
 const chapter=learningChapter(trainer),assessment=learningAssessment(trainer);
 assert.equal(chapter.trainerId,trainer.id);assert.equal(assessment.trainerId,trainer.id);assert.deepEqual(assessment.chapterIds,[chapter.id]);
 assert(chapter.modes.includes('Bosskampf')&&chapter.modes.includes('Quellen'));
 assert.equal(chapterRoute(trainer),'/learning/'+trainer.subjectId+'/'+trainer.id);
 assert.equal(assessmentRoute(trainer),'/learning/'+trainer.subjectId+'/assessment/'+trainer.id);
}
assert.equal(packagesForWorld(TRAINERS,'nawi').length,2);
assert.equal(packagesForWorld(TRAINERS,'dbi').length,0);
const net=TRAINERS.find(t=>t.id==='nscs-smue-02');
assert.equal(net.examDate,'2026-12-09');assert.equal(packageKindLabel(learningPackageMetadata(net).kind),'SMÜ');
assert.equal(net.saveKey,'netverse_smue02_v1');assert(learningChapter(net).modes.includes('Baukasten'));
const maths=TRAINERS.find(t=>t.id==='maths-sa-01');
assert.equal(learningPackageMetadata(maths).kind,'schoolwork');
assert(packagesForWorld(TRAINERS,'mat').includes(maths),'Past exams must remain available');
const save=Object.freeze({courseDone:Object.freeze({a:true,b:false}),learned:Object.freeze({orb:true,a:true}),bookCompleted:Object.freeze({a:true}),descriptorCompleted:Object.freeze({a:true}),bestBoss:86});
assert.deepEqual(trainerProgress(maths,save),{lessons:1,tasks:2,boss:86,started:true,summary:'1 Lernlektionen abgeschlossen · 2 Aufgaben gelöst · Boss: 86 %'});
assert.deepEqual(courseProgress(maths,save),collectCourseProgress([maths],()=>save)[0]);
assert.deepEqual(courseProgress(maths,save),{id:maths.id,done:1,total:11,percent:9});
assert.equal(courseProgress(maths,{courseDone:Object.fromEntries(Array.from({length:20},(_,i)=>[i,true]))}).percent,100);
assert.equal(trainerProgress(maths,null).started,false);assert.equal(trainerProgress(maths,{bestBoss:Infinity}).boss,null);
assert.equal(trainerProgress(maths,{xp:1}).summary,'Lernstand vorhanden');
const synthetic={...maths,id:'maths-sa-02',path:'future/index.html',saveKey:'future'};
assert.equal(packagesForWorld([...TRAINERS,synthetic],'mat').length,2);
assert.equal(learningPackageMetadata(synthetic).kind,'schoolwork');
console.log('PASS: permanent worlds, stable trainer IDs/save keys, package grouping, past exams remain available and read-only progress.');

for(const trainer of TRAINERS){const source=fs.readFileSync('public/'+trainer.path,'utf8')+(trainer.subjectId==='pos'?fs.readFileSync('public/pos/pa-01/app.js','utf8'):'');assert(source.includes('href="../../#/learning/'+trainer.subjectId+'"'),'Return route missing '+trainer.id);assert(source.includes('href="../../#profile"'),'Separate profile link missing '+trainer.id);}

// Actual ordering/filter semantics, including a future registered subject.
const ordered=orderLearningWorlds(SUBJECTS,TRAINERS);
assert.deepEqual(ordered.slice(0,5).map(s=>s.id),['nawi','dsai','pos','mat','wmc']);
assert.equal(ordered[5].id,'nscs');
assert.equal(ordered[6].id,'bwm');
assert(ordered.slice(7).every(s=>!hasLearningWorld(TRAINERS,s.id)));
assert.deepEqual(filterLearningWorlds(ordered,'Alle',' sharpverse ').map(s=>s.id),['pos']);
assert.deepEqual(filterLearningWorlds(ordered,'Naturwissenschaften','chemverse').map(s=>s.id),['nawi']);
assert.equal(filterLearningWorlds(ordered,'Wirtschaft','chemverse').length,0);
const future={...synthetic,subjectId:'dbi'};
assert(orderLearningWorlds(SUBJECTS,[...TRAINERS,future]).slice(0,8).some(s=>s.id==='dbi'));
assert(!hasLearningWorld([{...future,path:''}],'dbi'));
assert.deepEqual(SUBJECTS.map(s=>s.id),['wmc','bwm','ggp','pos','mat','dbi','nscs','dsai','nawi','syp']);
const {cosmeticGroupLabel,cosmeticNameSuffix,cosmeticDisplayName}=load('src/app/features/shop/cosmetic-labels.ts');
assert.equal(cosmeticGroupLabel('fx'),'Effekte');
assert.equal(cosmeticDisplayName({id:'example',name:'Pink Paradise',group:'banner'}),'Pink Paradise Banner');
assert.equal(cosmeticNameSuffix({id:'example',name:'Pixel-Schrift',group:'font'}),'');
assert.equal(cosmeticNameSuffix({id:'kenny_avatar_pink',name:'Kenny Pink',group:'avatar'}),'');
assert.equal(cosmeticNameSuffix({id:'example',name:'Gold Rahmen',group:'frame'}),'');
console.log('PASS: shared learning availability/order/search and presentation-only cosmetic labels.');

require('./test-netverse.cjs');

require('./test-bwmverse.cjs');
