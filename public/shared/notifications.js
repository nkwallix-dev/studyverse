/* Presentation-only events. Never use these records as reward entitlements. */
(function(root){
 'use strict';
 const LIMIT=250, MAX_CHARS=80000;
 const targets=new Set(['profile','shop','locker','designer','companions','season','skill','none']);
 const clean=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 function normalize(raw){
   if(!raw||typeof raw!=='object'||!raw.id||!raw.date)return null;
   const id=clean(raw.id,160),date=clean(raw.date,40);
   if(!id||!Number.isFinite(Date.parse(date)))return null;
   const title=clean(raw.title,140);if(!title)return null;
   return {id,date,title,detail:clean(raw.detail,180),group:clean(raw.group,160),importance:raw.importance==='special'?'special':'normal',target:targets.has(raw.target)?raw.target:'none',item:clean(raw.item,100),icon:clean(raw.icon,16),read:raw.read===true};
 }
 function merge(...lists){
   const map=new Map();
   for(const list of lists)for(const value of Array.isArray(list)?list:[]){
     const e=normalize(value);if(!e)continue;
     const prior=map.get(e.id);
     if(!prior)map.set(e.id,e);
     else{const earlier=Date.parse(e.date)<Date.parse(prior.date)?e:prior;map.set(e.id,{...earlier,read:e.read||prior.read});}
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
 const api={merge,add,mark,fit,LIMIT};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.STUDYVERSE_NOTIFICATIONS=api;
})(typeof window==='undefined'?globalThis:window);
