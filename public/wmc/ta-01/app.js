(function browserApp() {
"use strict";
const D = window.WEBVERSE, main = document.querySelector("#main"), sidebar = document.querySelector(".sidebar");
const KEY = "webverse_pa01_v1"; // The original save key is deliberately retained.
const labels = {home:"Übersicht",academy:"Theorie-Lernlektionen",quiz:"Quiz-Arenen",boss:"Bosskampf",sources:"Quellen"};
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const button = (action,text,value="",cls="") => '<button data-action="'+action+'" data-value="'+esc(value)+'" class="'+cls+'">'+esc(text)+'</button>';
const percentage = (n,total) => Math.round(n / Math.max(1,total) * 100);
const progress = (n,total) => '<div class="track" role="progressbar" aria-valuenow="'+n+'" aria-valuemax="'+total+'"><i style="width:'+percentage(n,total)+'%"></i></div>';
const title = (heading,subtitle) => '<div class="page-title"><div class="eyebrow">WMC · ANGULAR · THEORIE</div><h1>'+esc(heading)+'</h1><p class="muted">'+esc(subtitle)+'</p></div>';
let save = {done:[],drafts:{},seen:[],xp:0,coins:0,solved:{},courseDone:{},earned:{},purchased:{},bestBoss:0};
try {const stored = JSON.parse(localStorage.getItem(KEY) || "null"); if(stored && typeof stored==="object") Object.assign(save,stored);} catch {}
for(const key of ["solved","courseDone","earned","purchased","drafts"]) if(!save[key] || typeof save[key]!=="object" || Array.isArray(save[key])) save[key] = {};
if(!Array.isArray(save.done)) save.done=[];
for(const key of ["xp","coins","bestBoss"]) save[key] = Number.isFinite(save[key]) ? Math.max(0,save[key]) : 0;
const questionList = D.arenas.flatMap(a=>a.questions);
const questionMap = new Map(questionList.map(q=>[q.id,q]));
const correctCount = arena => arena.questions.filter(q=>save.solved[q.id]===true).length;
const completedLessons = () => D.lessons.filter(l=>save.courseDone[l.id]===true).length;
const bossBest = () => Math.min(100,save.bestBoss);
const overall = () => {
 const components=[completedLessons()/D.lessons.length,questionList.filter(q=>save.solved[q.id]===true).length/questionList.length,bossBest()/100];
 return components.every(x=>x===1) ? 100 : Math.min(99,Math.round(components.reduce((a,b)=>a+b,0)/components.length*100));
};
let cloudReady=false;
const cloudLabel=document.createElement('span');
cloudLabel.className='webverse-cloud-status';
cloudLabel.textContent=localStorage.getItem('studyverse_cloud_session_v1')?'☁ Cloud-Abgleich …':'Nur lokal · nicht angemeldet';
document.querySelector('footer')?.append(cloudLabel);
document.addEventListener('studyverse-cloud-sync',event=>{
 const status=event.detail?.status;
 if(status==='saved')cloudLabel.textContent='☁ Online gespeichert';
 else if(status==='saving')cloudLabel.textContent='☁ Synchronisierung läuft';
 else if(status==='error'){
  cloudLabel.textContent='⚠ Synchronisierung fehlgeschlagen';
  cloudLabel.title=String(event.detail?.error||'').slice(0,200);
 }
});
function persist(){
 try{
  localStorage.setItem(KEY,JSON.stringify(save));
  if(localStorage.getItem('studyverse_cloud_session_v1')){
   cloudLabel.textContent=navigator.onLine===false?'⚠ Offline – lokal gespeichert':
     cloudReady?'☁ Synchronisierung läuft':'⚠ Cloud-Laden ausständig · lokal gespeichert';
   if(cloudReady&&navigator.onLine!==false)window.studyverseCloudTouch?.();
  }
 }catch{}
}
function mergeCloudProgress(remote){
 if(!remote||typeof remote!=='object'||Array.isArray(remote))return false;
 const previous=JSON.stringify(save);
 for(const key of ['done','seen']){
  if(Array.isArray(remote[key]))save[key]=[...new Set([...(Array.isArray(save[key])?save[key]:[]),...remote[key]])];
 }
 for(const key of ['solved','courseDone','earned','purchased']){
  const values=remote[key];
  if(values&&typeof values==='object'&&!Array.isArray(values)){
   for(const [id,value] of Object.entries(values))if(value===true)save[key][id]=true;
  }
 }
 for(const key of ['xp','bestBoss']){
  if(typeof remote[key]==='number'&&Number.isFinite(remote[key]))save[key]=Math.max(save[key],remote[key]);
 }
 return JSON.stringify(save)!==previous;
}
function needsCloudUpload(remote){
 if(!remote||typeof remote!=='object')return save.xp>0||save.bestBoss>0||Object.keys(save.solved).length>0||Object.keys(save.courseDone).length>0;
 if(save.xp>Number(remote.xp||0)||save.bestBoss>Number(remote.bestBoss||0))return true;
 for(const key of ['solved','courseDone','earned','purchased']){
  for(const [id,value] of Object.entries(save[key]))if(value===true&&remote[key]?.[id]!==true)return true;
 }
 return false;
}
async function hydrateCloudProgress(){
 if(!localStorage.getItem('studyverse_cloud_session_v1'))return;
 try{
  if(typeof window.studyverseCloudReadTrainer!=='function')throw Error('Cloud-Modul fehlt');
  const remote=await window.studyverseCloudReadTrainer('wmc-pa-01');
  const session=JSON.parse(localStorage.getItem('studyverse_cloud_session_v1')||'null');
  const owner=JSON.parse(localStorage.getItem('studyverse_trainer_owner_v1')||'null');
  const profile=JSON.parse(localStorage.getItem('studyverse_profile_v1')||'null');
  if(!session?.uid||owner?.uid&&owner.uid!==session.uid||
     (save.xp>0||completedLessons()>0||questionList.some(q=>save.solved[q.id]===true))&&
     owner?.uid!==session.uid&&profile?.notificationOwner!==session.uid&&
     profile?.companionOwnerUid!==session.uid)
    throw Error('Lokaler Spielstand ist keinem bestätigten Cloudkonto zugeordnet');
  const changed=mergeCloudProgress(remote);
  localStorage.setItem('studyverse_trainer_owner_v1',JSON.stringify({uid:session.uid}));
  cloudReady=true;
  // Cloud progress existed before this visit: adjust the trainer bridge so
  // Studyverse awards XP only for questions answered after hydration.
  const bridgeKey='studyverse_trainer_launch_v2';
  try{
   const bridge=JSON.parse(localStorage.getItem(bridgeKey)||'null');
   if(bridge?.id==='wmc-pa-01'&&typeof remote?.xp==='number'){
    bridge.xp=Math.max(Number(bridge.xp)||0,remote.xp);
    localStorage.setItem(bridgeKey,JSON.stringify(bridge));
   }
  }catch{}
  // Keep the profile mirror consistent with the world save, including on
  // legacy Firestore accounts where the trainer and profile were separate.
  try{
   const p=JSON.parse(localStorage.getItem('studyverse_profile_v1')||'null');
   if(p&&typeof p==='object'){
    p.trainerSaves={...(p.trainerSaves||{}),'wmc-pa-01':save};
    localStorage.setItem('studyverse_profile_v1',JSON.stringify(p));
   }
  }catch{}
  if(needsCloudUpload(remote))persist();
  else{
   localStorage.setItem(KEY,JSON.stringify(save));
   cloudLabel.textContent='☁ Cloud geladen';
  }
  if(changed)render();
 }catch(error){
  console.warn('WebVerse progress could not be loaded:',error);
  cloudReady=false;
  cloudLabel.textContent='⚠ Cloud-Laden fehlgeschlagen · lokal gespeichert';
  cloudLabel.title=String(error).slice(0,200);
 }
}
function reward(id,xp,coins){
 if(save.earned[id])return false;
 save.earned[id]=true;save.xp+=xp;save.coins+=coins;persist();return true;
}
let page="home",lessonId=D.lessons[0].id,arenaId="core",index={core:0,plus:0},answers={},boss=null;
let optionKey="",optionOrder=[];
const scrollPositions={};
let renderedPage="home";
function navigate(p){
 if(!Object.hasOwn(labels,p))p="home";
 optionKey="";page=p;sidebar.classList.remove("open");
 const menu=document.querySelector("#menu");if(menu)menu.setAttribute("aria-expanded","false");
 render();
}
function renderHome(){
 return '<section class="hero"><div class="eyebrow">ANGULAR-THEORIE · FÜNF THEMENBLÖCKE</div><h1>Fix positiv. <span class="accent">Und mehr.</span></h1><p>Komponenten & Signals · Forms · HTTP & Backend · Routing & Auth · Software Testing & Code Smells. Nur Theorie, kein Code-Abtippen.</p></section>'+
 '<div class="stats">'+[
 ["Theorielektionen",completedLessons(),D.lessons.length,"academy"],
 ["QuizArena – Fix positiv",correctCount(D.arenas[0]),40,"quiz:core"],
 ["QuizArena – Positiv und mehr",correctCount(D.arenas[1]),40,"quiz:plus"],
 ["Bosskampf · Bestwert",bossBest(),100,"boss"]
 ].map(([label,n,total,destination])=>'<button type="button" class="card stat-link" data-action="statNav" data-value="'+esc(destination)+'" aria-label="'+esc(label)+' öffnen"><small>'+esc(label)+'</small><h2>'+n+' / '+total+'</h2>'+progress(n,total)+'</button>').join("")+'</div>'+
 '<section class="card home-bottom"><div><b>Gesamtfortschritt: '+overall()+' %</b>'+progress(overall(),100)+'<small>Vier Bereiche mit gleichem Gewicht: Lektionen, beide Arenen und Bosskampf. Bereits erreichte PA-Belohnungen bleiben erhalten.</small></div><div class="row">'+button("nav","Lernlektionen","academy","primary")+button("nav","Quiz-Arenen","quiz")+button("nav","Bosskampf","boss")+'</div></section>';
}
function renderAcademy(){
 const lesson=D.lessons.find(l=>l.id===lessonId)||D.lessons[0];
 return title("Theorie-Lernlektionen",completedLessons()+" / "+D.lessons.length+" abgeschlossen · aus allen fünf PowerPoints")+
 '<div class="study-layout"><aside class="card lesson-list"><div class="row spread"><b>Themen</b><small>'+completedLessons()+'/'+D.lessons.length+'</small></div><div class="list scroll-list">'+D.lessons.map((l,i)=>button("lesson",String(save.courseDone[l.id]?"✓ ":"")+(i+1)+". "+l.title,l.id,l.id===lessonId?"active":"")).join("")+'</div></aside>'+
 '<article class="card lesson-detail"><div class="row spread"><span class="pill">'+esc(lesson.source)+'</span><span class="pill">'+(save.courseDone[lesson.id]?"✓ Gelernt":"Noch offen")+'</span></div><h2>'+esc(lesson.title)+'</h2><ul class="lesson-facts">'+lesson.facts.map(f=>'<li>'+esc(f)+'</li>').join("")+'</ul><div class="feedback explanation"><b>Prüfungsfalle:</b> '+esc(lesson.trap)+'</div><div class="row lesson-buttons">'+button("lessonDone",save.courseDone[lesson.id]?"✓ Abgeschlossen":"Als gelernt markieren",lesson.id,"primary")+button("lessonNext","Nächste Lektion →")+'</div></article></div>';
}
const activeArena = () => D.arenas.find(a=>a.id===arenaId);
function shuffledOptions(q){
 const key=page+":"+arenaId+":"+q.id;
 if(key!==optionKey){
  optionKey=key;
  optionOrder=[...q.options];
  for(let i=optionOrder.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [optionOrder[i],optionOrder[j]]=[optionOrder[j],optionOrder[i]];
  }
 }
 return optionOrder;
}
function optionsView(q,chosen,showResult,disabled=false){
 return '<div class="quiz-options">'+shuffledOptions(q).map((text,i)=>{
  const checked=chosen===text,correct=showResult&&text===q.answer,wrong=showResult&&checked&&!correct;
  return '<button class="quiz-option '+(checked?"selected ":"")+(correct?"correct ":"")+(wrong?"incorrect":"")+'" data-action="'+(disabled?"noop":"answer")+'" data-value="'+esc(text)+'" '+(disabled?"disabled":"")+'><span class="option-key">'+String.fromCharCode(65+i)+'</span><span>'+esc(text)+'</span>'+(correct?'<strong>✓</strong>':"")+'</button>';
 }).join("")+'</div>';
}
function renderQuiz(){
 const arena=activeArena(),q=arena.questions[index[arenaId]],selected=answers[q.id],checked=selected!==undefined;
 const isCorrect=checked&&selected===q.answer;
 return title(arena.title,correctCount(arena)+" / 40 verschiedene Fragen mindestens einmal richtig · "+(index[arenaId]+1)+" / 40")+
 '<div class="arena-select">'+D.arenas.map(a=>button("arena",a.title,a.id,a.id===arenaId?"active":"")).join("")+'</div>'+
 '<div class="quiz-layout"><section class="card question-panel"><div class="row spread"><span class="pill">Frage '+(index[arenaId]+1)+' von 40</span><small>'+esc(q.id)+'</small></div><h2>'+esc(q.q)+'</h2>'+optionsView(q,selected,checked)+
 (checked?'<div role="status" class="feedback '+(isCorrect?"ok":"bad")+'"><b>'+(isCorrect?"✓ Richtig!":"Noch nicht ganz: "+esc(q.answer))+'</b><p>'+esc(q.why)+'</p></div>':"<p class=\"muted\">Wähle die beste Antwort. Danach siehst du die fachliche Erklärung.</p>")+
 '<div class="row quiz-actions">'+button("quizPrev","← Zurück")+button("quizNext","Nächste Frage →","","primary")+'</div></section>'+
 '<aside class="card question-index"><div class="row spread"><b>Alle 40 Fragen</b><small>'+correctCount(arena)+'/40 richtig</small></div>'+progress(correctCount(arena),40)+'<div class="question-grid scroll-list">'+arena.questions.map((item,i)=>button("quizJump",String(i+1),String(i),(i===index[arenaId]?"active ":"")+(save.solved[item.id]===true?"done":""))).join("")+'</div><small>Grün = mindestens einmal richtig. Falsch beantwortete Fragen können wiederholt werden.</small></aside></div>';
}
const sample = (items,n) => [...items].map(v=>({v,sort:Math.random()})).sort((a,b)=>a.sort-b.sort).slice(0,n).map(x=>x.v);
const mix = list => [...list].map(v=>({v,sort:Math.random()})).sort((a,b)=>a.sort-b.sort).map(x=>x.v);
function startBoss(){
 optionKey="";
 boss={questions:mix([...sample(D.arenas[0].questions,10),...sample(D.arenas[1].questions,10)]).map(q=>q.id),answers:{},index:0,finished:false,score:0};
 render();
}
function finishBoss(){
 if(!boss||boss.finished)return;
 boss.score=boss.questions.filter(id=>boss.answers[id]===questionMap.get(id).answer).length;
 boss.finished=true;
 const percent=boss.score*5;
 if(percent>save.bestBoss)save.bestBoss=percent;
 if(percent>=80)reward("boss80",150,180);
 if(percent===100)reward("boss100",200,300);
 persist();
 render();
}
function renderBoss(){
 if(!boss)return title("Theorie-Bosskampf","20 zufällige Multiple-Choice-Fragen · 10 aus jeder Quiz-Arena")+
 '<section class="card boss-intro"><h2>Deine finale Theorieprüfung</h2><p>Pro Versuch 10 Fragen aus <b>Fix positiv</b> und 10 aus <b>Positiv und mehr</b>, gemischt und ohne Duplikate. Die Auswahl wird bei jedem Start erneuert.</p><p><b>Bisheriger Bestwert:</b> '+bossBest()+' %</p><p>Ab 80 % erhältst du die erste Boss-Stufe. Mit 100 % wird der Prestige-Titel <b>Professor Pilhar</b> dauerhaft freigeschaltet.</p>'+button("bossStart","Neuen Versuch starten","","primary")+'</section>';
 if(boss.finished){
  return title("Bosskampf-Auswertung",boss.score+" / 20 richtig · "+(boss.score*5)+" % · Bestwert "+bossBest()+" %")+
   '<div class="boss-result card"><h2>'+(boss.score===20?"🏆 Professor Pilhar freigeschaltet!":boss.score>=16?"✓ 80-%-Stufe geschafft!":"Weiterlernen lohnt sich.")+'</h2>'+progress(boss.score,20)+'<div class="row">'+button("bossStart","Neue 20 Fragen","","primary")+button("nav","Zur Lernakademie","academy")+'</div></div>'+
   '<div class="review-list scroll-list">'+boss.questions.map((id,i)=>{const q=questionMap.get(id),ok=boss.answers[id]===q.answer;return '<details class="card"><summary>'+(ok?"✓":"✗")+' '+(i+1)+'. '+esc(q.q)+'</summary><p>Deine Antwort: '+esc(boss.answers[id]||"Keine")+'</p><p><b>Richtig: '+esc(q.answer)+'</b></p><p>'+esc(q.why)+'</p></details>'}).join("")+'</div>';
 }
 const q=questionMap.get(boss.questions[boss.index]),chosen=boss.answers[q.id],answered=Object.keys(boss.answers).length;
 return title("Theorie-Bosskampf","Frage "+(boss.index+1)+" / 20 · "+answered+" Antworten erfasst · keine Lösungen vor Abgabe")+
 '<div class="quiz-layout"><section class="card question-panel"><div class="row spread"><span class="pill">Prüfungssimulation</span><small>Bestwert '+bossBest()+' %</small></div><h2>'+esc(q.q)+'</h2>'+optionsView(q,chosen,false)+
 '<div class="row quiz-actions">'+button("bossPrev","← Zurück")+button("bossNext","Weiter →","","primary")+button("bossFinish","Abgeben ("+answered+"/20)")+'</div></section>'+
 '<aside class="card question-index"><div class="row spread"><b>Fragen-Navigation</b><small>'+answered+'/20 beantwortet</small></div>'+progress(answered,20)+'<div class="question-grid scroll-list">'+boss.questions.map((id,i)=>button("bossJump",String(i+1),String(i),(i===boss.index?"active ":"")+(boss.answers[id]?"done":""))).join("")+'</div><p class="muted">80 % = mindestens 16 richtige Antworten; 100 % = 20 von 20.</p></aside></div>';
}
function renderSources(){
 return title("Quellen","Ausschließlich die fünf Unterrichts-PowerPoints · WMC4 · Manfred Pilhar")+
 '<section class="card"><h2>Verbindliche Stoffgrundlage</h2><ol class="source-list">'+[
 "Theorie 01: Komponentenkommunikation und Angular Signals (21 Seiten)",
 "Theorie 02: Angular Forms – Template-driven, Reactive und Signal Forms (23 Folien)",
 "Theorie 03: HTTP und Backend-Anbindung (23 Folien)",
 "Theorie 04: Routing und Authentifizierung (33 Folien)",
 "Theorie 05: Software Testing und Code Smells (35 Folien)"
 ].map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol><p>Diese Lernwelt ist eine reine Theorie-Wiederholung: keine praktischen Code-Lücken, keine alten Labs und keine Aufgaben aus früheren praktischen Arbeiten.</p></section>';
}
function render(){
 document.querySelector("#crumb").textContent=labels[page];
 document.querySelectorAll("[data-nav]").forEach(b=>{b.classList.toggle("active",b.dataset.nav===page);if(b.dataset.nav===page)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 if(renderedPage==="academy"||renderedPage==="quiz"||renderedPage==="boss"){
  for(const el of main.querySelectorAll(".scroll-list")) if(el.dataset.scrollKey)scrollPositions[el.dataset.scrollKey]=el.scrollTop;
 }
 renderedPage=page;
 main.dataset.page=page;
 main.innerHTML=({home:renderHome,academy:renderAcademy,quiz:renderQuiz,boss:renderBoss,sources:renderSources})[page]();
 const head=document.createElement("div");head.className="page-head";
 for(const selector of [":scope > .page-title",":scope > .arena-select"]){const el=main.querySelector(selector);if(el)head.append(el)}
 const body=document.createElement("div");body.className="page-body";
 while(main.firstChild)body.append(main.firstChild);
 if(head.childElementCount)main.append(head);
 main.append(body);
 main.querySelectorAll(".scroll-list").forEach((el,i)=>{el.dataset.scrollKey=page+":"+i;if(Object.hasOwn(scrollPositions,el.dataset.scrollKey))el.scrollTop=scrollPositions[el.dataset.scrollKey]});
}
document.querySelector("#menu")?.addEventListener("click",()=>{const open=sidebar.classList.toggle("open");document.querySelector("#menu").setAttribute("aria-expanded",String(open))});
document.addEventListener("click",event=>{
 const element=event.target.closest("button");if(!element)return;
 if(element.dataset.nav){navigate(element.dataset.nav);return}
 const a=element.dataset.action,v=element.dataset.value;
 if(!a)return;
 switch(a){
  case "nav":navigate(v);return;
  case "statNav":
   if(v==="quiz:core"||v==="quiz:plus"){arenaId=v.slice(5);navigate("quiz");}
   else navigate(v);
   return;
  case "lesson":lessonId=v;break;
  case "lessonDone":
   if(D.lessons.some(l=>l.id===v)&&save.courseDone[v]!==true){save.courseDone[v]=true;reward("lesson:"+v,35,50);persist();}
   break;
  case "lessonNext":lessonId=D.lessons[(D.lessons.findIndex(l=>l.id===lessonId)+1)%D.lessons.length].id;break;
  case "arena":arenaId=v;optionKey="";break;
  case "answer":{
   if(page==="boss"&&boss&&!boss.finished){const id=boss.questions[boss.index];boss.answers[id]=v;}
   else if(page==="quiz"){
    const q=activeArena().questions[index[arenaId]];
    if(answers[q.id]===q.answer)return;
    answers[q.id]=v;
    if(v===q.answer&&save.solved[q.id]!==true){
     save.solved[q.id]=true;
     reward("quiz:"+q.id,18,12);persist();
     document.dispatchEvent(new Event("studyverse-correct-answer"));
    }
   }
   break;
  }
  case "quizPrev":index[arenaId]=Math.max(0,index[arenaId]-1);break;
  case "quizNext":index[arenaId]=Math.min(39,index[arenaId]+1);break;
  case "quizJump":index[arenaId]=Number(v);optionKey="";break;
  case "bossStart":startBoss();return;
  case "bossPrev":boss.index=Math.max(0,boss.index-1);break;
  case "bossNext":boss.index=Math.min(19,boss.index+1);break;
  case "bossJump":boss.index=Number(v);optionKey="";break;
  case "bossFinish":finishBoss();return;
  case "noop":return;
  default:return;
 }
 render();
});
navigate(location.hash==="#boss"?"boss":location.hash==="#quiz"?"quiz":"home");
void hydrateCloudProgress();
window.addEventListener('offline',()=>{cloudLabel.textContent='⚠ Offline – lokal gespeichert';});
window.addEventListener('online',()=>{if(!cloudReady)void hydrateCloudProgress();else window.studyverseCloudTouch?.();});
})();