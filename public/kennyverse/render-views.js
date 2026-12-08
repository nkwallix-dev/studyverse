/* Presentation only. Existing quiz/boss markup and artwork retained. */
(function(root){
 'use strict';
 function create({safe,DAILY,rewards,gameplay}){
 const KENNY_PORTRAIT='<span class="kenny-visual"><img src="../kenny/skins/kenny-'+(root.STUDYVERSE_KENNY_STYLE?.current?.()||'blue')+'-portrait.png" alt="Kenny der Raptor"></span>';
 const URZEIT_BANNER='<div class="kenny-prehistoric-banner" aria-hidden="true"><span class="kenny-banner-sun"></span><span class="kenny-banner-mountain mountain-left"></span><span class="kenny-banner-mountain mountain-right"></span><span class="kenny-banner-volcano"><i></i></span><span class="kenny-banner-lava"></span><span class="kenny-banner-ground"></span><span class="kenny-banner-fern fern-left">🌿</span><span class="kenny-banner-fern fern-right">🌿</span></div>';

 function progressBar(n,total){return '<div class="bar"><i style="width:'+Math.round(n/total*100)+'%"></i></div>'}
function stats(){
 const d=rewards.status(),quiz=d.quiz;
 return '<div class="stats"><div class="stat"><small>⚡ TAGESQUIZ</small><b>'+quiz+'/20</b><small>Richtige einzigartige Fragen vergütet</small>'+progressBar(quiz,20)+'</div><div class="stat"><small>🪙 HEUTE NOCH MÖGLICH</small><b>'+d.remaining+' TT</b><small>Maximal 300 TT pro Tag</small></div><div class="stat"><small>👾 BOSS-TAGESBONUS</small><b>'+(d.bossPaid?'✓ Erledigt':'100 TT')+'</b><small>Einmal täglich bei mindestens 70 %</small></div></div>';
}
function startScreen(){
 const d=rewards.status(),next=d.quiz<20?'Forschungsquiz starten':!d.bossPaid?'Expeditionsboss starten':'Missionen ansehen',action=d.quiz<20?'quiz':!d.bossPaid?'boss':'missions';
 return '<div class="kenny-screen kenny-home-screen">'+
 '<div class="hero"><div><div class="eyebrow">🦖 KENNYVERSE · DEINE SPIELWELT</div>'+
 '<h1>Mit Kenny<br><span>Wissen entdecken.</span></h1>'+
 '<p>Entdecke mit Kenny Chemie und Data Science, beantworte 20 Fragen und besiege den Expeditionsboss. Verdiene täglich bis zu 300 TastyTokens.</p>'+
 '<div class="actions"><button class="btn" data-action="'+action+'">'+next+'</button><button class="btn secondary" data-action="missions">Missionen</button><button class="btn secondary" data-action="expeditions">Expeditionen</button></div></div>'+
 '<div class="hero-icon">'+KENNY_PORTRAIT+'</div>'+URZEIT_BANNER+'</div>'+
 stats()+
 '<div class="kenny-home-footnote">🌋 Kennys Urzeit-Expedition · 20 vergütete Quizfragen · einmaliger Bossbonus ab 70 % · gemeinsames Tageslimit von 300 TT</div>'+
 '</div>';
}
function questionScreen(session,mode){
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
function resultScreen(session,mode){
 const percent=Math.round(100*session.score/session.questions.length);
 return '<div class="kenny-screen kenny-result-screen">'+
 '<div class="card result"><div class="emoji">'+(mode==="boss"?(percent>=70?'👑':'🤖'):'🏅')+'</div>'+
 '<div class="eyebrow">🦖 KENNYVERSE · EXPEDITION BEENDET</div><h1>'+session.score+'/20 <span>richtig</span></h1><h2>'+percent+' %</h2>'+
 '<p>'+(mode==="boss"?(percent>=70?'Boss bestanden! Ab 70 % gibt’s einmal am Tag 100 TT.':'Noch keine 70 %. Trainier weiter, dann zerlegst du den Boss.'):
 'GG! Kenny hat mit dir erfolgreich geforscht. Die Belohnungen sind direkt auf deinem Studyverse-Profil.')+'</p>'+
 '<div class="actions"><button class="btn" data-action="restart">🔁 Nochmal spielen</button><button class="btn secondary" data-action="missions">← Missionen</button><a class="btn secondary" href="../#/companions/kenny">← Zurück zu Begleiter</a></div></div>'+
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

function missionsScreen(getSession){
 const d=rewards.status();
 return '<div class="kenny-screen kenny-group-screen"><header><div class="eyebrow">KENNYVERSE · DAILY</div><h1>Missionen.</h1><p>'+d.remaining+' TT heute noch möglich</p></header>'+stats()+
 '<div class="kenny-activity-grid">'+gameplay.MISSIONS.map(m=>{const s=getSession(m.id),progress=m.id==='quiz'?d.quiz+'/20 vergütete Fragen':d.bossPaid?'Tagesbonus erhalten':'100 TT ab 70 %';return '<article class="card kenny-activity"><span class="activity-symbol">'+m.icon+'</span><h2>'+m.title+'</h2><p>'+progress+'</p><p>'+ (s?s.pos+'/20 Fragen · '+s.score+' richtig':'20 Fragen · Chemie & Data Science')+'</p><button id="'+m.id+'Tab" class="btn" data-action="'+m.id+'">'+(s&&s.pos<20?'Fortsetzen':s?'Ergebnis ansehen':'Starten')+' ↗</button></article>';}).join('')+'</div></div>';
}
function expeditionsScreen(){
 return '<div class="kenny-screen kenny-group-screen"><header><div class="eyebrow">KENNYVERSE · EXPEDITIONEN</div><h1>Expeditionen.</h1></header><div class="kenny-expedition-list">'+gameplay.EXPEDITIONS.filter(e=>e.available).map(e=>'<article class="card kenny-expedition" data-expedition="'+e.id+'"><img src="'+e.artwork+'" alt=""><div><h2>'+e.title+'</h2><p>'+e.description+'</p><div class="actions"><a class="btn kenny-platformer-link" href="'+e.entry+'">Expedition starten ↗</a><a class="btn secondary" href="'+e.tutorial+'">Tutorial ↗</a><button class="btn secondary" data-action="inventory">Skillbaum / Startausrüstung</button></div></div></article>').join('')+'</div><article class="card kenny-lab-preview"><div><strong>🧬 Bernstein-Labor · Coming soon</strong><p>Forschung in Vorbereitung. Kein Bernsteinverbrauch.</p></div><button class="btn secondary" data-action="labor">Vorschau</button></article></div>';
}

 return {startScreen,missionsScreen,expeditionsScreen,questionScreen,resultScreen,laborScreen};
 }
 root.STUDYVERSE_KENNY_RENDER={create};
})(window);
