import { ASSESSMENT_CATALOG } from './assessment-catalog.mjs';

const object=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const taskTotal=def=>def.practice.reduce((sum,p)=>sum+p.ids.length,0);
const own=(o,key)=>Object.hasOwn(o,key)?o[key]:undefined;

// Treat learning academy, practice and boss as equally important components.
// Never round an incomplete preparation up to 100%.
export function assessmentPercent(done,total,tasksDone,tasksTotal,boss){
 const parts=[done/total,tasksDone/tasksTotal];
 if(boss!==null)parts.push(boss/100);
 return parts.every(p=>p===1)?100:Math.min(99,Math.round(100*parts.reduce((sum,p)=>sum+p,0)/parts.length));
}
function completedTasks(def,snapshot){
 return def.practice.reduce((sum,set)=>{
  const raw=snapshot[set.field],values=object(raw),array=set.kind==='array'&&Array.isArray(raw)?new Set(raw):null;
  return sum+set.ids.filter(id=>{
   if(set.kind==='array')return !!array?.has(id);
   const v=own(values,id);
   // ChemVerse 1 historically stores solved markers as 1, and earned as date strings.
   if(set.kind==='legacy-solved')return v===true||v===1;
   if(set.kind==='earned')return v===true||typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
   return v===true;
  }).length;
 },0);
}
export function assessmentProgress(id,snapshot){
 const def=Object.hasOwn(ASSESSMENT_CATALOG,id)?ASSESSMENT_CATALOG[id]:null;if(!def)return null;
 const s=object(snapshot),lessons=object(s.courseDone);
 const total=def.lessons.length,done=def.lessons.filter(id=>own(lessons,id)===true).length;
 const tasksTotal=taskTotal(def),tasksDone=completedTasks(def,s);
 const boss=def.boss?(integer(s.bestBoss,100)?s.bestBoss:0):null;
 const assessment={version:1,tasksDone,tasksTotal,boss};
 return {id,done,total,percent:assessmentPercent(done,total,tasksDone,tasksTotal,boss),assessment};
}
export function collectAssessmentProgress(trainers,snapshot){
 return trainers.filter(t=>t.path).map(t=>assessmentProgress(t.id,snapshot(t))).filter(Boolean);
}
// Invalid or obsolete public data must be shown as unknown, never as a perfect score.
// Counts must refer to the current catalog; legacy lesson-only cards will refresh.
export function validateAssessment(id,done,total,raw){
 const def=Object.hasOwn(ASSESSMENT_CATALOG,id)?ASSESSMENT_CATALOG[id]:null;if(!def||total!==def.lessons.length||!integer(done,total))return undefined;
 const a=object(raw),tasksTotal=taskTotal(def);
 if(a.version!==1||a.tasksTotal!==tasksTotal||!integer(a.tasksDone,tasksTotal))return undefined;
 if(def.boss?!integer(a.boss,100):a.boss!==null)return undefined;
 return {version:1,tasksDone:a.tasksDone,tasksTotal,boss:a.boss};
}
export function showcaseAssessments(trainers,published,completedOnly){
 const byId=new Map(published.map(c=>[c.id,c]));
 return trainers.filter(t=>t.path&&Object.hasOwn(ASSESSMENT_CATALOG,t.id)).map(t=>{
  const def=ASSESSMENT_CATALOG[t.id],c=byId.get(t.id),a=c&&validateAssessment(t.id,c.done,c.total,c.assessment);
  const done=a?c.done:0,total=def.lessons.length,tasksDone=a?a.tasksDone:0,tasksTotal=taskTotal(def);
  const boss=a?a.boss:def.boss?0:null;
  return {id:t.id,done,total,tasksDone,tasksTotal,boss,published:!!a,percent:a?assessmentPercent(done,total,tasksDone,tasksTotal,boss):0};
 }).filter(c=>!completedOnly||c.published&&c.percent===100)
 .sort((a,b)=>b.percent-a.percent||Number(b.published)-Number(a.published));
}
export function currentAssessmentCatalog(courses){
 if(!Array.isArray(courses)||courses.length!==Object.keys(ASSESSMENT_CATALOG).length)return false;
 return Object.keys(ASSESSMENT_CATALOG).every(id=>{
  const c=courses.find(c=>c?.id===id);
  return c&&validateAssessment(id,c.done,c.total,c.assessment)!==undefined;
 });
}
export function assessmentsFromSnapshot(snapshot){
 const data=object(snapshot),profile=object(data.profile),trainers=object(data.trainers),saved=object(profile.trainerSaves);
 return Object.keys(ASSESSMENT_CATALOG).map(id=>assessmentProgress(id,trainers[id]??saved[id]??(id==='nawi-test-01'?profile.chemverseSave:undefined)));
}
