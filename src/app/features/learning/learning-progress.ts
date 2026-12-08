import type { TrainerDef } from '../../trainer-registry';
export interface TrainerProgress {lessons:number;tasks:number;boss:number|null;started:boolean;summary:string;}
const object=(value:unknown):Record<string,unknown>=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
const count=(value:unknown)=>Object.values(object(value)).filter(v=>v===true).length;
/** One read-only interpretation of the existing trainer ledgers for Dashboard and Lernwelten. */
export function trainerProgress(trainer:TrainerDef,snapshot:unknown):TrainerProgress{
 const s=object(snapshot);
 const lessons=Math.max(count(s['courseDone']),Object.entries(object(s['learned'])).filter(([id,v])=>id!=='orb'&&v===true).length);
 const tasks=trainer.id==='maths-sa-01'?count(s['bookCompleted'])+count(s['descriptorCompleted']):count(s['solved']);
 const best=s['bestBoss'],boss=typeof best==='number'&&Number.isFinite(best)&&best>0&&best<=100?Math.floor(best):null;
 const started=lessons>0||tasks>0||boss!==null||(typeof s['xp']==='number'&&Number.isFinite(s['xp'])&&s['xp']>0);
 const summary=[lessons?lessons+' Lernlektionen abgeschlossen':'',tasks?tasks+' Aufgaben gelöst':'',boss!==null?'Boss: '+boss+' %':''].filter(Boolean).join(' · ');
 return {lessons,tasks,boss,started,summary:summary||(started?'Lernstand vorhanden':'Noch nicht begonnen')};
}
