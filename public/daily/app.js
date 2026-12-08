(function(){
"use strict";
const DATA=window.STUDYVERSE_DAILY_QUESTIONS||[],DAILY=window.STUDYVERSE_DAILY,ROOT=document.getElementById("root"),PROFILE="studyverse_profile_v1",ORDER="studyverse_daily_orders_v1";
const ACCESS=window.STUDYVERSE_KENNY_ACCESS;
const KENNY_PORTRAIT='<span class="kenny-visual"><img src="../kenny/skins/kenny-'+(window.STUDYVERSE_KENNY_STYLE?.current?.()||'blue')+'-portrait.png" alt="Kenny der Raptor"></span>';
const URZEIT_BANNER='<div class="kenny-prehistoric-banner" aria-hidden="true"><span class="kenny-banner-sun"></span><span class="kenny-banner-mountain mountain-left"></span><span class="kenny-banner-mountain mountain-right"></span><span class="kenny-banner-volcano"><i></i></span><span class="kenny-banner-lava"></span><span class="kenny-banner-ground"></span><span class="kenny-banner-fern fern-left">🌿</span><span class="kenny-banner-fern fern-right">🌿</span></div>';
if(!DATA.length||!DAILY||!ACCESS){ROOT.textContent="Kennys Forschungsfragen konnten nicht geladen werden.";return}
if(!ACCESS.available()){
 document.querySelectorAll('[data-kenny-nav]').forEach(button=>button.disabled=true);
 document.getElementById("kennySkillOpen").hidden=true;
 const skinButton=document.getElementById("kennyDesignerOpen");if(skinButton)skinButton.hidden=true;
 ROOT.innerHTML='<section class="card kenny-locked">'+KENNY_PORTRAIT+'<div class="eyebrow">🔒 KENNYVERSE · SEASON 01</div><h1>Kenny ist <span>weitergezogen.</span></h1><p>Solange seine Season aktiv ist, kannst du mit Kenny täglich forschen. Ab Level 5 bleibt er nach Saisonende für immer bei dir. Deine gesammelten Items bleiben erhalten.</p><a class="btn" href="../#/companions">← Zurück zu Begleiter</a></section>';
 return;
}
const safe=x=>String(x).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s]));
function read(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}}
function renderAmber(){
 const badge=document.querySelector('#kennyAmber strong'); if(!badge)return;
 const receipts=read(PROFILE)?.companions?.amberPickups;
 badge.textContent=String(receipts&&typeof receipts==='object'?Object.entries(receipts).filter(([id,value])=>/^[a-zA-Z0-9_-]{1,100}$/.test(id)&&value===true).length:0);
}
renderAmber();
window.addEventListener('storage',event=>{if(event.key===PROFILE||event.key===null)renderAmber()});
window.addEventListener('pageshow',renderAmber);
function write(k,v){localStorage.setItem(k,JSON.stringify(v));window.studyverseCloudTouch?.()}
const gameplay=window.STUDYVERSE_KENNY_GAMEPLAY;
const pool=window.STUDYVERSE_KENNY_QUESTIONS.create(DATA,read,write);
const rewards=window.STUDYVERSE_KENNY_REWARDS.create(DAILY,read,write,toast);
const mission=window.STUDYVERSE_KENNY_SESSIONS.create({data:DATA,pool,storage:sessionStorage,scope:()=>JSON.stringify([read('studyverse_cloud_session_v1')?.uid||'offline:'+String(read(PROFILE)?.nickname||''),DAILY.today()])});
const views=window.STUDYVERSE_KENNY_RENDER.create({safe,DAILY,rewards,gameplay});
let mode='quiz',session=null,screen='overview',collectionReturn='expeditions';
function setUrl(value,replace=false){const url=gameplay.urlFor(value,location.href);if(url!==location.href)history[replace?'replaceState':'pushState'](null,'',url);}
function setScreen(value,update=true){screen=value;if(update)setUrl(value);render();}
function openMode(value,update=true){
 if(!ACCESS.available()){location.reload();return;}
 if(value==='quiz'||value==='boss'){begin(value,false,update);return;}
 if(value==='inventory'){showCollection('inventory',update);return;}
 setScreen(value,update);
}

let collectionFrame=null,designerFrame=null;
const designerHost=document.getElementById("kennyDesignerHost");
const designerOpen=document.getElementById("kennyDesignerOpen");
designerOpen?.addEventListener("click",()=>{
 if(designerFrame||!designerHost)return;
 designerFrame=document.createElement("iframe");
 designerFrame.title="Kenny-Designer";
 designerFrame.src="../?kenny-panel=designer";
 designerHost.append(designerFrame);
 designerHost.hidden=false;
 document.getElementById('kennyCollectionClose').hidden=true;
 ROOT.hidden=true;
 const collection=document.getElementById("kennyCollection");if(collection)collection.hidden=true;
 designerOpen.disabled=true;
});
function closeDesigner(){
 if(!designerFrame)return;
 designerFrame.remove();designerFrame=null;designerHost.hidden=true;designerOpen.disabled=false;
 render();window.STUDYVERSE_KENNY_STYLE?.apply();
}
window.addEventListener("message",event=>{
 if(event.origin!==location.origin||event.source!==designerFrame?.contentWindow||event.data?.type!=="studyverse-kenny-designer-close")return;
 closeDesigner();
});
function showCollection(tab,update=true){
 if(tab!=="inventory")return;
 if(screen!=='inventory'&&(screen!=='overview'||update))collectionReturn=screen==='play'||screen==='result'?mode:screen;
 screen=tab;
 if(update)setUrl(tab);
 render();
}
document.getElementById('kennySkillOpen')?.addEventListener('click',()=>{if(!designerFrame)showCollection('inventory');});
document.getElementById('kennyCollectionClose')?.addEventListener('click',()=>openMode(collectionReturn));
function collectionScreen(){
 const host=document.getElementById("kennyCollection");
 if(!host)return;
 if(!collectionFrame){
  collectionFrame=document.createElement("iframe");
  collectionFrame.src="../?kenny-panel="+screen;
  collectionFrame.addEventListener("load",()=>syncCollectionTab());
  host.append(collectionFrame);
 }
 syncCollectionTab();
}
function syncCollectionTab(){
 if(!collectionFrame||screen!=="inventory")return;
 collectionFrame.title="Kennys Fusions-Skillbaum";
 collectionFrame.contentWindow?.postMessage({type:"studyverse-kenny-tab",tab:screen},location.origin);
}
window.addEventListener("message",event=>{
 if(screen!=='inventory'||designerFrame||event.origin!==location.origin||event.source!==collectionFrame?.contentWindow||event.data?.type!=="studyverse-kenny-navigate")return;
 if(event.data.tab==="platformer")location.assign(gameplay.EXPEDITIONS[0].entry);
 else showCollection(event.data.tab);
});

function toast(x){const e=document.getElementById("toast");e.textContent=x;e.classList.add("visible");clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>e.classList.remove("visible"),2700)}
function begin(newMode,forceRestart=false,update=true){
 if(newMode!=="quiz"&&newMode!=="boss"||!ACCESS.available())return;
 const next=mission.begin(newMode,forceRestart);
 if(!next){toast("Der Fragenpool konnte nicht geladen werden.");return}
 mode=newMode;session=next;screen="play";
 if(update)setUrl(mode);
 render();
}
function goHome(){setScreen('overview');}
function refreshOptions(){mission.refresh(session);mission.persist();}
function render(){
 if(designerFrame)return;
 const collection=screen==="inventory";
 const nav=gameplay.navFor(screen==='play'?mode:screen,gameplay.navFor(collectionReturn));
 ROOT.hidden=collection;
 const collectionHost=document.getElementById("kennyCollection");
 if(collectionHost)collectionHost.hidden=!collection;
 const close=document.getElementById('kennyCollectionClose');if(close)close.hidden=!collection;
 document.querySelectorAll('[data-kenny-nav]').forEach(button=>{
  const active=button.dataset.kennyNav===nav;
  button.classList.toggle("active",active);
  button.setAttribute("aria-pressed",String(active));if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
 });
 if(collection){collectionScreen();return;}
 const actual=screen==="labor"?"labor":screen==="overview"?"home":screen==='missions'||screen==='expeditions'?screen:session&&session.pos<session.questions.length?"play":"result";
 ROOT.dataset.screen=actual;
 ROOT.innerHTML=actual==="labor"?views.laborScreen():actual==="home"?views.startScreen():actual==='missions'?views.missionsScreen(m=>mission.get(m)):actual==='expeditions'?views.expeditionsScreen():actual==="play"?views.questionScreen(session,mode):views.resultScreen(session,mode);
 window.STUDYVERSE_KENNY_STYLE?.apply();
}
function answer(i){
 if(!ACCESS.available()||mission.ensure()){openMode(mode,false);return;}
 if(!session||session.answered||!session.options[i])return;
 session.answered=true;session.picked=i;
 if(session.options[i].correct){
  session.score++;
  if(mode==="quiz"){
   const q=session.questions[session.pos];
   if(DAILY.claimQuiz(q.subject,q.id.split(":")[1]))rewards.addTT(10,"Kennyverse · Quiz · "+(q.subject==="chem"?"CHEMVERSE":"Dsaiverse"));
  }
 }
 mission.persist();render();
}
function next(){
 if(!ACCESS.available()||mission.ensure()){openMode(mode,false);return;}
 if(!session?.answered)return;
 session.pos++;
 if(session.pos>=session.questions.length){
  if(mode==="boss"){
   const p=Math.round(100*session.score/session.questions.length);
   if(p>=70&&DAILY.claimBoss())rewards.addTT(100,"Kennyverse · Expeditionsboss · Chemie & Data Science");
  }
  mission.persist();render();return;
 }
 refreshOptions();render();;
}
ROOT.addEventListener("click",e=>{
 const target=e.target.closest("button");if(!target)return;
 if(target.dataset.answer!==undefined){answer(Number(target.dataset.answer));return}
 const action=target.dataset.action;
 if(action==="quiz"||action==="boss"){begin(action);return}
 if(action==="next"){next();return}
 if(action==="restart"){begin(mode,true);return}
 if(['overview','missions','expeditions','inventory','labor'].includes(action))openMode(action);
});
document.querySelectorAll('[data-kenny-nav]').forEach(button=>button.addEventListener('click',()=>{if(!designerFrame)openMode(button.dataset.kennyNav);}));
document.getElementById('topHome').addEventListener('click',()=>{if(!designerFrame)goHome();});
window.addEventListener('popstate',()=>{if(designerFrame)closeDesigner();openMode(gameplay.requested(location.search),false);});
window.addEventListener('pageshow',()=>{if(!ACCESS.available())location.reload();else if(!designerFrame)openMode(gameplay.requested(location.search),false);});
window.addEventListener('storage',event=>{if(event.key==='studyverse_cloud_session_v1'||event.key===PROFILE||event.key==='studyverse_shared_daily_v1'){if(!ACCESS.available()){location.reload();return;}if(mission.ensure()&&screen==='play')openMode(mode,false);else if(!designerFrame&&['overview','missions','expeditions'].includes(screen))render();}});
openMode(gameplay.requested(location.search),false);
})();
