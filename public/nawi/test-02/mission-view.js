/* One renderer/validator for guided training and graded boss tasks. */
(function(w){
'use strict';
const G=w.CHEM2_MOLECULE;
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;}
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const setSame=(a,b)=>same([...a].sort((a,b)=>a-b),[...b].sort((a,b)=>a-b));
const distinct=a=>[...new Set(a)];
const button=(text,action,cls='',disabled=false,pressed)=>'<button type="button" class="lab-button '+cls+'" data-lab="'+action+'"'+(disabled?' disabled':'')+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+h(text)+'</button>';
const fig=(image,caption='Unterrichtsgrafik')=>'<figure class="lesson-figure"><img class="source-image" src="assets/'+h(image)+'" alt="'+h(caption)+'"><figcaption>'+h(caption)+'</figcaption></figure>';
const table=t=>'<div class="table-wrap"><table class="data-table"><thead><tr><th>Stoff</th><th>ROZ laut Tabelle</th></tr></thead><tbody>'+t.map(([name,v])=>'<tr><td>'+h(name)+'</td><td>'+h(v)+'</td></tr>').join('')+'</tbody></table></div>';
function taskForQuiz(q){
 return {...q,title:'Quizfrage',type:'pick',lab:'quiz',correct:[q.answer],source:q.source||'',scope:q.scope||'core'};
}
function session(m){
 const s={m,selected:[],order:[],answers:{},numbers:{},text:'',klass:'',count:'',reason:{},activeChoice:null,choiceOrder:shuffle((m.choices||[]).map((_,i)=>i)),itemOrder:shuffle((m.items||[]).map((_,i)=>i)),pool:shuffle(distinct((m.pairs||[]).map(x=>x[1]).concat(m.labels||[]))),reasonPool:shuffle(m.reasons||[]),error:'',hint:false,result:null,experimentState:'before'};
 if(m.type==='molecule'||m.type==='free'){
  s.target=m.smiles?G.parse(m.smiles):null;s.g=m.starter==='aromatic'?G.ring(true):m.starter==='ring'?G.ring(false):G.initial();s.node=s.g.nodes[0].id;s.element='C';s.bond=1;s.dir=0;s.history=[];s.linking=false;
 }
 return s;
}
function normalizeName(t){return String(t).toLowerCase().normalize('NFKC').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/[\s\-‐–—]/g,'');}
function validNumber(x,field){if(String(x??'').trim()==='')return false;const n=Number(String(x).trim().replace(',','.'));return Number.isFinite(n)&&Math.abs(n-field.value)<=field.tolerance;}
function evaluate(s){
 const m=s.m;switch(m.type){
  case 'pick':case 'reaction':case 'chartpoints':return setSame(s.selected,m.correct);
  case 'sort':return same(s.order,m.items.map((_,i)=>i));
  case 'boil':return same(s.order,m.items.map((_,i)=>i))&&m.reasons.every((v,i)=>s.reason[i]===v);
  case 'match':case 'experiment':return m.pairs.every((v,i)=>s.answers[i]===v[1]);
  case 'tower':return m.answers.every((v,i)=>s.answers[i]===v);
  case 'numbers':return m.fields.every((v,i)=>validNumber(s.numbers[i],v));
  case 'name':return [m.name,...m.aliases].map(normalizeName).includes(normalizeName(s.text))&&s.klass===m.klass;
  case 'detect':return (m.count==='unbekannt'?s.count==='unbekannt':String(s.count).trim()===m.count)&&m.regions.every((v,i)=>s.answers[i]===v.answer);
  case 'molecule':return G.equivalent(s.g,s.target);
  case 'free':return G.valid(s.g);
  default:return false;
 }
}
function ready(s){
 const m=s.m;switch(m.type){
  case 'pick':case 'reaction':case 'chartpoints':return s.selected.length>0;
  case 'sort':return s.order.length===m.items.length;
  case 'boil':return s.order.length===m.items.length&&m.reasons.every((_,i)=>s.reason[i]);
  case 'match':case 'experiment':return m.pairs.every((_,i)=>s.answers[i]);
  case 'tower':return m.answers.every((_,i)=>s.answers[i]);
  case 'numbers':return m.fields.every((_,i)=>String(s.numbers[i]??'').trim()!=='');
  case 'name':return !!s.text.trim()&&!!s.klass;
  case 'detect':return !!String(s.count).trim()&&m.regions.every((_,i)=>s.answers[i]);
  case 'molecule':case 'free':return true;
  default:return false;
 }
}
function answerText(m){
 if(m.type==='pick'||m.type==='reaction')return m.correct.map(i=>m.choices[i]).join(' · ');
 if(m.type==='numbers')return m.fields.map(f=>f.label+': '+f.value+(f.tolerance?' (ca.)':'')).join(' · ');
 if(m.type==='chartpoints')return m.correct.map(i=>m.points[i][0]).join(' · ');
 if(m.type==='match'||m.type==='experiment')return m.pairs.map(([a,b])=>a+' → '+b).join(' | ');
 if(m.type==='tower')return m.answers.join(' → ');
 if(m.type==='sort'||m.type==='boil')return m.items.join(' → ')+(m.reasons?' | '+m.reasons.join(' → '):'');
 if(m.type==='name')return m.name+' · '+m.klass;
 if(m.type==='detect')return m.count+' C · '+m.regions.map(r=>r.label+': '+r.answer).join('; ');
 if(m.type==='molecule')return m.half+' ('+m.formula+')';
 return m.explanation;
}
function setAnswer(s,action,arg,value){
 const m=s.m;if(s.result)return false;
 switch(action){
  case 'pick':{const i=Number(arg);if(m.correct.length===1)s.selected=[i];else s.selected=s.selected.includes(i)?s.selected.filter(x=>x!==i):[...s.selected,i];return true;}
  case 'point':{const i=Number(arg);s.selected=s.selected.includes(i)?s.selected.filter(x=>x!==i):[...s.selected,i];return true;}
  case 'order':{const i=Number(arg);if(!s.order.includes(i))s.order.push(i);return true;}
  case 'order-remove':s.order.splice(Number(arg),1);return true;
  case 'clear-order':s.order=[];return true;
  case 'tower-choice':s.activeChoice=s.pool[Number(arg)];return true;
  case 'tower-slot':{const i=Number(arg);if(s.activeChoice!==null){for(const k of Object.keys(s.answers))if(s.answers[k]===s.activeChoice)delete s.answers[k];s.answers[i]=s.activeChoice;s.activeChoice=null;}else delete s.answers[i];return true;}
  case 'experiment':s.experimentState=arg;return true;
  case 'hint':s.hint=!s.hint;return true;
  case 'atom':{const id=Number(arg);if(s.linking){const old=G.copy(s.g);const error=G.link(s.g,s.node,id,s.bond);s.error=error||'';if(!error){s.history.push(old);s.node=id;s.linking=false;}}else{s.node=id;s.error='';}return true;}
  case 'edge':{const old=G.copy(s.g);G.cycleBond(s.g,Number(arg));s.history.push(old);s.error='';return true;}
  case 'element':s.element=arg;return true;
  case 'bond':s.bond=Number(arg);return true;
  case 'direction':s.dir=Number(arg);return true;
  case 'add':{const old=G.copy(s.g);const result=G.add(s.g,s.node,s.element,s.bond,s.dir);if(typeof result==='number'){s.history.push(old);s.node=result;s.error='';}else s.error=result;return true;}
  case 'link':s.linking=!s.linking;s.error=s.linking?'Klicke auf das zweite Atom.':'';return true;
  case 'delete':{const old=G.copy(s.g);if(G.remove(s.g,s.node)){s.history.push(old);s.node=s.g.nodes[0].id;s.error='';}else s.error='Das Löschen würde das Molekül zertrennen. Entferne zuerst Endatome.';return true;}
  case 'undo':if(s.history.length){s.g=s.history.pop();if(!s.g.nodes.some(n=>n.id===s.node))s.node=s.g.nodes[0].id;s.linking=false;s.error='';}return true;
  case 'layout':s.history.push(G.copy(s.g));G.layout(s.g);return true;
  case 'preset':s.history.push(G.copy(s.g));s.g=arg==='aromatic'?G.ring(true):arg==='ring'?G.ring(false):G.initial();s.node=s.g.nodes[0].id;s.linking=false;s.error='';return true;
  case 'answer':s.answers[arg]=value;return true;
  case 'reason':s.reason[arg]=value;return true;
  case 'number':s.numbers[arg]=value;return true;
  case 'text':s.text=value;return true;
  case 'klass':s.klass=value;return true;
  case 'count':s.count=value;return true;
  default:return false;
 }
}
function select(label,action,idx,values,current,disabled){
 return '<label class="match-label"><span>'+h(label)+'</span><select data-lab-input="'+action+':'+idx+'" '+(disabled?'disabled':'')+'><option value="">Auswählen…</option>'+values.map(v=>'<option value="'+h(v)+'"'+(v===current?' selected':'')+'>'+h(v)+'</option>').join('')+'</select></label>';
}
function picks(s,disabled){
 return '<div class="answers lab-answers">'+s.choiceOrder.map(i=>button(s.m.choices[i],'pick:'+i,(s.selected.includes(i)?'picked ':'')+(s.result&&s.m.correct.includes(i)?'correct':'')+(s.result&&s.selected.includes(i)&&!s.m.correct.includes(i)?' wrong':''),disabled,s.selected.includes(i))).join('')+'</div>';
}
function matchView(s,disabled){return '<div class="match-list">'+s.m.pairs.map((pair,i)=>select(pair[0],'answer',i,s.pool,s.answers[i],disabled)).join('')+'</div>'}
function sortView(s,disabled){
 const m=s.m;return '<div class="order-board"><div><h3>Verfügbare Karten</h3><div class="choice-bank">'+s.itemOrder.filter(i=>!s.order.includes(i)).map(i=>button(m.items[i],'order:'+i,'',disabled)).join('')+(!s.itemOrder.some(i=>!s.order.includes(i))?'<span class="muted">Alle Karten platziert</span>':'')+'</div></div><div><h3>Deine Reihenfolge</h3><div class="order-stack">'+(s.order.length?s.order.map((i,k)=>'<div class="ordered"><span class="rank">'+(k+1)+'</span>'+button(m.items[i]+' ×','order-remove:'+k,'',disabled)+'</div>').join(''):'<p class="muted">Wähle die Karten in der richtigen Reihenfolge.</p>')+'</div>'+button('Reihenfolge leeren','clear-order','secondary',disabled)+'</div></div>';
}
function tower(s,disabled){
 // schematic recreates the source column and temperature levels without printing answers.
 const levels=[20,150,200,300,370,400];
 return '<div class="tower-lab"><div class="column-diagram"><svg viewBox="0 0 145 430" class="tower-svg" role="img" aria-label="Röhrenofen, Turm mit Glockenböden, sechs Auslässe"><defs><linearGradient id="columnTemp" x2="0" y2="1"><stop stop-color="#b9e8ff"/><stop offset=".48" stop-color="#e6c364"/><stop offset="1" stop-color="#e05a3e"/></linearGradient></defs><rect x="50" y="12" width="57" height="400" rx="25" fill="url(#columnTemp)" stroke="#dbeafe" stroke-width="2"/><path d="M12 360h38 M10 342v36h18v-36z" fill="#b85d39" stroke="#fbe8b6" stroke-width="2"/><path d="M75 378V40m-7 11 7-11 7 11" fill="none" stroke="#22344d" stroke-width="3"/>'+levels.map((_,i)=>{const y=35+i*69;return '<path d="M54 '+(y+12)+'H103 M59 '+(y+12)+'v-10h8v10m9 0v-10h8v10m8 0v-10h8v10 M107 '+y+'h32" fill="none" stroke="#26364a" stroke-width="2"/>';}).join('')+'</svg><div class="tower-outlets">'+levels.map((temp,i)=>'<div class="tower-row"><span>'+temp+'°C</span>'+button(s.answers[i]||'Auslass '+(i+1),'tower-slot:'+i,s.answers[i]?'filled':'',disabled)+'</div>').join('')+'</div></div><div><h3>Fraktionen auswählen</h3><p>Wähle eine Karte und dann ihren Auslass. Ein belegter Auslass kann korrigiert werden.</p><div class="choice-bank">'+s.pool.map((v,i)=>button(v,'tower-choice:'+i,(s.activeChoice===v?'picked ':Object.values(s.answers).includes(v)?'placed ':''),disabled,s.activeChoice===v)).join('')+'</div></div></div>';
}
function chartpoints(s,disabled){
 return '<div class="chart-stage"><img src="roz-original.png" alt="Originaldiagramm Zündtemperatur und Research-Oktanzahl">'+s.m.points.map((p,i)=>'<button type="button" class="plot-point '+(s.selected.includes(i)?'picked':'')+'" style="left:'+(100*p[1]/660)+'%;top:'+(100*p[2]/660)+'%" data-lab="point:'+i+'" aria-pressed="'+s.selected.includes(i)+'" aria-label="'+h(p[0])+'" title="'+h(p[0])+'"'+(disabled?' disabled':'')+'></button>').join('')+'</div><p>Markiert: '+(s.selected.length?s.selected.map(i=>h(s.m.points[i][0])).join(' · '):'noch kein Punkt')+'</p><details class="note"><summary>Alternativ per Tastatur / Liste auswählen</summary><div class="choice-bank">'+s.m.points.map((p,i)=>button(p[0],'point:'+i,s.selected.includes(i)?'picked':'',disabled,s.selected.includes(i))).join('')+'</div></details>';
}
function detector(s,disabled){
 const m=s.m;return '<div class="detect-layout"><div class="detect-image"><img src="assets/'+h(m.image)+'" alt="'+h(m.title)+' Strukturformel">'+m.regions.map((r,i)=>'<button type="button" class="hot-label '+(s.answers[i]?'filled':'')+'" style="left:'+r.x+'%;top:'+r.y+'%" data-lab="region:'+i+'" aria-label="Bereich '+h(r.label)+'"'+(disabled?' disabled':'')+'>'+h(r.label)+'</button>').join('')+'</div><div><label class="match-label"><span>Anzahl C-Atome</span><select data-lab-input="count:0" '+(disabled?'disabled':'')+'><option value="">Auswählen…</option>'+Array.from({length:10},(_,i)=>String(i+1)).concat('unbekannt').map(v=>'<option'+(v===s.count?' selected':'')+' value="'+v+'">'+v+'</option>').join('')+'</select></label><div class="match-list">'+m.regions.map((r,i)=>select('Bereich '+r.label,'answer',i,['Hydroxy','Ether','Aldehyd','Keton','Carbonsäure','Ester','Keine'],s.answers[i],disabled)).join('')+'</div></div></div>';
}
function experiment(s,disabled,boss){
 const brom=s.m.experiment==='brom',phase=s.experimentState;
 const tube=(name,after,positive)=>'<div class="tube-card"><div class="tube '+(brom?'brom':'toll')+' '+(after?(positive?'reacted':'unchanged'):'')+'"><div class="tube-liquid"></div></div><b>'+h(name)+'</b></div>';
 return '<div class="experiment-controls"><div class="tube-rack">'+(brom?tube('Hex-1-en',!boss&&phase!=='before',true)+tube('n-Heptan',!boss&&phase==='light',true):tube('Propanal',!boss&&phase==='after',true)+tube('Propanon',!boss&&phase==='after',false))+'</div>'+(!boss?'<div class="choice-bank">'+button('Ausgangszustand','experiment:before',phase==='before'?'picked':'',disabled)+(brom?button('Ohne Licht','experiment:dark',phase==='dark'?'picked':'',disabled)+button('Mit Licht','experiment:light',phase==='light'?'picked':'',disabled):button('Virtueller Nachweis','experiment:after',phase==='after'?'picked':'',disabled))+'</div><p class="muted">Qualitatives Schulmodell – keine realen Versuchsvorschriften oder exakten Video-Beobachtungen.</p>':'<p class="muted">Virtueller Versuch · Entscheide selbst, was passiert.</p>')+'</div>'+matchView(s,disabled);
}
function diagram(type){
 if(type==='resonance')return '<div class="resonance">'+G.svg(G.parse('C1=CC=CC=C1'),{skeleton:true})+'<b>↔</b>'+G.svg(G.parse('C1C=CC=CC=1'),{skeleton:true})+'<b>→</b><svg viewBox="0 0 160 160" aria-label="Kreisnotation" role="img"><path d="M80 15 136 48 136 112 80 145 24 112 24 48Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="80" cy="80" r="44" fill="none" stroke="currentColor" stroke-width="3"/></svg></div>';
 if(type==='layers')return '<div class="phase-demo" role="img" aria-label="Modell: zwei getrennte Flüssigkeitsphasen"><div>Organische Schicht</div><div>Wasserschicht</div></div>';
 if(type==='hbond')return '<div class="hbond-demo" role="img" aria-label="Schematische drei mögliche Wechselwirkungen"><div><b>A</b> CH₃CH₂–O–H <span>····</span> O–CH₂CH₃</div><div><b>B</b> C–H <span>····</span> C</div><div><b>C</b> O <span>····</span> C</div></div>';
 return '';
}
function moleculeView(s,disabled,boss){
 const m=s.m,free=m.type==='free';
 const atomList=['C','O','Br'],dirs=[['→',0],['↗',-60],['↖',-120],['←',180],['↙',120],['↘',60],['↑',-90],['↓',90]];
 return '<div class="molecule-editor"><div class="mol-canvas">'+G.svg(s.g,{editor:!disabled,selected:s.node,linking:s.linking})+'</div><div class="mol-controls"><div class="formula-live"><b>'+h(G.formula(s.g).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]))+'</b><span>Dein Molekül · H automatisch ergänzt</span></div><div class="tool-group"><b>Atom</b><div class="choice-bank">'+atomList.map(el=>button(el,'element:'+el,s.element===el?'picked '+el:'',disabled,s.element===el)).join('')+'</div></div><div class="tool-group"><b>Bindung</b><div class="choice-bank">'+[1,2,3].map(n=>button(['','–','=','≡'][n],'bond:'+n,s.bond===n?'picked':'',disabled,s.bond===n)).join('')+'</div></div><div class="tool-group"><b>Richtung</b><div class="direction-grid">'+dirs.map(([l,d])=>button(l,'direction:'+d,s.dir===d?'picked':'',disabled,s.dir===d)).join('')+'</div></div><div class="choice-bank">'+button('+ Atom setzen','add','primary',disabled)+button(s.linking?'Verbindung aktiv':'⛓ Verbinden','link',s.linking?'picked':'',disabled,s.linking)+button('Atom löschen','delete','',disabled)+button('↶ Undo','undo','',disabled||!s.history.length)+button('Ausrichten','layout','',disabled)+'</div><div class="choice-bank">'+button('Neu','preset:empty','',disabled)+(!boss||free?button('6er-Ring','preset:ring','',disabled)+button('Benzolring','preset:aromatic','',disabled):'')+'</div><p class="muted">Atom anklicken, Richtung und Bindung wählen, dann Atom setzen. Zum Ringschluss „Verbinden“ und zweites Atom anklicken. Bindung anklicken = Typ wechseln.</p>'+(s.error?'<div class="feedback bad" role="status">'+h(s.error)+'</div>':'')+(!boss&&!free?button(s.hint?'Hinweis ausblenden':'Hinweis','hint','',disabled)+(s.hint?'<div class="note">'+h(m.hint)+'</div>':''):'')+'</div></div>';
}
function render(s,{boss=false}={}){
 const m=s.m,disabled=!!s.result;let body='<h2>'+h(m.question||m.title)+'</h2>';
 if(m.type==='detect')body+=detector(s,disabled);
 else if(m.type==='tower')body+=tower(s,disabled);
 else if(m.type==='chartpoints')body+=chartpoints(s,disabled);
 else if(m.type==='molecule'||m.type==='free')body+=moleculeView(s,disabled,boss);
 else{
  // Original learning images for reading tasks. Don't leak sequence answers:
  // sources remain accessible in the academy and after grading.
  if(m.image&&!(boss&&m.type==='sort'&&!m.image.includes('roz-original')))body+=fig(m.image,m.image.includes('roz-original')?'Originaldiagramm · Folie 16':'Unterrichtsgrafik');
  if(m.table)body+=table(m.table);
  if(m.diagram)body+=diagram(m.diagram);
  switch(m.type){
   case 'pick':body+=(m.correct.length>1?'<p>Mehrfachauswahl · Wähle alle richtigen Aussagen.</p>':'')+picks(s,disabled);break;
   case 'reaction':body+='<div class="reaction-line"><b>'+h(m.reactant)+'</b><span>→</span><b>'+h(m.left)+'</b><span>+</span><b class="missing">'+(s.selected.length?h(m.choices[s.selected[0]]):'?')+'</b></div>'+picks(s,disabled)+(s.result?'<div class="atom-balance">C: '+m.before[0]+' → '+(m.parts[0][0]+m.parts[1][0])+' · H: '+m.before[1]+' → '+(m.parts[0][1]+m.parts[1][1])+'</div>':'');break;
   case 'match':body+=matchView(s,disabled);break;
   case 'sort':body+=sortView(s,disabled);break;
   case 'boil':body+=sortView(s,disabled)+'<h3>Begründung</h3><div class="match-list">'+s.order.map(i=>select(m.items[i],'reason',i,s.reasonPool,s.reason[i],disabled)).join('')+'</div>';break;
   case 'numbers':body+='<div class="numeric-grid">'+m.fields.map((f,i)=>'<label class="match-label"><span>'+h(f.label)+'</span><input inputmode="decimal" autocomplete="off" data-lab-input="number:'+i+'" value="'+h(s.numbers[i]??'')+'" placeholder="Wert eingeben"'+(disabled?' disabled':'')+'></label>').join('')+'</div>';break;
   case 'name':body+='<div class="reaction-line">'+h(m.form)+'</div><div class="match-list"><label class="match-label"><span>Name</span><input autocomplete="off" data-lab-input="text:0" value="'+h(s.text)+'" placeholder="Stoffname"'+(disabled?' disabled':'')+'></label>'+select('Stoffklasse','klass',0,['Alkohol','Aldehyd','Keton','Carbonsäure','Ester','Ether'],s.klass,disabled)+'</div>';break;
   case 'experiment':body+=experiment(s,disabled,boss);break;
  }
 }
 if(!boss&&m.type!=='free')body+='<div class="source">'+h(m.source||'')+'</div>';
 return body;
}
w.CHEM2_LAB={session,evaluate,ready,setAnswer,render,answerText,taskForQuiz,shuffle,normalizeName};
})(window);
