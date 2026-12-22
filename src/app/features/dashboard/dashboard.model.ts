import type { TrainerDef } from '../../trainer-registry';
import { trainerProgress } from '../learning/learning-progress';
import type { CompanionCard } from '../companions/companion-registry';
import type { SeasonDefinition } from '../seasons/season-registry';
import { seasonCountdown, seasonNumber, seasonStatus } from '../seasons/season-registry';
export interface LearningActivity {label:string;date:string;}
export interface ResumeEntry {trainer:TrainerDef;lessons:number;tasks:number;boss:number|null;summary:string;}
export interface DailyStatus {questions:number;boss:boolean;quizRemaining:number;bossRemaining:number;remaining:number;}
export interface DashboardMission extends DailyStatus {id:string;title:string;}
export interface DashboardEvent {id:string;title:string;number:string;artwork:string;countdown:string;progress:string|null;}
export interface DashboardNews {id:string;published:string;expires?:string;title:string;body:string;route:string;}
export type DashboardState='loading'|'ready'|'error'|'signed-out';
const object=(value:unknown):Record<string,unknown>=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
export function resumeEntries(trainers:readonly TrainerDef[],snapshot:(t:TrainerDef)=>unknown,activity:readonly LearningActivity[]):ResumeEntry[]{
 return trainers.map((trainer,index)=>{
  const progress=trainerProgress(trainer,snapshot(trainer));
  const {lessons,tasks,boss}=progress;
  const date=Math.max(0,...activity.filter(a=>a.label===trainer.title+' · Lernrunde').map(a=>Date.parse(a.date)||0));
  return {trainer,lessons,tasks,boss,summary:progress.started?progress.summary:'',index,date,started:progress.started||date>0};
 }).filter(e=>e.started).sort((a,b)=>b.date-a.date||a.index-b.index).slice(0,3).map(({trainer,lessons,tasks,boss,summary})=>({trainer,lessons,tasks,boss,summary:summary||'Lernstand vorhanden'}));
}
/** No storage writes: mirrors the shared reward ledger's real legacy prefixes and cap. */
export function dailyStatus(date:string,global:unknown,legacy:readonly {prefix:string;save:unknown}[]):DailyStatus{
 const s=object(global),ids=new Set<string>();
 const valid=s['date']===date&&Array.isArray(s['quizIds']);
 if(valid)for(const id of s['quizIds'] as unknown[])if(typeof id==='string'&&ids.size<20)ids.add(id);
 let boss=valid&&s['bossPaid']===true;
 for(const {prefix,save} of legacy){
  const d=object(object(save)['dailyCoin']);if(d['date']!==date)continue;
  if(Array.isArray(d['quizIds']))for(const id of d['quizIds'])if(typeof id==='string'&&ids.size<20)ids.add(id.includes(':')?id:prefix+':'+id);
  boss=boss||d['bossPaid']===true;
 }
 const questions=ids.size,quizRemaining=(20-questions)*10,bossRemaining=boss?0:100;
 return {questions,boss,quizRemaining,bossRemaining,remaining:quizRemaining+bossRemaining};
}
export function localDay(now:Date):string{return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');}
export function dashboardMissions(cards:readonly CompanionCard[],status:DailyStatus):DashboardMission[]{
 return cards.filter(c=>c.available&&c.definition.dailyMissions).map(c=>({id:c.definition.id,title:c.definition.dailyMissions!.title,...status}));
}
export function dashboardEvent(season:SeasonDefinition|null,cards:readonly CompanionCard[],now:number):DashboardEvent|null{
 if(!season||seasonStatus(season,now)!=='active')return null;
 const card=cards.find(c=>c.definition.id===season.companionId&&c.definition.seasonIds.includes(season.id));
 return {id:season.id,title:season.title,number:seasonNumber(season),artwork:season.artwork,countdown:seasonCountdown(season,now),progress:card?'Level '+card.level+' / '+card.maxLevel:null};
}
export function currentNews(entries:readonly DashboardNews[],today:string):DashboardNews[]{
 const allowed=new Set(['/learning','/learning/nawi','/shop','/locker','/companions','/season','/profile']);
 return entries.filter(n=>/^\d{4}-\d{2}-\d{2}$/.test(n.published)&&n.published<=today&&(!n.expires||today<n.expires)&&allowed.has(n.route.split('?')[0])).sort((a,b)=>b.published.localeCompare(a.published)||b.id.localeCompare(a.id)).slice(0,1);
}
export interface DashboardViewModel {state:DashboardState;nickname:string;resume:ResumeEntry[];missions:DashboardMission[];event:DashboardEvent|null;news:DashboardNews[];}
export function dashboardModel(input:DashboardViewModel):DashboardViewModel{
 return input.state==='ready'?input:{...input,nickname:'',resume:[],missions:[],event:null};
}
