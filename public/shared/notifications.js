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

/* Standalone trainer presentation. Angular uses the same model through its component. */
(function(){
 if(typeof window==='undefined'||typeof document==='undefined')return;
 const model=window.STUDYVERSE_NOTIFICATIONS;
 if(!model||!document.currentScript)return;
 const home=new URL('../',document.currentScript.src);
 const KEY='studyverse_profile_v1',SESSION='studyverse_cloud_session_v1';
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 const owner=()=>read(SESSION)?.uid||null;
 const list=()=>{const p=read(KEY);return p&&(p.notificationOwner||null)===owner()?model.merge(p.notifications):[];};
 const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;};
 let bell=null,panel=null,limit=20,loading=false,error='',openedOwner=null,request=0,tab='events',catalog=[];
 const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 const patches=()=>model.patchEvents(catalog,list(),today());
 const inbox=()=>[...list().filter(e=>!e.id.startsWith('patch:')),...patches()];
 // Public release metadata: never creates rewards or writes an account on load.
 fetch(new URL('shared/patch-notes.json',home)).then(r=>r.ok?r.json():[]).then(data=>{catalog=Array.isArray(data)?data:[];badge();render();}).catch(()=>{});
 function badge(){
   if(!bell?.isConnected)return;
   const n=inbox().filter(e=>!e.read).length,tag=bell.querySelector('span');
   tag.hidden=!n;tag.textContent=n>9?'9+':String(n);
   bell.setAttribute('aria-label','Benachrichtigungen'+(n?', '+n+' ungelesen':''));
 }
 function close(restoreFocus=true){
   request++;panel?.remove();panel=null;loading=false;error='';
   bell?.setAttribute('aria-expanded','false');if(restoreFocus!==false)bell?.focus();
 }
 function button(label,fn,cls=''){const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
 function persist(events,verifiedOwner=false){
    const p=read(KEY),uid=owner();
    if(!p||((p.notificationOwner||null)!==uid&&!(verifiedOwner&&uid&&!p.notificationOwner)))throw Error('Konto nicht abgeglichen');
    p.notifications=model.merge((p.notificationOwner||null)===uid?p.notifications:[],events);p.notificationOwner=uid;
    localStorage.setItem(KEY,JSON.stringify(p));
  }
 async function refresh(write=false){
   if(!owner())return;
    if(typeof window.studyverseCloudNoticeSync!=='function'){error='Benachrichtigungen konnten nicht mit deinem Konto synchronisiert werden.';render();return;}
   const serial=++request,uid=owner();loading=true;error='';render();
   try{
     const events=await window.studyverseCloudNoticeSync(write);
     if(serial!==request||uid!==owner())return;
     persist(events,true);
    }catch(e){if(serial===request&&uid===owner()){console.warn('Studyverse notification sync:',e);error='Benachrichtigungen konnten nicht mit deinem Konto synchronisiert werden.';}}
   finally{if(serial===request){loading=false;render();badge();}}
 }
 function mark(id){
   try{persist(model.mark(model.merge(list(),patches().filter(e=>id===null||e.id===id)),id));error='';badge();render();void refresh(true);}
   catch{error='Gelesen-Status konnte nicht gespeichert werden.';render();}
 }
 function render(){
   if(!panel)return;
   if(openedOwner!==owner()){close();return;}
   const events=list().filter(e=>!e.id.startsWith('patch:')),unread=inbox().filter(e=>!e.read).length;
   const oldScroll=panel.querySelector('.notification-list')?.scrollTop||0;
   const focused=document.activeElement;
   const restoreFocus=panel.contains(focused);
   const focusedEvent=focused?.closest('[data-event]')?.dataset.event;
   const focusedLabel=focused?.getAttribute('aria-label')||focused?.textContent;
   const focusedList=focused?.classList.contains('notification-list');
   panel.replaceChildren();
   const section=el('section','notification-panel');section.setAttribute('role','dialog');section.setAttribute('aria-label','Benachrichtigungen');
   const header=el('header','notification-heading'),title=el('h2','','Benachrichtigungen');
   const closeButton=button('✕',close,'notification-close');closeButton.setAttribute('aria-label','Schließen');header.append(title,closeButton);section.append(header);
   const tabs=el('div','notification-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Benachrichtigungsbereiche');
   for(const [id,label] of [['events','Benachrichtigungen'],['patches','Patch Notes']]){
     const b=button(label,()=>{tab=id;render();});b.setAttribute('aria-pressed',String(tab===id));
     if(id==='patches'){const n=patches().filter(e=>!e.read).length;if(n)b.append(el('span','patch-count',String(n)));}
     tabs.append(b);
   }section.append(tabs);
   const toolbar=el('div','notification-toolbar'),all=button('Alle als gelesen',()=>mark(null));
   all.disabled=!unread||loading;toolbar.append(el('span','',unread?unread+' ungelesen':events.length?'Alles gelesen':''),all);section.append(toolbar);
   if(loading){const status=el('p','','Benachrichtigungen werden geladen …');status.setAttribute('role','status');section.append(status);}
   if(error){const e=el('p','',error);e.setAttribute('role','alert');section.append(e,button('Erneut versuchen',()=>refresh(true)));}
   if(tab==='events'&&patches().some(e=>!e.read))section.append(button('✦ Neue Updates · Patch Notes ansehen',()=>{tab='patches';render();},'patch-inbox-link'));
   if(tab==='events'&&!events.length&&!loading&&!error&&!patches().some(e=>!e.read))section.append(el('p','','Du hast noch keine Benachrichtigungen.'));
   const items=el('div','notification-list');items.tabIndex=0;items.setAttribute('role','region');items.setAttribute('aria-label',tab==='patches'?'Patch Notes':'Ereignisse');
   if(tab==='patches'){
     items.classList.add('patch-list');
     const releases=model.publishedPatches(catalog,today()),byId=new Map(patches().map(e=>[e.id,e]));
     if(!releases.length)items.append(el('p','','Noch keine Updates veröffentlicht.'));
     for(const patch of releases){
       const row=el('article','patch-note');row.dataset.patch=patch.id;
       const header=el('div','patch-note-header'),date=el('time','',patch.published.split('-').reverse().join('.'));date.dateTime=patch.published;header.append(date);
       if(!byId.get('patch:'+patch.id)?.read){const b=button('✓',()=>mark('patch:'+patch.id));b.setAttribute('aria-label','Update als gelesen markieren');b.disabled=loading;header.append(b);}
       const changes=el('ul');for(const change of patch.changes)changes.append(el('li','',change));
       row.append(header,el('h3','',patch.title),el('p','',patch.body),changes);
       if(!byId.get('patch:'+patch.id)?.read)row.append(el('small','notification-new','Neu'));
       items.append(row);
     }
   }else for(const event of events.slice(0,limit)){
     const row=el('article','notification-entry'+(event.read?'':' unread'));row.dataset.event=event.id;
     const art=el('span','notification-art',event.icon||'✦');
     if(/^kenny_skin_(blue|pink|green|red|zebra|reindeer)$/.test(event.item)){
       const image=el('img');image.alt='';image.src=new URL('kenny/skins/kenny-'+event.item.slice(11)+'-portrait.png',home).href;image.addEventListener('error',()=>image.remove());art.replaceChildren(image);
     }
     const copy=el('div');copy.append(el('strong','',event.title),el('small','',model.detail(event)),el('time','',model.formatDate(event)));
     if(!event.read)copy.append(el('small','notification-new','Ungelesen'));
     const actions=el('div','notification-actions');
     if(!event.read){const b=button('✓',()=>mark(event.id));b.setAttribute('aria-label','Als gelesen markieren');actions.append(b);}
     if(event.target!=='none'){const a=el('a','notification-action','↗');a.href=new URL('#notification='+encodeURIComponent(event.id),home).href;a.setAttribute('aria-label','Ereignis öffnen');actions.append(a);}
     row.append(art,copy,actions);items.append(row);
   }
   if(tab==='events'&&events.length>limit)items.append(button('Ältere laden',()=>{limit+=20;render();}));
   section.append(items);panel.append(section);items.scrollTop=oldScroll;
   if(restoreFocus){
     const row=focusedEvent?[...items.children].find(node=>node.dataset.event===focusedEvent):null;
     const controls=[...(row||section).querySelectorAll('button:not(:disabled),a')];
     const match=controls.find(node=>(node.getAttribute('aria-label')||node.textContent)===focusedLabel);
     (focusedList?items:match||row?.querySelector('a,button:not(:disabled)')||closeButton).focus({preventScroll:true});
   }
 }
 function toggle(){
   if(panel){close();return;}
   openedOwner=owner();limit=20;tab='events';panel=el('div','notification-anchor standalone-notifications');document.body.append(panel);
   bell.setAttribute('aria-expanded','true');render();panel.querySelector('button')?.focus();void refresh(true);
 }
 function mount(){
   if(bell?.isConnected)return;
   const target=document.querySelector('.topbar .topbar-actions,.topbar .top-actions,.topbar .topstats,.topbar .top-info,.ux-kenny .content>.top');
   if(!target)return;
   bell=button('',toggle,'notification-bell');
   bell.title='Benachrichtigungen';bell.setAttribute('aria-expanded',String(!!panel));
   bell.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" stroke-linecap="round" stroke-linejoin="round"/></svg><span hidden></span>';
   target.append(bell);badge();
 }
 function init(){
   if(document.querySelector('app-root'))return;
   mount();new MutationObserver(()=>{if(!bell?.isConnected)mount();}).observe(document.body,{childList:true,subtree:true});
   window.addEventListener('storage',e=>{if(e.key===KEY||e.key===SESSION){badge();render();}});
   window.addEventListener('focus',()=>{badge();if(panel&&!loading)void refresh(true);});
    window.addEventListener('online',()=>{if(panel&&!loading)void refresh(true);});
   // Same-document game saves do not generate a StorageEvent.
   document.addEventListener('click',()=>queueMicrotask(badge));
   document.addEventListener('click',event=>{
     if(panel&&!event.composedPath().includes(panel)&&!event.composedPath().includes(bell))close(false);
   },true);
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel){e.stopPropagation();close();}},true);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
