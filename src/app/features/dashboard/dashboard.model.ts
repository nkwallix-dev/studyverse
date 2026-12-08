import type { TrainerDef } from '../../trainer-registry';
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
const count=(value:unknown)=>Object.values(object(value)).filter(v=>v===true).length;
export function resumeEntries(trainers:readonly TrainerDef[],snapshot:(t:TrainerDef)=>unknown,activity:readonly LearningActivity[]):ResumeEntry[]{
 return trainers.map((trainer,index)=>{
  const s=object(snapshot(trainer));
  // These are actual save ledgers, not achievement percentages or inferred timestamps.
  const lessonIds=new Set([...Object.entries(object(s['courseDone'])),...Object.entries(object(s['learned']))].filter(([id,v])=>id!=='orb'&&v===true).map(([id])=>id));
  // courseDone and learned can describe the same curriculum. Do not double count.
  const lessons=Math.max(count(s['courseDone']),[...Object.entries(object(s['learned']))].filter(([id,v])=>id!=='orb'&&v===true).length);
  const tasks=trainer.id==='maths-sa-01'?count(s['bookCompleted'])+count(s['descriptorCompleted']):count(s['solved']);
  const best=s['bestBoss'],boss=typeof best==='number'&&Number.isFinite(best)&&best>0&&best<=100?Math.floor(best):null;
  const date=Math.max(0,...activity.filter(a=>a.label===trainer.title+' · Lernrunde').map(a=>Date.parse(a.date)||0));
  const summary=[lessons?lessons+' Lernlektionen abgeschlossen':'',tasks?tasks+' Aufgaben gelöst':'',boss!==null?'Boss: '+boss+' %':''].filter(Boolean).join(' · ');
  return {trainer,lessons,tasks,boss,summary,index,date,started:lessonIds.size>0||tasks>0||boss!==null||date>0||(typeof s['xp']==='number'&&s['xp']>0)};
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
 const allowed=new Set(['/learning','/shop','/locker','/companions','/season','/profile']);
 return entries.filter(n=>/^\d{4}-\d{2}-\d{2}$/.test(n.published)&&n.published<=today&&(!n.expires||today<n.expires)&&allowed.has(n.route)).sort((a,b)=>b.published.localeCompare(a.published)||a.id.localeCompare(b.id)).slice(0,2);
}
export interface DashboardViewModel {state:DashboardState;nickname:string;resume:ResumeEntry[];missions:DashboardMission[];event:DashboardEvent|null;news:DashboardNews[];}
export function dashboardModel(input:DashboardViewModel):DashboardViewModel{
 return input.state==='ready'?input:{...input,nickname:'',resume:[],missions:[],event:null};
}
