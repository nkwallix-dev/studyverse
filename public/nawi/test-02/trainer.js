(function(){
'use strict';
const KEY='chemverse_test02_v1',PROFILE='studyverse_profile_v1',BRIDGE='studyverse_trainer_launch_v2',TRAINER='nawi-test-02';
const {lessons,questions,oral,fossilIds,displayOrder}=window.CHEM2_CONTENT;
const {tasks,points,rozTable,bossSlots}=window.CHEM2_MISSIONS;
const Lab=window.CHEM2_LAB;
const lessonMap=new Map(lessons.map(l=>[l.id,l])),questionMap=new Map(questions.map(q=>[q.id,q])),taskMap=new Map(tasks.map(t=>[t.id,t]));
const curriculum=displayOrder.map(id=>lessonMap.get(id));
const fossilSet=new Set(fossilIds),fossilQuestions=questions.filter(q=>fossilSet.has(q.id));
const coreQuestions=questions.filter(q=>q.scope==='core'),coreTasks=tasks.filter(t=>t.scope==='core');
const root=document.getElementById('pages');
function read(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const num=v=>Number.isFinite(v)&&v>=0?v:0;
const profile=read(PROFILE),bridge=read(BRIDGE);
let state={...object(read(KEY))};state.xp=num(state.xp);state.coins=num(state.coins);state.bestBoss=Math.min(100,Math.floor(num(state.bestBoss)));state.solved=object(state.solved);state.earned=object(state.earned);state.courseDone=object(state.courseDone);state.purchased=object(state.purchased);state.learned=object(state.learned);
let active=bridge?.id===TRAINER&&bridge?.saveKey===KEY;
if(!active&&profile&&!bridge){state.coins=num(profile.tokens);state.purchased={...state.purchased,...Object.fromEntries((Array.isArray(profile.inventory)?profile.inventory:[]).map(id=>[id,true]))};try{localStorage.setItem(BRIDGE,JSON.stringify({id:TRAINER,saveKey:KEY,xp:state.xp}));active=true}catch{}}
const el=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const solved=items=>items.filter(t=>state.solved[t.id]===true).length;
const completed=()=>lessons.filter(l=>state.courseDone[l.id]===true).length;
const day=()=>window.STUDYVERSE_DAILY?.today()||new Date().toLocaleDateString('sv-SE');
function save(){if(active){try{localStorage.setItem(KEY,JSON.stringify(state));window.studyverseCloudTouch?.()}catch(e){console.warn('ChemVerse save',e);window.alert('Speichern fehlgeschlagen.');}}top();}
function award(id,xp){if(!active||state.earned[id])return 0;state.earned[id]=day();state.xp+=xp;return xp;}
function rewardSolved(item,xp,daily=false){
 let earned=0,tt=0;if(active){state.solved[item.id]=true;earned=award(item.id,xp);if(daily&&window.STUDYVERSE_DAILY?.claimQuiz('chem2',item.id)){tt=10;state.coins+=tt;}save();document.dispatchEvent(new Event('studyverse-correct-answer'));}
 return {xp:earned,tt};
}
const modes=[
 ['academy','📘','Lernakademie','Stoff lernen, Originalgrafiken verstehen'],
 ['atlas','🗂','Nachschlageatlas','Formeln, Kräfte, ROZ und Prozesse'],
 ['quiz','⚡','Quiz-Arena',questions.length+' Fragen · Themenfilter'],
 ['workshop','✏️','Molekül-Werkstatt','Moleküle zeichnen, Stoffe erkennen'],
 ['aromatics','⬡','Aromaten-Labor','p-Orbitale, Mesomerie und Reaktionen'],
 ['refinery','🛢','Raffinerie-Labor','Turm beschriften, Rohöl verarbeiten'],
 ['graph','📈','Oktanzahl-Labor','Originaldiagramm, Isomere, Reformieren'],
 ['properties','⚗','Stofflabor','Siedepunkte, Löslichkeit & virtuelle Versuche'],
 ['oral','🎙','Stundenwiederholung','Offene Fragen laut beantworten'],
 ['boss','👹','Bosskampf','16 Aufgaben aus dem gesamten Kernstoff']
];
const titleByPage={home:'Kommandozentrale',sources:'Quellen',...Object.fromEntries(modes.map(([id,,name])=>[id,name]))};
const filters=[['core','Gesamter Teststoff'],['basis','Grundlagen & Löslichkeit'],['arom','Aromaten'],['oil','Erdöl & Treibstoffe'],['fg','Funktionelle Gruppen'],['prop','Stoffeigenschaften & Versuche'],['fossil','Alte Erdöl-Stundenwiederholung · Titel'],['bonus','Zusatzwissen']];
const labPages=new Set(['workshop','aromatics','refinery','graph','properties']);
let page='home',lesson=0,quizFilter='core',queue=[],qi=0,current=null,order=[],result=null,oralSize=3,oralFilter='core',oralQueue=[],oi=0,oralShown=false,oralMarks=[],graphFocus=0;
const labState={};let bossRun=null;
function top(){const crumb=el('crumbText');if(crumb)crumb.textContent=titleByPage[page]||titleByPage.home;}
function button(label,action,cls='secondary',disabled=false){return '<button type="button" class="btn '+cls+'" data-action="'+action+'"'+(disabled?' disabled':'')+'>'+label+'</button>'}
function bar(n,total){return '<div class="bar" role="progressbar" aria-valuenow="'+n+'" aria-valuemax="'+total+'"><span style="width:'+Math.min(100,total?100*n/total:0)+'%"></span></div>'}
function head(k,title,sub){return '<div class="page-heading"><div class="eyebrow">'+k+'</div><h1>'+title+'</h1><p>'+sub+'</p></div>'}
function options(items,value){return items.map(([id,name])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(name)+'</option>').join('');}
function image(file,caption){return '<figure class="lesson-figure"><img src="assets/'+esc(file)+'" alt="'+esc(caption)+'" class="source-image" loading="eager"><figcaption>'+esc(caption)+'</figcaption><a href="assets/'+esc(file)+'" target="_blank" rel="noopener">Grafik vergrößern ↗</a></figure>'}
function courseGroup(l){return l.id.startsWith('basis')?'Grundlagen':l.id.startsWith('arom')?'Aromaten':l.id.startsWith('erdoel')?'Erdöl & Treibstoffe':l.id.startsWith('fg')?'Funktionelle Gruppen':'Eigenschaften & Versuche';}
function titleProgress(){
 const n=solved(fossilQuestions);
 return '<div class="panel compact-goal"><div class="goal-icon">🛢</div><div><h3>Fossiler Chemiker</h3><p>Die 37 ursprünglichen Erdöl-Fragen – unverändertes Lernziel.</p>'+bar(n,fossilQuestions.length)+'<b>'+n+' / '+fossilQuestions.length+'</b> · '+(n===fossilQuestions.length?'<span class="reward-note">Freigeschaltet! Titel in Studyverse annehmen.</span>':'noch '+(fossilQuestions.length-n)+' offen')+'</div>'+button('Erdöl-Fragen','fossil','secondary')+'</div>';
}
function nextStudy(){
 const idx=curriculum.findIndex(l=>!state.courseDone[l.id]);if(idx>=0)return ['Weiterlernen','study:'+idx];
 const task=coreTasks.find(t=>!state.solved[t.id]);if(task)return ['Offene Mission','mission:'+task.id];
 const q=coreQuestions.find(t=>!state.solved[t.id]);if(q)return ['Offene Quizfragen','page:quiz'];
 return ['Bosskampf starten','page:boss'];
}
function home(){
 const next=nextStudy(),taskCount=solved(coreTasks),quizCount=solved(coreQuestions);
 return '<section class="hero chem-hero"><div class="hero-content">'+head('ChemVerse · 2. Test · 21.12.2026','Organische Chemie','Aromaten, Erdöl, funktionelle Gruppen, Stoffeigenschaften und Reaktionen. Lerne anhand der Originalgrafiken und trainiere dann im Labor.')+button(next[0],next[1],'primary')+' '+button('Bosskampf','page:boss')+'</div><div class="hero-molecule" aria-hidden="true">'+window.CHEM2_MOLECULE.svg(window.CHEM2_MOLECULE.parse('C1=CC=CC=C1'),{skeleton:true})+'</div></section>'+(!active?'<p class="note">Vorschau ohne Belohnungen. Starte Test 2 über Studyverse, um XP, TT und Fortschritt zu speichern.</p>':'')+
 '<div class="stats chem-stats"><div class="stat"><b>'+completed()+'/'+lessons.length+'</b>Lektionen'+bar(completed(),lessons.length)+'</div><div class="stat"><b>'+quizCount+'/'+coreQuestions.length+'</b>Quizfragen (Kern)'+bar(quizCount,coreQuestions.length)+'</div><div class="stat"><b>'+taskCount+'/'+coreTasks.length+'</b>Labormissionen'+bar(taskCount,coreTasks.length)+'</div><div class="stat"><b>'+state.bestBoss+'%</b>Boss-Bestwert'+bar(state.bestBoss,100)+'</div></div><div class="grid mode-grid">'+modes.filter(v=>v[0]!=='boss').map(([id,ico,title,sub])=>'<button class="panel card-button mode-card" data-action="page:'+id+'"><span class="mode-icon">'+ico+'</span><div><h3>'+title+'</h3><p>'+sub+'</p></div><span class="mode-arrow">↗</span></button>').join('')+'</div><div class="space">'+titleProgress()+'</div>';
}
function academy(){
 const l=curriculum[lesson],groups=Object.groupBy(curriculum,courseGroup);
 return head('Lernakademie','Dein Stoff','Lies die Erklärung, fasse sie laut zusammen und hake die Lektion ab.')+'<div class="academy-layout"><aside class="panel lesson-list-frame"><div class="lesson-list">'+Object.entries(groups).map(([group,items])=>'<div class="lesson-group">'+esc(group)+'</div>'+items.map(v=>{const i=curriculum.indexOf(v);return '<button data-action="lesson:'+i+'" class="'+(i===lesson?'active':'')+'">'+(state.courseDone[v.id]?'✓ ':String(i+1).padStart(2,'0')+' · ')+esc(v.title)+'</button>';}).join('')).join('')+'</div></aside><article class="lesson-card"><div class="eyebrow">Lektion '+(lesson+1)+' / '+lessons.length+'</div><h2>'+esc(l.title)+'</h2>'+l.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+((l.figures||[]).length?'<div class="figure-grid">'+l.figures.map(f=>image(f.file,f.caption)).join('')+'</div>':'')+'<div class="note"><b>Merksatz</b><p>'+esc(l.memory)+'</p></div><div class="source">Quelle: '+esc(l.source)+'</div><div class="btnrow">'+button('← Zurück','lesson:'+(lesson-1),'secondary',lesson===0)+button(state.courseDone[l.id]?'✓ Abgeschlossen':'Als gelernt markieren · +20 XP','complete','primary',!active||!!state.courseDone[l.id])+button('Weiter →','lesson:'+(lesson+1),'secondary',lesson===lessons.length-1)+button('Im Labor üben','page:'+l.lab)+'</div></article></div>';
}
function atlas(){
 const classes=[['Alkohol','R–OH','Ethanol · CH₃CH₂OH','-ol'],['Ether','R–O–R′','Diethylether · CH₃CH₂OCH₂CH₃','…ether'],['Aldehyd','R–CHO','Propanal · CH₃CH₂CHO','-al'],['Keton','R–CO–R′','Propanon · CH₃COCH₃','-on'],['Carbonsäure','R–COOH','Ethansäure · CH₃COOH','-säure'],['Ester','R–COO–R′','Ethansäuremethylester · CH₃COOCH₃','…säure…ester']];
 return head('Nachschlageatlas','Spickzettel','Die wichtigsten Strukturen und Zusammenhänge für Test 2.')+
 '<div class="grid atlas-grid"><section class="panel"><h2>C-Stämme 1–10</h2><div class="stem-grid">'+['Meth','Eth','Prop','But','Pent','Hex','Hept','Oct','Non','Dec'].map((n,i)=>'<div><b>'+(i+1)+'</b><span>'+n+'-</span></div>').join('')+'</div><p>Jede unbeschriftete Ecke und jedes Ende einer Gerüstformel entspricht einem C.</p></section><section class="panel"><h2>Polarität und Kräfte</h2><p><b>VdW:</b> alle Moleküle. <b>Dipol-Dipol:</b> polare Moleküle. <b>H-Brücken:</b> Donor H gebunden an O/N/F + Akzeptor.</p><div class="note">Pentan &lt; Butanal &lt; Butan-1-ol &lt; Propansäure (ähnliche Massen).</div><p>Polar → typischerweise hydrophil/lipophob; unpolar → hydrophob/lipophil.</p></section><section class="panel atlas-wide"><h2>Funktionelle Gruppen</h2><div class="table-wrap"><table class="data-table atlas-table"><thead><tr><th>Klasse</th><th>Gruppe</th><th>Beispiel</th><th>Namen</th></tr></thead><tbody>'+classes.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section><section class="panel"><h2>Benzen und Mesomerie</h2>'+image('benzol-orbitale-original.png','Original: p-Orbitale und π-Wolke (Mitte/rechts)')+'<p>C₆H₆ · 6 p-Orbitale · 6 π-Elektronen · Bindungsordnung ca. 1,5. Benzen: Substitution; Alkene: Addition.</p></section><section class="panel"><h2>Vanillin</h2>'+image('vanillin-arbeitsblatt.png','4-Hydroxy-3-methoxybenzaldehyd')+'<p>8 C · CHO an 1 · OCH₃ an 3 · OH an 4.</p></section><section class="panel"><h2>Rektifikation</h2>'+image('rektifikation-original.png','Original Folie 7')+'<p>Oben kühl, unten heiß. Rücklauf verbessert die Trennschärfe. Druck ↓ → Siedetemperatur ↓.</p></section><section class="panel"><h2>Treibstoffe & ROZ</h2>'+image('../roz-original.png','Original Folie 16')+'<p>Benzin C₅–C₁₀ · ROZ = Klopffestigkeit. Diesel C₁₀–C₂₂ · CZ = Zündwilligkeit. Größere unverzweigte Kette → eher niedrigere ROZ; Verzweigung → eher höhere ROZ.</p></section><section class="panel atlas-wide"><h2>Reaktionen</h2><div class="atlas-reactions"><div><b>Cracken</b><p>C₇H₁₆ → C₃H₈ + C₄H₈</p></div><div><b>Cyclisierung</b><p>C₆H₁₄ → C₆H₁₂ + H₂</p></div><div><b>Dehydrierung</b><p>C₆H₁₂ → C₆H₆ + 3 H₂</p></div><div><b>Benzen-Bromierung</b><p>C₆H₆ + Br₂ → C₆H₅Br + HBr</p></div><div><b>Tollens</b><p>Aldehyd oxidiert; Ag⁺ → Ag (Silberspiegel)</p></div><div><b>Veresterung</b><p>CH₃COOH + CH₃CH₂OH ⇌ CH₃COOCH₂CH₃ + H₂O</p></div></div></section></div>';
}
function filteredQuiz(){
 return questions.filter(q=>{
  if(quizFilter==='fossil')return fossilSet.has(q.id);
  if(quizFilter==='bonus')return q.scope==='bonus';
  if(q.scope!=='core')return false;
  if(quizFilter==='core')return true;
  if(quizFilter==='oil')return q.category.startsWith('erdoel');
  return q.category===quizFilter;
 });
}
function startQuiz(mode){
 const pool=filteredQuiz();queue=Lab.shuffle(mode==='open'?pool.filter(q=>!state.solved[q.id]):pool);qi=0;nextQuestion();
}
function nextQuestion(){current=queue[qi]||null;order=current?Lab.shuffle(current.choices.map((_,i)=>i)):[];result=null;}
function quiz(){
 const pool=filteredQuiz(),n=solved(pool);
 let out=head('Quiz-Arena','Wissen checken','Quizfragen richtig lösen: einmalig 15 XP. Bis zu 20 unterschiedliche richtige Quizfragen pro Tag in den unterstützten Lernwelten bringen zusätzlich je 10 TT.');
 out+='<div class="panel quest-controls"><div class="control-line"><label>Thema <select id="quiz-filter">'+options(filters,quizFilter)+'</select></label><div class="btnrow">'+button('Offene Fragen','start:open','primary')+button('Alle wiederholen','start:all')+'</div></div>'+bar(n,pool.length)+'<b>'+n+' / '+pool.length+'</b> richtig gelöst</div>';
 if(!current)return out+'<div class="panel space"><h2>'+(n===pool.length?'Alle Fragen gemeistert!':'Wähle einen Quizmodus')+'</h2><p>'+(n===pool.length?'Wiederhole den Stoff oder wähle ein anderes Thema.':'Starte mit den noch offenen Fragen.')+'</p></div>'+(quizFilter==='fossil'?'<div class="space">'+titleProgress()+'</div>':'');
 const l=lessonMap.get(current.lessonId)||lessons[current.lesson-1];
 return out+'<article class="question-card space"><div class="eyebrow">Frage '+(qi+1)+' / '+queue.length+' · '+esc(l.title)+(current.scope==='bonus'?' · Zusatzwissen':'')+'</div><h2>'+esc(current.question)+'</h2><div class="answers">'+order.map((idx,i)=>'<button data-action="answer:'+idx+'" '+(result?'disabled ':'')+'class="'+(result&&idx===current.answer?'right':result&&idx===result.index?'wrong':'')+'">'+String.fromCharCode(65+i)+'. '+esc(current.choices[idx])+'</button>').join('')+'</div>'+(result?'<div class="feedback '+(result.right?'good':'bad')+'" role="status"><b>'+(result.right?'✓ Richtig':'Noch nicht richtig')+'</b><p>'+esc(current.explanation)+'</p>'+(result.xp||result.tt?'<b>+'+result.xp+' XP · +'+result.tt+' TT</b>':'')+'</div>'+button(qi+1<queue.length?'Nächste Frage →':'Runde beenden','next','primary'):'')+'<div class="source">Quelle: '+esc(current.source||l.source)+'</div></article>';
}
const labs={
 workshop:{intro:'Zeichne echte chemische Verknüpfungen, erkenne Stoffklassen und markiere funktionelle Gruppen.',groups:[['all','Alle'],['molecule','Zeichnen'],['name','Namen-Duell'],['detect','Molekül-Detektiv'],['free','Freies Labor']]},
 aromatics:{intro:'Erkläre die p-Orbitale, Mesomerie und Reaktionen am Benzol. Baue aromatische Ringstrukturen.',groups:[['all','Alle'],['molecule','Ringstrukturen'],['theory','Orbitale & Reaktionen']]},
 refinery:{intro:'Beschrifte den Rektifikationsturm, ordne Verwendungen zu und bilanziere thermisches Cracken.',groups:[['all','Alle'],['tower','Rektifikation'],['process','Entstehung & Motor'],['reaction','Reaktionen']]},
 graph:{intro:'Arbeite mit der originalen ROZ-Grafik. Vergleiche Strukturisomere und baue Reformierprodukte.',groups:[['all','Alle'],['chart','Diagramm'],['molecule','Isomere & Bauaufgaben'],['reform','Reformieren']]},
 properties:{intro:'Ordne Kräfte, sortiere Siedepunkte und führe qualitative virtuelle Versuche aus.',groups:[['all','Alle'],['forces','Kräfte & Siedepunkte'],['sol','Löslichkeit'],['experiment','Versuche'],['bonus','Transfer']]}
};
function groupMatches(t,group){
 if(group==='all')return true;
 if(group==='molecule')return t.type==='molecule';
 if(group==='name')return t.id.startsWith('name-');
 if(group==='detect')return t.id.startsWith('det-');
 if(group==='theory')return t.type!=='molecule';
 if(group==='tower')return t.id.startsWith('tower-');
 if(group==='process')return t.id.startsWith('oil-');
 if(group==='reaction')return t.id.startsWith('rx-');
 if(group==='chart')return t.id.startsWith('roz-');
 if(group==='reform')return t.id.startsWith('reform-');
 if(group==='forces')return /^prop-(force|boil)/.test(t.id);
 if(group==='sol')return t.id.startsWith('prop-sol');
 if(group==='experiment')return /^prop-(brom|toll)/.test(t.id);
 if(group==='bonus')return t.scope==='bonus';
 return false;
}
function getLab(p){
 if(!labState[p]){const first=tasks.find(t=>t.lab===p);labState[p]={group:'all',s:Lab.session(first),onlyOpen:false};}
 return labState[p];
}
function labPool(p){
 const l=getLab(p);return tasks.filter(t=>t.lab===p&&groupMatches(t,l.group)&&(!l.onlyOpen||!state.solved[t.id]));
}
function chooseTask(id){
 const t=taskMap.get(id);if(!t)return;
 const l=getLab(t.lab);l.group='all';l.onlyOpen=false;l.s=Lab.session(t);go(t.lab);
}
function pickOpen(p,step=0){
 const l=getLab(p),pool=labPool(p);if(!pool.length){l.s=null;return;}
 const index=pool.findIndex(t=>t.id===l.s?.m.id),target=index<0?0:(index+step+pool.length)%pool.length;l.s=Lab.session(pool[target]);
}
function graphReference(){
 return '<details class="panel graphic-reference"><summary>Originaldiagramm und Folientabelle ansehen</summary><div class="graph-layout space"><div><img class="graph-img" src="roz-original.png" alt="Originaltrend der Unterrichtsgrafik: ROZ gegen Zündtemperatur"><label class="match-label"><span>Datenpunkt ansehen</span><select id="graph-point">'+points.map((r,i)=>'<option value="'+i+'"'+(i===graphFocus?' selected':'')+'>'+esc(r[0])+'</option>').join('')+'</select></label><div class="note">Zündtemperatur ca. '+points[graphFocus][3]+' °C · ROZ ca. '+points[graphFocus][4]+'</div></div><div><h3>Werte der Folientabelle</h3><table class="data-table"><thead><tr><th>Stoff</th><th>ROZ</th></tr></thead><tbody>'+rozTable.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+r[1]+'</td></tr>').join('')+'</tbody></table><p class="source">Bei Ethanol und Cyclohexan unterscheiden sich Tabelle und Diagramm. In Ableseaufgaben gilt jeweils die genannte Darstellung.</p></div></div></details>';
}
function labPage(p){
 const l=getLab(p),spec=labs[p],all=tasks.filter(t=>t.lab===p),pool=labPool(p);
 const free=l.group==='free',s=l.s;
 let out=head(titleByPage[p],titleByPage[p],spec.intro)+'<div class="panel quest-controls"><div class="lab-tabs">'+spec.groups.map(([id,name])=>button(name,'lab-group:'+id,id===l.group?'primary':'secondary')).join('')+'</div>'+bar(solved(all),all.length)+'<div class="control-line"><b>'+solved(all)+' / '+all.length+' Missionen gelöst</b>'+(!free?button(l.onlyOpen?'✓ Nur offene':'Nur offene','lab-open'): '')+'</div>'+
 (!free&&pool.length?'<label class="mission-picker"><span>Mission</span><select id="lab-task">'+pool.map(t=>'<option value="'+t.id+'"'+(s?.m.id===t.id?' selected':'')+'>'+(state.solved[t.id]?'✓ ':'')+esc(t.title)+(t.scope==='bonus'?' · Zusatz':'')+'</option>').join('')+'</select></label>':'')+'</div>';
 if(!s)return out+'<section class="panel space"><h2>Alle Missionen dieses Filters gelöst!</h2><p>Du kannst sie jederzeit wiederholen.</p>'+button('Alle anzeigen','lab-open','primary')+'</section>';
 out+='<article class="question-card space lab-card"><div class="control-line"><div class="eyebrow">'+(free?'Freies Labor · ohne Belohnung':esc(s.m.title))+'</div>'+(!free?'<span class="mission-status '+(state.solved[s.m.id]?'done':'')+'">'+(state.solved[s.m.id]?'✓ Gelöst':s.m.scope==='bonus'?'Zusatzwissen':'+25 XP')+'</span>':'')+'</div>'+
 Lab.render(s)+
 (s.result?'<div class="feedback '+(s.result.right?'good':'bad')+'" role="status"><b>'+(s.result.right?'✓ Richtig!':'Noch nicht richtig')+'</b><p>'+esc(s.result.right?(free?'Valenzen und Verbindungen sind formal gültig. Keine vollständige Stabilitätsprüfung.':s.m.explanation):s.result.feedback||s.m.explanation)+'</p>'+(!s.result.right&&!free?'<p><b>Lösung:</b> '+esc(Lab.answerText(s.m))+'</p>':'')+(s.result.right&&s.result.xp?'<b>+'+s.result.xp+' XP</b>':'')+'</div>':'')+
 '<div class="btnrow">'+(!free?button('← Vorherige','lab-prev','secondary'):'')+(!s.result?button(free?'Struktur prüfen':'Antwort prüfen','lab-check','primary',!Lab.ready(s)):button('Erneut versuchen','lab-retry','primary'))+(!free?button('Nächste Mission →','lab-next','secondary'):'')+'</div></article>';
 if(p==='graph')out+=graphReference();
 if(p==='refinery')out+='<details class="panel space graphic-reference"><summary>Originaler Rektifikationsturm aus dem Unterricht</summary>'+image('rektifikation-original.png','Folie 7 · Temperaturmarken der Kolonne')+'</details>';
 if(p==='aromatics')out+='<details class="panel space graphic-reference"><summary>Originale Benzol-Orbitalgrafik</summary>'+image('benzol-orbitale-original.png','Mitte und rechts sind prüfungsrelevant; das linke σ-sp²-Panel ist Zusatz.')+'</details>';
 return out;
}
function startOral(){const pool=oral.filter(o=>oralFilter==='fossil'?o.category==='erdoel':o.scope!=='bonus'&&(oralFilter==='core'||o.category===oralFilter));oralQueue=Lab.shuffle(pool).slice(0,oralSize);oi=0;oralShown=false;oralMarks=[];}
function oralPage(){
 let out=head('Mündliche Stundenwiederholung','Professor-Modus','Antworte laut, kontrolliere dich selbst. Diese Selbsteinschätzung gibt keine Quiz-XP oder TT.');
 out+='<div class="panel control-line"><label>Thema <select id="oral-filter">'+options([['core','Ganzer Teststoff'],['fossil','Erdöl-Stundenwiederholung'],['arom','Aromaten'],['fg','Funktionelle Gruppen'],['prop','Versuche / Kräfte'],['basis','Grundlagen']],oralFilter)+'</select></label><label>Anzahl der Fragen <select id="oral-count">'+[1,2,3,5].map(n=>'<option value="'+n+'" '+(n===oralSize?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+button('Neue Runde','oral-start','primary')+'</div>';
 if(!oralQueue.length)return out;
 if(oi>=oralQueue.length)return out+'<div class="panel space"><h2>Runde abgeschlossen</h2><p>'+oralMarks.filter(x=>x===2).length+' vollständig · '+oralMarks.filter(x=>x===1).length+' teilweise · '+oralMarks.filter(x=>x===0).length+' offen</p></div>';
 const o=oralQueue[oi];return out+'<article class="question-card space"><div class="eyebrow">Frage '+(oi+1)+' / '+oralQueue.length+'</div><h2>'+esc(o.question)+'</h2><p>Erkläre in eigenen Worten, als würdest du vor dem Professor stehen.</p>'+(oralShown?'<div class="oral-answer"><b>Musterantwort</b><p>'+esc(o.answer)+'</p><details class="note"><summary>Mögliche Nachfrage</summary>'+esc(o.followup)+'</details><div class="btnrow">'+button('Nicht gewusst','oral-mark:0')+button('Teilweise','oral-mark:1')+button('Gewusst','oral-mark:2','primary')+'</div></div>':button('Musterantwort anzeigen','oral-reveal','primary'))+'</article>';
}
function bossEligible(id){
 const t=taskMap.get(id);if(t)return t.scope==='core';
 const q=questionMap.get(id);return q?.scope==='core'&&(!window.STUDYVERSE_IS_EXAM_QUESTION||window.STUDYVERSE_IS_EXAM_QUESTION(q));
}
function startBoss(){
 const chosen=[];
 for(const slot of bossSlots){const ids=Lab.shuffle(slot.filter(id=>!chosen.includes(id)&&bossEligible(id)));if(!ids.length)throw Error('Boss-Pool unvollständig');chosen.push(ids[0]);}
 bossRun={chosen,index:0,results:[],done:false,tt:0,xp:0};
 bossRun.s=Lab.session(taskMap.get(chosen[0])||Lab.taskForQuiz(questionMap.get(chosen[0])));
}
function bossSubmit(){
 const b=bossRun,s=b?.s;if(!b||b.done||s.result||!Lab.ready(s))return;
 const right=Lab.evaluate(s);s.result={right};b.results.push({id:s.m.id,title:s.m.title,question:s.m.question,right,answer:Lab.answerText(s.m),explanation:s.m.explanation,lab:s.m.lab});
 if(b.index+1===b.chosen.length){
  b.done=true;const correct=b.results.filter(r=>r.right).length;b.percent=Math.floor(100*correct/b.chosen.length);
  if(active){state.bestBoss=Math.max(state.bestBoss,b.percent);state.bossRuns=num(state.bossRuns)+1;
   if(b.percent>=70&&window.STUDYVERSE_DAILY?.claimBoss()){b.tt=100;state.coins+=100;}
   if(b.percent===100)b.xp=award('boss100',40);save();}
  return;
 }
 b.index++;const id=b.chosen[b.index];b.s=Lab.session(taskMap.get(id)||Lab.taskForQuiz(questionMap.get(id)));
}
function boss(){
 if(!bossRun)return head('Endgame','Bosskampf','16 bewertete Aufgaben mit verpflichtender Turm-, ROZ-, Struktur- und Stofflabor-Aufgabe. Das Ergebnis zählt zur Prüfungsvorbereitung.')+'<div class="panel boss-intro"><div class="boss-symbol" aria-hidden="true">⬡</div><div><h2>Organische Chemie: die Prüfungssimulation</h2><p>Keine Zwischenlösungen. Pro vollständig richtiger Aufgabe ein Punkt. Ab 70 % (mind. 12/16) einmal täglich 100 TT über den gemeinsamen Tagesboss. Dein Bestwert: <b>'+state.bestBoss+'%</b>.</p>'+button('Bosskampf starten','boss-start','primary')+'</div></div>';
 const b=bossRun;
 if(b.done){
  const n=b.results.filter(r=>r.right).length;
  return head('Endgame','Bosskampf abgeschlossen',n+' / '+b.chosen.length+' richtig · '+b.percent+'%')+'<div class="panel boss-score"><b>'+b.percent+'%</b>'+bar(n,b.chosen.length)+'<p>Bestwert '+state.bestBoss+'%'+(b.tt?' · +'+b.tt+' TT':'')+(b.xp?' · +'+b.xp+' XP':'')+'</p><div class="btnrow">'+button('Neuen Boss starten','boss-start','primary')+button('Zur Übersicht','page:home')+'</div></div><section class="panel space"><h2>Auswertung</h2>'+b.results.map((r,i)=>'<details class="result-row '+(r.right?'right':'wrong')+'" '+(!r.right?'open':'')+'><summary><b>'+(i+1)+'. '+(r.right?'✓':'×')+' '+esc(r.question||r.title)+'</b></summary><p><b>Lösung:</b> '+esc(r.answer)+'</p><p>'+esc(r.explanation)+'</p>'+(!r.right?button('Diese Aufgabe üben','review:'+r.id):'')+'</details>').join('')+'</section>';
 }
 return head('Endgame · Prüfungssimulation','Aufgabe '+(b.index+1)+' / '+b.chosen.length,'Finde die Lösung selbst. Erst nach der letzten Aufgabe folgt die Auswertung.')+'<div class="panel">'+bar(b.index,b.chosen.length)+'<div class="control-line"><span>'+b.index+' abgegeben</span>'+button('Abbrechen','boss-abort')+'</div></div><article class="question-card space lab-card">'+Lab.render(b.s,{boss:true})+'<div class="btnrow">'+button(b.index+1===b.chosen.length?'Prüfung abgeben':'Antwort abgeben →','boss-submit','primary',!Lab.ready(b.s))+'</div></article>';
}
function sources(){return head('Quellen','Unterrichtsmaterial','Alle Aufgaben stammen aus dem bereitgestellten Teststoff oder sind daraus abgeleitete Übungsvarianten.')+'<section class="panel"><h2>Maßgeblicher Teststoff</h2><ul><li>2.Teststoff 4CHIF.docx + Unterrichtsmitschrift</li><li>6. Erdölaufbereitung.pptx, Folien 1–20 (Originaldiagramme: Rektifikation und ROZ)</li><li>Aromatische_Verbindungen_Benzen Schüler.docx</li><li>Arbeitsblatt_Funktionelle_Gruppen_schüler.pdf, Aufgaben 1–5</li><li>HÜ Löslichkeit_bromierung.docx</li><li>2. Teststoff_Chemie_4CHIF_KI.docx (ergänzende Lernhilfe)</li></ul><h3>Hinweise zum Umfang</h3><p>Thermisches Cracken ist Pflicht. Katalytisches Cracken und Hydrocracking sowie das linke σ-sp²-Panel sind Zusatzwissen. Die Begriffe Carbonyl/Carboxyl werden nicht separat geprüft; die funktionellen Strukturen bleiben Pflicht. Estername vorgegeben. Diagramm- und Tabellenwerte unterscheiden sich teilweise.</p><p>Die Versuche sind qualitative Lernmodelle, kein Laborprotokoll. Exakte Zuschauerbeobachtungen des Bromwasser-Videos sind nicht überprüft.</p>'+ '<a href="https://www.youtube.com/watch?v=irYs5UUiL4o" target="_blank" rel="noopener">Bromwasser-Video aus der Hausübung ↗</a></section>';}
const renderers={home,academy,atlas,quiz,oral:oralPage,boss,sources,...Object.fromEntries([...labPages].map(p=>[p,()=>labPage(p)]))};
// Fit interactive pages to the actual available viewport, including feedback.
function fitChemPage(){
 const content=root.querySelector('.chem-fit-content');if(!content)return;
 content.style.zoom='1';root.classList.remove('chem-fitted');
 if(!matchMedia('(min-width:851px)').matches||!root.clientHeight||['atlas','sources','academy'].includes(page))return;
 const available=root.clientHeight-parseFloat(getComputedStyle(root).paddingTop||0)-parseFloat(getComputedStyle(root).paddingBottom||0)-4;
 let scale=1;
 for(let i=0;i<5&&content.getBoundingClientRect().height>available;i++){
  scale*=available/content.getBoundingClientRect().height;content.style.zoom=String(scale);
 }
 if(content.getBoundingClientRect().height<=available+1&&scale>=0.65)root.classList.add('chem-fitted');
 else content.style.zoom='1';
}
let fitFrame=0;
function scheduleChemFit(){cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(fitChemPage);}
window.addEventListener('resize',scheduleChemFit);
root.addEventListener('load',scheduleChemFit,true);
root.addEventListener('toggle',scheduleChemFit,true);
function render({reset=false,preserveDetail=false}={}){
 const lessonScroll=root.querySelector('.lesson-list')?.scrollTop,scroll=root.scrollTop,open=[...root.querySelectorAll('details.graphic-reference')].map(d=>d.open);
 root.dataset.view=page;root.innerHTML='<div class="chem-fit-content">'+renderers[page]()+'</div>';fitChemPage();const list=root.querySelector('.lesson-list');if(list&&lessonScroll!=null)list.scrollTop=lessonScroll;document.querySelectorAll('#sidebar button[data-page]').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 if(!reset){root.scrollTop=scroll;if(preserveDetail)root.querySelectorAll('details.graphic-reference').forEach((d,i)=>d.open=!!open[i]);}else root.scrollTop=0;top();scheduleChemFit();
}
function go(p){if(!renderers[p])p='home';page=p;history.replaceState(null,'','#'+p);if(page==='quiz'&&!current)startQuiz('open');render({reset:true});}
function curSession(){if(page==='boss')return bossRun&&!bossRun.done?bossRun.s:null;return labPages.has(page)?getLab(page).s:null;}
function updateReady(){const s=curSession();if(!s)return;const b=root.querySelector('[data-action="lab-check"],[data-action="boss-submit"]');if(b)b.disabled=!Lab.ready(s);}
function focusPreserved(selector){if(selector)root.querySelector(selector)?.focus({preventScroll:true});}
document.addEventListener('click',e=>{
 const hit=e.target.closest('[data-mol-node],[data-mol-edge],[data-lab]');
 if(hit&&!hit.disabled&&curSession()){
  const s=curSession();if(hit.dataset.lab?.startsWith('region:')){root.querySelector('[data-lab-input="answer:'+hit.dataset.lab.split(':')[1]+'"]')?.focus();return;}
  let [act,arg]=hit.dataset.lab?hit.dataset.lab.split(':'):hit.hasAttribute('data-mol-node')?['atom',hit.dataset.molNode]:['edge',hit.dataset.molEdge];
  if(Lab.setAnswer(s,act,arg)){render({preserveDetail:true});if(hit.dataset.lab)focusPreserved('[data-lab="'+hit.dataset.lab+'"]');else if(act==='atom')focusPreserved('[data-mol-node="'+s.node+'"]');else if(act==='edge')focusPreserved('[data-mol-edge="'+arg+'"]');}return;
 }
 const b=e.target.closest('button[data-action],button[data-page]');if(!b||b.disabled)return;if(b.dataset.page)return go(b.dataset.page);
 const [action,param]=b.dataset.action.split(':');
 switch(action){
  case 'page':return go(param);
  case 'study':lesson=Number(param);return go('academy');
  case 'mission':return chooseTask(param);
  case 'fossil':quizFilter='fossil';startQuiz('open');return go('quiz');
  case 'lesson':lesson=Math.max(0,Math.min(curriculum.length-1,Number(param)));return render();
  case 'complete':if(active){const l=curriculum[lesson];state.courseDone[l.id]=true;state.learned[l.id]=true;award('lesson-'+l.id,20);save();}break;
  case 'start':startQuiz(param);break;
  case 'answer':if(current&&!result){const right=Number(param)===current.answer;result={right,index:Number(param),...(right?rewardSolved(current,15,true):{xp:0,tt:0})};}break;
  case 'next':qi++;nextQuestion();break;
  case 'oral-start':startOral();break;
  case 'oral-reveal':oralShown=true;break;
  case 'oral-mark':oralMarks.push(Number(param));oi++;oralShown=false;break;
  case 'lab-group':{const l=getLab(page);l.group=param;l.onlyOpen=false;if(param==='free')l.s=Lab.session({title:'Freies Molekül-Labor',question:'Baue dein eigenes Molekül.',type:'free'});else{l.s=null;pickOpen(page);}break;}
  case 'lab-open':{const l=getLab(page);l.onlyOpen=!l.onlyOpen;l.s=null;pickOpen(page);break;}
  case 'lab-prev':pickOpen(page,-1);break;
  case 'lab-next':pickOpen(page,1);break;
  case 'lab-retry':{const l=getLab(page);l.s=Lab.session(l.s.m);break;}
  case 'lab-check':{const s=curSession();if(!s||s.result||!Lab.ready(s))break;const right=Lab.evaluate(s),free=s.m.type==='free';s.result={right,xp:right&&!free?rewardSolved(s.m,25).xp:0,feedback:s.m.type==='molecule'&&!right?window.CHEM2_MOLECULE.diagnostics(s.g,s.target):null};break;}
  case 'boss-start':startBoss();return render({reset:true});
  case 'boss-submit':bossSubmit();return render({reset:true});
  case 'boss-abort':if(window.confirm('Bosskampf abbrechen? Dieser Versuch wird nicht gespeichert.'))bossRun=null;break;
  case 'review':if(taskMap.has(param))return chooseTask(param);if(questionMap.has(param)){const q=questionMap.get(param);quizFilter='core';queue=[q];qi=0;nextQuestion();return go('quiz');}break;
 }render({preserveDetail:true});
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&(e.target.hasAttribute('data-mol-node')||e.target.hasAttribute('data-mol-edge'))){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
document.addEventListener('input',e=>{const t=e.target;if(t.tagName==='INPUT'&&t.dataset.labInput&&curSession()){const [act,arg]=t.dataset.labInput.split(':');Lab.setAnswer(curSession(),act,arg,t.value);updateReady();}});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.labInput&&curSession()){const [act,arg]=t.dataset.labInput.split(':');Lab.setAnswer(curSession(),act,arg,t.value);updateReady();return;}
 if(t.id==='oral-count')oralSize=Number(t.value);
 if(t.id==='oral-filter'){oralFilter=t.value;oralQueue=[];render();return;}
 if(t.id==='quiz-filter'){quizFilter=t.value;startQuiz('open');render();return;}
 if(t.id==='lab-task'){getLab(page).s=Lab.session(taskMap.get(t.value));render();return;}
 if(t.id==='graph-point'){graphFocus=Number(t.value);render({preserveDetail:true});el('graph-point')?.focus();}
});
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
go(location.hash.slice(1)||'home');if(active)save();
})();
