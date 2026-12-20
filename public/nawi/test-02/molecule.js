/* Small graph engine for this lesson's neutral C/O/Br compounds.
   No geometry-based grading; Kekulé delocalization is normalized only on
   six-membered carbon cycles with alternating single/double edges. */
(function(w){
'use strict';
const valence={C:4,O:2,Br:1};
const edgeKey=(a,b)=>a<b?a+':'+b:b+':'+a;
const edgesAt=(g,id)=>g.bonds.filter(e=>e.a===id||e.b===id);
const other=(e,id)=>e.a===id?e.b:e.a;
const used=(g,id)=>edgesAt(g,id).reduce((s,e)=>s+e.order,0);
const atom=(g,id)=>g.nodes.find(n=>n.id===id);
const H=(g,id)=>Math.max(0,(valence[atom(g,id)?.el]||0)-used(g,id));
const copy=g=>JSON.parse(JSON.stringify(g));
function initial(){return {nodes:[{id:0,el:'C',x:0,y:0}],bonds:[],nextId:1};}
function valid(g){
 if(!g||!Array.isArray(g.nodes)||!Array.isArray(g.bonds)||!g.nodes.length||g.nodes.length>28)return false;
 const ids=new Set(g.nodes.map(n=>n.id));if(ids.size!==g.nodes.length||g.nodes.some(n=>!Object.hasOwn(valence,n.el)))return false;
 const keys=new Set();
 for(const e of g.bonds){const k=edgeKey(e.a,e.b);if(!ids.has(e.a)||!ids.has(e.b)||e.a===e.b||keys.has(k)||![1,2,3].includes(e.order))return false;keys.add(k);}
 if(g.nodes.some(n=>used(g,n.id)>valence[n.el]))return false;
 const visited=new Set(),pending=[g.nodes[0].id];
 while(pending.length){const id=pending.pop();if(visited.has(id))continue;visited.add(id);for(const e of edgesAt(g,id))pending.push(other(e,id));}
 return visited.size===g.nodes.length;
}
function formula(g){
 const counts={};for(const n of g.nodes){counts[n.el]=(counts[n.el]||0)+1;counts.H=(counts.H||0)+H(g,n.id);}
 return ['C','H','Br','O'].filter(el=>counts[el]).map(el=>el+(counts[el]===1?'':counts[el])).join('');
}
function parse(s){
 let g={nodes:[],bonds:[],nextId:0},at=null,bond=1,branches=[],rings={};
 const tokens=s.match(/Br|[CO()=#:1-9-]/g)||[];
 if(tokens.join('')!==s)throw Error('Unsupported structure '+s);
 for(const t of tokens){
  if(t==='('){branches.push(at);continue}
  if(t===')'){at=branches.pop();continue}
  if(t==='='||t==='#'||t==='-'){bond=t==='='?2:t==='#'?3:1;continue}
  if(/^\d$/.test(t)){
   if(Object.hasOwn(rings,t)){g.bonds.push({a:rings[t].id,b:at,order:Math.max(rings[t].bond,bond)});delete rings[t];}
   else rings[t]={id:at,bond};
   bond=1;continue;
  }
  if(!Object.hasOwn(valence,t))throw Error('Invalid atom');
  const id=g.nextId++;g.nodes.push({id,el:t,x:0,y:0});
  if(at!==null)g.bonds.push({a:at,b:id,order:bond});
  at=id;bond=1;
 }
 if(branches.length||Object.keys(rings).length||!valid(g))throw Error('Invalid molecular structure '+s);
 layout(g);return g;
}
function carbonCycles(g,limit=6){
 const cycles=[],seen=new Set();
 for(const n of g.nodes.filter(n=>n.el==='C')){
  const walk=(path)=>{
   const end=path[path.length-1];
   for(const e of edgesAt(g,end)){
    const next=other(e,end);
    if(next===path[0]&&path.length===limit){
     const key=path.map((id,i)=>edgeKey(id,path[(i+1)%path.length])).sort().join('|');if(!seen.has(key)){seen.add(key);cycles.push([...path]);}
    }else if(path.length<limit&&!path.includes(next)&&atom(g,next)?.el==='C')walk([...path,next]);
   }
  };walk([n.id]);
 }
 return cycles;
}
function normalized(g){
 const aromatic=new Set();
 for(const cycle of carbonCycles(g)){
  const es=cycle.map((id,i)=>g.bonds.find(e=>edgeKey(e.a,e.b)===edgeKey(id,cycle[(i+1)%cycle.length])));
  if(es.every((e,i)=>[1,2].includes(e.order)&&e.order!==es[(i+1)%es.length].order)){
   for(const e of es)aromatic.add(edgeKey(e.a,e.b));
  }
 }
 return g.bonds.map(e=>({...e,order:aromatic.has(edgeKey(e.a,e.b))?1.5:e.order}));
}
function equivalent(g,t){
 if(!valid(g)||!valid(t)||g.nodes.length!==t.nodes.length||g.bonds.length!==t.bonds.length||formula(g)!==formula(t))return false;
 const a=normalized(g),b=normalized(t);
 const neighbor=(es,id)=>es.filter(e=>e.a===id||e.b===id);
 const sig=(graph,es,id)=>atom(graph,id).el+'|'+neighbor(es,id).map(e=>atom(graph,other(e,id)).el+e.order).sort().join(',');
 const ga=g.nodes.map(n=>({id:n.id,key:sig(g,a,n.id)})).sort((x,y)=>x.key.localeCompare(y.key));
 const gb=t.nodes.map(n=>({id:n.id,key:sig(t,b,n.id)})).sort((x,y)=>x.key.localeCompare(y.key));
 if(ga.some((n,i)=>n.key!==gb[i].key))return false;
 const ma=new Map(a.map(e=>[edgeKey(e.a,e.b),e.order])),mb=new Map(b.map(e=>[edgeKey(e.a,e.b),e.order]));
 const assigned=new Map(),usedIds=new Set();
 function find(i){
  if(i===ga.length)return true;
  const n=ga[i];for(const k of gb){
   if(k.key!==n.key||usedIds.has(k.id))continue;
   if([...assigned].some(([from,to])=>(ma.get(edgeKey(n.id,from))||0)!==(mb.get(edgeKey(k.id,to))||0)))continue;
   assigned.set(n.id,k.id);usedIds.add(k.id);
   if(find(i+1))return true;
   assigned.delete(n.id);usedIds.delete(k.id);
  }return false;
 }return find(0);
}
function layout(g){
 // Ring first, then attach remaining branches; acyclic molecules use a
 // longest-path backbone plus free bond directions. Positions are cosmetic.
 const cycle=carbonCycles(g)[0];let core=[];
 if(cycle){core=cycle;cycle.forEach((id,i)=>{const a=i*Math.PI/3-Math.PI/2;Object.assign(atom(g,id),{x:100*Math.cos(a),y:100*Math.sin(a)});});}
 else{
  let longest=[];function dfs(path){if(path.length>longest.length)longest=[...path];for(const e of edgesAt(g,path.at(-1))){const n=other(e,path.at(-1));if(!path.includes(n))dfs([...path,n]);}}
  for(const n of g.nodes)dfs([n.id]);core=longest;core.forEach((id,i)=>Object.assign(atom(g,id),{x:i*84,y:i%2?25:-25}));
 }
 const placed=new Set(core),angles=[-90,90,-30,30,-150,150,0,180];
 function branch(id,from){
  const n=atom(g,id),p=atom(g,from);
  let pref=cycle&&core.includes(from)?Math.atan2(p.y,p.x)*180/Math.PI:undefined;
  const dirs=pref===undefined?angles:[pref,...angles];
  let best=null,score=-Infinity;
  for(const deg of dirs){const a=deg*Math.PI/180,x=p.x+92*Math.cos(a),y=p.y+92*Math.sin(a);
   const d=Math.min(...[...placed].map(k=>Math.hypot(x-atom(g,k).x,y-atom(g,k).y)));
   const v=d+(pref===deg?25:0);if(v>score){best={x,y};score=v;}}
  Object.assign(n,best);placed.add(id);
  for(const e of edgesAt(g,id)){const to=other(e,id);if(!placed.has(to))branch(to,id);}
 }
 for(const id of core)for(const e of edgesAt(g,id)){const to=other(e,id);if(!placed.has(to))branch(to,id);}
 return g;
}
function ring(aromatic=false){return parse(aromatic?'C1=CC=CC=C1':'C1CCCCC1');}
function add(g,selected,el,order,direction){
 if(!atom(g,selected)||!Object.hasOwn(valence,el)||![1,2,3].includes(order)||g.nodes.length>=28)return 'Wähle ein gültiges Atom.';
 if(used(g,selected)+order>valence[atom(g,selected).el]||order>valence[el])return 'Bindungswertigkeit überschritten (C:4, O:2, Br:1).';
 const n=atom(g,selected),a=direction*Math.PI/180,x=n.x+94*Math.cos(a),y=n.y+94*Math.sin(a);
 if(g.nodes.some(v=>Math.hypot(x-v.x,y-v.y)<43))return 'Hier liegt bereits ein Atom. Wähle eine andere Richtung.';
 const id=g.nextId++;g.nodes.push({id,el,x,y});g.bonds.push({a:selected,b:id,order});return id;
}
function link(g,a,b,order){
 if(a===b||!atom(g,a)||!atom(g,b))return 'Wähle zwei verschiedene Atome.';
 if(g.bonds.some(e=>edgeKey(e.a,e.b)===edgeKey(a,b)))return 'Bereits verbunden – klicke die Bindung zum Ändern.';
 if(used(g,a)+order>valence[atom(g,a).el]||used(g,b)+order>valence[atom(g,b).el])return 'Bindungswertigkeit überschritten.';
 g.bonds.push({a,b,order});return null;
}
function cycleBond(g,i){
 const e=g.bonds[i];if(!e)return;const max=Math.min(3,valence[atom(g,e.a).el]-used(g,e.a)+e.order,valence[atom(g,e.b).el]-used(g,e.b)+e.order);
 e.order=e.order%max+1;
}
function remove(g,id){
 if(g.nodes.length<=1)return false;
 const next={nodes:g.nodes.filter(n=>n.id!==id),bonds:g.bonds.filter(e=>e.a!==id&&e.b!==id),nextId:g.nextId};
 if(!valid(next))return false;Object.assign(g,next);return true;
}
function diagnostics(g,t){
 if(!valid(g))return 'Prüfe verbundene Atome und die Bindungswertigkeiten.';
 if(formula(g)!==formula(t))return 'Die Summenformel stimmt noch nicht: Deine '+formula(g)+', gesucht '+formula(t)+'.';
 return 'Die Summenformel stimmt! Prüfe aber Positionen, Bindungen und die Verknüpfung der Atome.';
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function svg(g,{editor=false,selected=-1,linking=false,skeleton=false}={}){
 const xs=g.nodes.map(n=>n.x),ys=g.nodes.map(n=>n.y),minX=Math.min(...xs)-80,minY=Math.min(...ys)-77,width=Math.max(280,Math.max(...xs)-minX+80),height=Math.max(230,Math.max(...ys)-minY+77);
 const bonds=g.bonds.map((e,i)=>{
  const a=atom(g,e.a),b=atom(g,e.b),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ox=-dy/len*5.5,oy=dx/len*5.5;
  const offsets=e.order===1?[0]:e.order===2?[-1,1]:[-1.5,0,1.5];
  return '<g>'+offsets.map(o=>'<line class="mol-bond" x1="'+(a.x+ox*o)+'" y1="'+(a.y+oy*o)+'" x2="'+(b.x+ox*o)+'" y2="'+(b.y+oy*o)+'"/>').join('')+(editor?'<line class="mol-bond-hit" role="button" tabindex="0" data-mol-edge="'+i+'" aria-label="Bindung '+(i+1)+' ändern" x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"/>':'')+'</g>';
 }).join('');
 const atoms=g.nodes.map(n=>{
  if(skeleton&&n.el==='C'&&!editor)return '';
  let h=H(g,n.id),label=n.el+(h?'H'+(h===1?'':h):'');
  return '<g class="mol-atom '+(n.el==='O'?'oxygen':n.el==='Br'?'bromine':'carbon')+(n.id===selected?' selected':'')+'"'+(editor?' role="button" tabindex="0" data-mol-node="'+n.id+'" aria-label="'+esc(label)+', Atom '+(n.id+1)+' auswählen"':'')+'><title>'+esc(label)+'</title><circle cx="'+n.x+'" cy="'+n.y+'" r="'+(editor?23:20)+'"/><text x="'+n.x+'" y="'+(n.y+5)+'" text-anchor="middle">'+esc(label.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]))+'</text></g>';
 }).join('');
 return '<svg class="molecule-svg '+(linking?'linking':'')+'" viewBox="'+[minX,minY,width,height].join(' ')+'" xmlns="http://www.w3.org/2000/svg" aria-label="Molekülstruktur" role="'+(editor?'group':'img')+'">'+bonds+atoms+'</svg>';
}
w.CHEM2_MOLECULE={valence,initial,valid,formula,parse,copy,ring,layout,add,link,cycleBond,remove,equivalent,diagnostics,svg,used};
})(window);
