/* Presentation-only events. Never use these records as reward entitlements. */
(function(root){
 'use strict';
 const LIMIT=250, MAX_CHARS=80000;
 const targets=new Set(['profile','shop','locker','designer','companions','season','skill','none']);
 const clean=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 function normalize(raw){
   if(!raw||typeof raw!=='object'||!raw.id||!raw.date)return null;
   const id=clean(raw.id,160),date=clean(raw.date,40);
   if(!id||!Number.isFinite(Date.parse(date))||/^feed:kenny-[^:]+:\d+:tt$/.test(id))return null;
   const title=clean(raw.title,140);if(!title)return null;
   return {id,date,title,detail:clean(raw.detail,180),group:clean(raw.group,160),importance:raw.importance==='special'?'special':'normal',target:targets.has(raw.target)?raw.target:'none',item:clean(raw.item,100),icon:clean(raw.icon,16),read:raw.read===true};
 }
 function merge(...lists){
   const map=new Map();
   for(const list of lists)for(const value of Array.isArray(list)?list:[]){
     const e=normalize(value);if(!e)continue;
     const prior=map.get(e.id);
     if(!prior)map.set(e.id,e);
     else{const earlier=unknownDate(e)!==unknownDate(prior)?(unknownDate(e)?prior:e):Date.parse(e.date)<Date.parse(prior.date)?e:prior;map.set(e.id,{...earlier,read:e.read||prior.read});}
   }
   const ordered=[...map.values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.id.localeCompare(b.id)).slice(0,LIMIT);
   while(ordered.length&&JSON.stringify(ordered).length>MAX_CHARS)ordered.pop();
   return ordered;
 }
 function add(list,event){return merge(list,[{...event,date:event.date||new Date().toISOString(),read:false}]);}
 function mark(list,id){return merge(list).map(e=>id===null||e.id===id?{...e,read:true}:e);}
 function fit(snapshot,max=700000){
   const events=merge(snapshot.profile.notifications);
   snapshot.profile.notifications=events;
   while(events.length&&JSON.stringify(snapshot).length>max)events.pop();
   return snapshot;
 }
 // Backfilled entries describe proven save state, never pay rewards or invent dates.
 function backfill(list,candidates){
   const existing=merge(list),ids=new Set(existing.map(e=>e.id));
   const owned=new Set(existing.filter(e=>e.item&&(e.target==='locker'||e.target==='designer')).map(e=>e.item));
   const date=new Date().toISOString(),historical=[];
   for(const e of candidates){
     if(ids.has(e.id)||(e.id.startsWith('item:')&&owned.has(e.item)))continue;
     ids.add(e.id);
     historical.push({...e,date,detail:'Nachgetragen · '+(e.detail||''),group:'history:backfill-v1',read:false});
   }
   return merge(existing,historical);
 }
 // A migrated date is only a bookkeeping date until backed by historical evidence.
 const unknownDate=e=>e.group==='history:backfill-v1';
 const detail=e=>e.detail.replace(/^Nachgetragen · /,'');
 function restoreDates(list,activity){
   const entries=merge(list),log=Array.isArray(activity)?activity:[];
   return entries.map(e=>{
     if(!unknownDate(e))return e;
     const name=detail(e);
     const matches=log.filter(a=>a&&typeof a.label==='string'&&typeof a.date==='string'&&Number.isFinite(Date.parse(a.date))&&Date.parse(a.date)<=Date.parse(e.date)&&(
       e.id.startsWith('achievement:')&&a.label.startsWith('🏆 '+name+' · ')||
       e.id.startsWith('level:')&&a.label==='Level '+e.id.slice(6)+' erreicht · TT-Bonus'||
       e.id.startsWith('item:')&&a.label==='Gekauft: '+name
     ));
     // Only a unique matching record is defensible; an ambiguous date stays unknown.
     return matches.length===1?{...e,date:matches[0].date,group:'history:backfill-v1-dated'}:e;
   });
 }
 function formatDate(e,now=Date.now()){
   if(unknownDate(e))return 'Vor dem Update';
   const date=new Date(e.date),days=Math.max(0,Math.floor((now-date.getTime())/86400000));
   if(!Number.isFinite(days))return '';
   if(days<3)return date.toLocaleString('de-AT',{dateStyle:'short',timeStyle:'short'});
   if(days<30)return 'vor '+days+' Tagen';
   const today=new Date(now);
   let months=(today.getFullYear()-date.getFullYear())*12+today.getMonth()-date.getMonth();
   if(today.getDate()<date.getDate())months--;
   months=Math.max(1,months);
   const years=Math.floor(months/12),rest=months%12;
   const monthText=n=>n+' '+(n===1?'Monat':'Monaten');
   if(!years)return 'vor '+monthText(months);
   return 'vor '+years+' '+(years===1?'Jahr':'Jahren')+(rest?' und '+monthText(rest):'');
 }
 function publishedPatches(catalog,today){
   return (Array.isArray(catalog)?catalog:[]).filter(p=>p&&typeof p.id==='string'&&typeof p.published==='string'&&p.published<=today&&Array.isArray(p.changes)).sort((a,b)=>b.published.localeCompare(a.published)||b.id.localeCompare(a.id));
 }
 function patchEvents(catalog,saved,today){
   const read=new Map((Array.isArray(saved)?saved:[]).filter(e=>e.id.startsWith('patch:')).map(e=>[e.id,e.read]));
   return publishedPatches(catalog,today).map(p=>({id:'patch:'+p.id,date:p.published+'T12:00:00Z',title:p.title,detail:p.body,group:'patch',importance:'normal',target:'none',item:'',icon:'✦',read:read.get('patch:'+p.id)===true}));
 }
 const api={merge,add,mark,fit,backfill,restoreDates,formatDate,detail,publishedPatches,patchEvents,LIMIT};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.STUDYVERSE_NOTIFICATIONS=api;
})(typeof window==='undefined'?globalThis:window);

/* The inbox is rendered exclusively by Angular Studyverse. Standalone worlds
 * load this shared model for event persistence, but never mount a second inbox. */
