import definitions from '../../../../public/shared/season-registry.json';
export type SeasonStatus='planned'|'active'|'ended';
export interface SeasonDefinition {
 readonly id:string; readonly season:number; readonly title:string; readonly name:string; readonly companionId:string;
 readonly artwork:string; readonly icon:string; readonly startAt:string; readonly endAt:string;
 readonly start:number; readonly end:number; readonly ruleStrategy:string; readonly rewardDefinition:string;
 readonly mechanics?:{readonly price:number;readonly thresholds:readonly number[];readonly cashbackRate:number};
 readonly rules:readonly string[];
}
export const SEASONS:readonly SeasonDefinition[]=definitions.map(d=>({...d,start:Date.parse(d.startAt),end:Date.parse(d.endAt)}));
export function seasonStatus(season:SeasonDefinition,now:number):SeasonStatus{
 return now<season.start?'planned':now>=season.end?'ended':'active';
}
export function activeSeason(now:number):SeasonDefinition|null{
 return SEASONS.find(s=>seasonStatus(s,now)==='active')??null;
}
export function seasonById(id:string|null):SeasonDefinition|null{return SEASONS.find(s=>s.id===id)??null;}
export function seasonNumber(season:SeasonDefinition):string{return String(season.season).padStart(2,'0');}
export function seasonCountdown(season:SeasonDefinition,now:number):string{
 const status=seasonStatus(season,now);
 if(status==='ended')return 'Season beendet';
 const minutes=Math.ceil(((status==='planned'?season.start:season.end)-now)/60000);
 const days=Math.floor(minutes/1440),hours=Math.floor((minutes%1440)/60);
 const duration=days?`${days} Tage · ${hours} Std.`:`${hours} Std. · ${minutes%60} Min.`;
 return status==='planned'?'Beginnt in '+duration:duration;
}
