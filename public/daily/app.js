(function(){
"use strict";
const DATA=window.STUDYVERSE_DAILY_QUESTIONS||[],DAILY=window.STUDYVERSE_DAILY,ROOT=document.getElementById("root"),PROFILE="studyverse_profile_v1",ORDER="studyverse_daily_orders_v1";
const ACCESS=window.STUDYVERSE_KENNY_ACCESS;
const KENNY_PORTRAIT='<span class="kenny-visual"><img src="../kenny/skins/kenny-'+(window.STUDYVERSE_KENNY_STYLE?.current?.()||'blue')+'-portrait.png" alt="Kenny der Raptor"></span>';
const URZEIT_BANNER='<div class="kenny-prehistoric-banner" aria-hidden="true"><span class="kenny-banner-sun"></span><span class="kenny-banner-mountain mountain-left"></span><span class="kenny-banner-mountain mountain-right"></span><span class="kenny-banner-volcano"><i></i></span><span class="kenny-banner-lava"></span><span class="kenny-banner-ground"></span><span class="kenny-banner-fern fern-left">🌿</span><span class="kenny-banner-fern fern-right">🌿</span></div>';
if(!DATA.length||!DAILY||!ACCESS){ROOT.textContent="Kennys Forschungsfragen konnten nicht geladen werden.";return}
if(!ACCESS.available()){
 document.getElementById("quizTab").disabled=true;
 document.getElementById("bossTab").disabled=true;
 const skinButton=document.getElementById("kennyDesignerOpen");if(skinButton)skinButton.hidden=true;
 ROOT.innerHTML='<section class="card kenny-locked">'+KENNY_PORTRAIT+'<div class="eyebrow">🔒 KENNYVERSE · SEASON 01</div><h1>Kenny ist <span>weitergezogen.</span></h1><p>Solange seine Season aktiv ist, kannst du mit Kenny täglich forschen. Ab Level 5 bleibt er nach Saisonende für immer bei dir. Deine gesammelten Items bleiben erhalten.</p><a class="btn" href="../#companions">← Zurück zu Begleiter</a></section>';
 return;
}
const bySubject={chem:DATA.filter(q=>q.subject==="chem"),dsai:DATA.filter(q=>q.subject==="dsai")};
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
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function selectPool(examOnly=false){
 const eligible=window.STUDYVERSE_IS_EXAM_QUESTION;
 if(examOnly&&typeof eligible!=="function")return [];
 const chemSource=examOnly?bySubject.chem.filter(eligible):bySubject.chem;
 const dsaiSource=examOnly?bySubject.dsai.filter(eligible):bySubject.dsai;
 const chem=shuffle(chemSource).slice(0,10);
 const code=shuffle(dsaiSource.filter(q=>q.code)).slice(0,3);
 const other=shuffle(dsaiSource.filter(q=>!code.includes(q))).slice(0,7);
 if(chem.length!==10||code.length!==3||other.length!==7)return [];
 return shuffle([...chem,...code,...other]);
}
function shuffledOptions(q){
 const last=read(ORDER)||{}, order=shuffle([0,1,2,3]), correct=order.indexOf(q.answer);
 if(last[q.id]===correct){const next=(correct+1+Math.floor(Math.random()*3))%4;[order[correct],order[next]]=[order[next],order[correct]]}
 last[q.id]=order.indexOf(q.answer);write(ORDER,last);
 return order.map(i=>({label:q.choices[i],correct:i===q.answer}));
}
let mode=(new URLSearchParams(location.search).get("mode")==="boss"?"boss":"quiz");
const requestedScreen=new URLSearchParams(location.search).get("mode");
let session=null,screen=["inventory","labor"].includes(requestedScreen)?requestedScreen:"overview";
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
function showCollection(tab){
 if(tab!=="inventory")return;
 screen=tab;
 history.replaceState(null,"","?mode="+tab);
 render();
}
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
 if(event.origin!==location.origin||event.source!==collectionFrame?.contentWindow||event.data?.type!=="studyverse-kenny-navigate")return;
 if(event.data.tab==="platformer")location.assign("../#kenny-platformer");
 else showCollection(event.data.tab);
});
const sessions={quiz:null,boss:null};
function toast(x){const e=document.getElementById("toast");e.textContent=x;e.classList.add("visible");clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>e.classList.remove("visible"),2700)}
function addTT(amount,label){
 const profile=read(PROFILE);
 if(!profile||typeof profile!=="object"){toast("Bitte öffne erst die STUDYVERSE-Homepage und erstelle dein Profil.");return}
 profile.tokens=Math.max(0,Number(profile.tokens)||0)+amount;
 if(amount===100&&label.includes('Expeditionsboss')&&window.STUDYVERSE_NOTIFICATIONS){
   profile.notifications=window.STUDYVERSE_NOTIFICATIONS.add(profile.notifications,{id:'daily-boss:'+DAILY.today(),title:'Expeditionsboss abgeschlossen',detail:'+100 TT',importance:'special',target:'companions',icon:'🏆'});
 }
 profile.activity=[{label:label,date:new Date().toISOString(),amount},...(Array.isArray(profile.activity)?profile.activity:[])].slice(0,30);
 write(PROFILE,profile);
 toast("🪙 +"+amount+" TastyTokens auf deinem STUDYVERSE-Profil!");
}
function begin(newMode,forceRestart=false){
 if(newMode!=="quiz"&&newMode!=="boss")return;
 mode=newMode;
 history.replaceState(null,"","?mode="+mode);
 if(!forceRestart&&sessions[newMode]){
  session=sessions[newMode];screen="play";render();return;
 }
 const questions=selectPool(newMode==="boss");
 if(questions.length!==20){toast("Der Fragenpool konnte nicht geladen werden.");return}
 session={questions,pos:0,score:0,answered:false,picked:-1,options:[]};
 sessions[newMode]=session;screen="play";
 refreshOptions();render();
}
function goHome(){
 // Keep both sessions in memory. Returning to Home is NOT a reset.
 screen="overview";
 history.replaceState(null,"",location.pathname);
 render();
}
function refreshOptions(){if(session&&session.pos<session.questions.length)session.options=shuffledOptions(session.questions[session.pos]);session.answered=false;session.picked=-1}
function progressBar(n,total){return '<div class="bar"><i style="width:'+Math.round(n/total*100)+'%"></i></div>'}
function stats(){
 const d=DAILY.get(),quiz=d.quizIds.length;
 return '<div class="stats"><div class="stat"><small>⚡ TAGESQUIZ</small><b>'+quiz+'/20</b><small>Richtige einzigartige Fragen vergütet</small>'+progressBar(quiz,20)+'</div><div class="stat"><small>🪙 HEUTE NOCH MÖGLICH</small><b>'+((20-quiz)*10+(d.bossPaid?0:100))+' TT</b><small>Maximal 300 TT pro Tag</small></div><div class="stat"><small>👾 BOSS-TAGESBONUS</small><b>'+(d.bossPaid?'✓ Erledigt':'100 TT')+'</b><small>Einmal täglich bei mindestens 70 %</small></div></div>';
}
function startScreen(){
 return '<div class="kenny-screen kenny-home-screen">'+
 '<div class="hero"><div><div class="eyebrow">🦖 KENNYVERSE · DEINE TÄGLICHE EXPEDITION</div>'+
 '<h1>Mit Kenny<br><span>Wissen entdecken.</span></h1>'+
 '<p>Entdecke mit Kenny Chemie und Data Science, beantworte 20 Fragen und besiege den Expeditionsboss. Verdiene täglich bis zu 300 TastyTokens.</p>'+
 '<div class="actions"><button class="btn" data-action="quiz">⚡ Forschungsquiz</button><button class="btn secondary" data-action="boss">👾 Expeditionsboss</button><a class="btn secondary" href="../#kenny-platformer">🦖 Kennys Expedition in Pangea</a></div></div>'+
 '<div class="hero-icon">'+KENNY_PORTRAIT+'</div>'+URZEIT_BANNER+'</div>'+
 stats()+
 '<div class="kenny-home-footnote">🌋 Kennys Urzeit-Expedition · 20 vergütete Quizfragen · einmaliger Bossbonus ab 70 % · gemeinsames Tageslimit von 300 TT</div>'+
 '</div>';
}
function questionScreen(){
 const s=session,q=s.questions[s.pos],d=DAILY.get();
 const choices=s.options.map((o,i)=>'<button class="choice '+(s.answered?(o.correct?'correct':s.picked===i?'wrong':''):'')+'" '+(s.answered?'disabled':'')+' data-answer="'+i+'"><span class="letter">'+("ABCD"[i])+'</span><span>'+safe(o.label)+'</span></button>').join("");
 const correct=s.answered?s.options[s.picked].correct:false;
 const heading=mode==="quiz"?"⚡ FORSCHUNGSQUIZ":"👾 EXPEDITIONSBOSS";
 return '<div class="kenny-screen kenny-play-screen">'+
  '<header class="kenny-play-header"><div class="kenny-play-title">'+KENNY_PORTRAIT+
  '<div><span class="eyebrow">🦖 KENNYVERSE · '+heading+'</span><h1>Wissen <span>erforschen.</span></h1></div></div>'+
  '<div class="kenny-play-hud"><span>FRAGE <b>'+(s.pos+1)+'/20</b></span><span>RICHTIG <b>'+s.score+'</b></span><span>NOCH MÖGLICH <b>'+((20-d.quizIds.length)*10+(d.bossPaid?0:100))+' TT</b></span></div></header>'+
  '<section class="card kenny-question-card">'+
  '<div class="kenny-question-meta"><span class="tag">'+(q.subject==="chem"?'🧪 CHEMIE':'🤖 DATA SCIENCE')+'</span><span>FRAGE '+(s.pos+1)+' / '+s.questions.length+' · '+s.score+' RICHTIG</span></div>'+
  progressBar(s.pos,s.questions.length)+
  (q.code?'<pre class="snippet">'+safe(q.code)+'</pre>':'')+
  '<div class="question">'+safe(q.question)+'</div><div class="choices">'+choices+'</div>'+
  (s.answered?'<div class="feedback '+(correct?'':'bad')+'"><b>'+(correct?'✅ Richtig!':'❌ Leider falsch.')+'</b><p>'+safe(q.why)+'</p></div><div class="kenny-next-row"><button class="btn" data-action="next">'+(s.pos+1===s.questions.length?'Ergebnis ansehen 🏆':'Nächste Frage →')+'</button></div>':'')+
  '</section>'+
  '<div class="kenny-play-note">'+(mode==="quiz"?'⚡ Neue richtige Fragen bringen jeweils +10 TT – max. 20 pro Tag.':'👾 +100 TT ab 14 richtigen Antworten – ein Bossbonus täglich.')+'</div>'+
 '</div>';
}
function resultScreen(){
 const percent=Math.round(100*session.score/session.questions.length);
 return '<div class="kenny-screen kenny-result-screen">'+
 '<div class="card result"><div class="emoji">'+(mode==="boss"?(percent>=70?'👑':'🤖'):'🏅')+'</div>'+
 '<div class="eyebrow">🦖 KENNYVERSE · EXPEDITION BEENDET</div><h1>'+session.score+'/20 <span>richtig</span></h1><h2>'+percent+' %</h2>'+
 '<p>'+(mode==="boss"?(percent>=70?'Boss bestanden! Ab 70 % gibt’s einmal am Tag 100 TT.':'Noch keine 70 %. Trainier weiter, dann zerlegst du den Boss.'):
 'GG! Kenny hat mit dir erfolgreich geforscht. Die Belohnungen sind direkt auf deinem Studyverse-Profil.')+'</p>'+
 '<div class="actions"><button class="btn" data-action="restart">🔁 Nochmal spielen</button><button class="btn secondary" data-action="overview">🏠 Startseite</button><a class="btn secondary" href="../#companions">← Zurück zu Begleiter</a></div></div>'+
 stats()+'</div>';
}
function laborScreen(){
 return '<div class="kenny-screen kenny-labor-screen">'+
  '<header class="kenny-labor-header"><div class="eyebrow">🧬 KENNYVERSE · FORSCHUNG IN VORBEREITUNG</div>'+
  '<h1>Bernstein-<span>Labor.</span></h1>'+
  '<p>In Bernstein schlummern Spuren prähistorischer DNA. Hier sollen später exklusive Kenny-Fusionen entstehen.</p></header>'+
  '<div class="kenny-labor-layout">'+
    '<section class="kenny-labor-chamber" aria-label="DNA-Probe im Forschungsbehälter">'+
      '<div class="kenny-labor-grid"></div><div class="kenny-labor-orb"><span>🧬</span></div>'+
      '<div class="kenny-labor-particles" aria-hidden="true">✦ &nbsp; ⋆ &nbsp; ✧ &nbsp; ✦</div>'+
      '<span class="kenny-labor-tag">PROBE #001 · BERNSTEIN</span></section>'+
    '<section class="kenny-labor-steps"><div class="kenny-labor-status">⏳ KONZEPTPHASE · NOCH NICHT AKTIV</div>'+
      '<div class="kenny-labor-step"><b>01</b><div><strong>Bernstein untersuchen</strong><p>Gesammelten Bernstein als Forschungsressource erfassen.</p></div><span>◇</span></div>'+
      '<div class="kenny-labor-step"><b>02</b><div><strong>DNA extrahieren</strong><p>Verschiedene DNA-Sequenzen entdecken und kombinieren.</p></div><span>🧬</span></div>'+
      '<div class="kenny-labor-step"><b>03</b><div><strong>Exklusive Fusionen</strong><p>Neue Kenny-Styles und einzigartige Eigenschaften erforschen.</p></div><span>🔒</span></div>'+
      '<p class="kenny-labor-notice">Noch keine Kosten oder Freischaltungen: Dein Bernstein und deine Gegenstände bleiben unverändert.</p>'+
    '</section></div></div>';
}
function render(){
 if(designerFrame)return;
 const collection=screen==="inventory";
 const nav=screen==="inventory"||screen==="labor"?screen:screen==="overview"?"overview":mode;
 ROOT.hidden=collection;
 const collectionHost=document.getElementById("kennyCollection");
 if(collectionHost)collectionHost.hidden=!collection;
 document.querySelectorAll('[data-kenny-nav]').forEach(button=>{
  const active=button.dataset.kennyNav===nav;
  button.classList.toggle("active",active);
  button.setAttribute("aria-pressed",String(active));
 });
 if(collection){collectionScreen();return;}
 const actual=screen==="labor"?"labor":screen==="overview"?"home":session&&session.pos<session.questions.length?"play":"result";
 ROOT.dataset.screen=actual;
 ROOT.innerHTML=actual==="labor"?laborScreen():actual==="home"?startScreen():actual==="play"?questionScreen():resultScreen();
}
function answer(i){
 if(!session||session.answered||!session.options[i])return;
 session.answered=true;session.picked=i;
 if(session.options[i].correct){
  session.score++;
  if(mode==="quiz"){
   const q=session.questions[session.pos];
   if(DAILY.claimQuiz(q.subject,q.id.split(":")[1]))addTT(10,"Kennyverse · Quiz · "+(q.subject==="chem"?"CHEMVERSE":"Dsaiverse"));
  }
 }
 render();
}
function next(){
 if(!session?.answered)return;
 session.pos++;
 if(session.pos>=session.questions.length){
  if(mode==="boss"){
   const p=Math.round(100*session.score/session.questions.length);
   if(p>=70&&DAILY.claimBoss())addTT(100,"Kennyverse · Expeditionsboss · Chemie & Data Science");
  }
  render();;return;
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
 if(action==="overview"){goHome()}
});
document.querySelectorAll('[data-kenny-nav]').forEach(button=>button.addEventListener("click",()=>{
 if(designerFrame)return;
 if(button.dataset.kennyNav==="overview")goHome();
 else if(button.dataset.kennyNav==="inventory")showCollection("inventory");
 else if(button.dataset.kennyNav==="labor"){screen="labor";history.replaceState(null,"","?mode=labor");render();}
 else begin(button.dataset.kennyNav);
}));
document.getElementById("topHome").addEventListener("click",()=>{if(!designerFrame)goHome();});
render();
})();
