import type { TrainerDef } from '../../trainer-registry';
export interface TrainerProgress {lessons:number;tasks:number;boss:number|null;started:boolean;summary:string;}
const object=(value:unknown):Record<string,unknown>=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
const count=(value:unknown)=>Object.values(object(value)).filter(v=>v===true).length;
/** One read-only interpretation of the existing trainer ledgers for Dashboard and Lernwelten. */
export function trainerProgress(trainer:TrainerDef,snapshot:unknown):TrainerProgress{
 const s=object(snapshot);
 const lessons=Math.max(count(s['courseDone']),Object.entries(object(s['learned'])).filter(([id,v])=>id!=='orb'&&v===true).length);
 const tasks=trainer.id==='wmc-pa-01'?Object.entries(object(s['solved'])).filter(([id,v])=>/^q[fp]\d{2}$/.test(id)&&v===true).length:trainer.id==='maths-sa-01'?count(s['bookCompleted'])+count(s['descriptorCompleted']):count(s['solved']);
 const best=s['bestBoss'],boss=typeof best==='number'&&Number.isFinite(best)&&best>0&&best<=100?Math.floor(best):null;
 const started=lessons>0||tasks>0||boss!==null||(typeof s['xp']==='number'&&Number.isFinite(s['xp'])&&s['xp']>0);
 const summary=[lessons?lessons+' Lernlektionen abgeschlossen':'',tasks?tasks+(trainer.id==='wmc-pa-01'?' Quizfragen richtig':' Aufgaben gelöst'):'',boss!==null?'Boss: '+boss+' %':''].filter(Boolean).join(' · ');
 return {lessons,tasks,boss,started,summary:summary||(started?'Lernstand vorhanden':'Noch nicht begonnen')};
}

/** Player cards use the central trainer catalog and publish only lesson aggregates. */
export interface CourseSummary {id:string;done:number;total:number;percent:number;}
export interface ShowcaseCourse extends CourseSummary {published:boolean;}
function courseSummary(trainer:TrainerDef,done:number):CourseSummary {
 const total=trainer.lessonTotal;
 done=Math.max(0,Math.min(total,Math.floor(done)));
 return {id:trainer.id,done,total,percent:done===total?100:Math.min(99,Math.round(100*done/total))};
}
export function courseProgress(trainer:TrainerDef,snapshot:unknown):CourseSummary{
 return courseSummary(trainer,count(object(snapshot)['courseDone']));
}
export function collectCourseProgress(trainers:readonly TrainerDef[],snapshot:(t:TrainerDef)=>unknown):CourseSummary[]{
 return trainers.filter(t=>!!t.path&&Number.isInteger(t.lessonTotal)&&t.lessonTotal>0)
  .map(t=>courseProgress(t,snapshot(t)));
}
export function showcaseCourses(trainers:readonly TrainerDef[],published:readonly CourseSummary[],completedOnly:boolean):ShowcaseCourse[]{
 const byId=new Map(published.map(c=>[c.id,c]));
 return trainers.filter(t=>!!t.path&&Number.isInteger(t.lessonTotal)&&t.lessonTotal>0)
  .map(t=>({...courseSummary(t,byId.get(t.id)?.done??0),published:byId.has(t.id)}))
  .filter(c=>!completedOnly||(c.published&&c.done===c.total))
  .sort((a,b)=>b.percent-a.percent||Number(b.published)-Number(a.published));
}
