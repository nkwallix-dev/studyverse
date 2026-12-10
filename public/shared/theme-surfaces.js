/* Studyverse Theme 2.0 phase 1. Shared opt-in renderer; never reads/writes saves.
 * Existing CSS remains the adapter for non-migrated surfaces. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else if(!root.StudyverseThemeSurfaces){root.StudyverseThemeSurfaces=api;api.install(root.document);}
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const freezeEntries=entries=>Object.freeze(Object.fromEntries(Object.entries(entries).map(([id,value])=>[id,Object.freeze(value)])));
 const themes=freezeEntries(Object.fromEntries(["base","gold","ocean","chem_reactor","net_theme","web_theme","christmas_candy","neon","pizza","cosmic","arcade","lava","frost","sakura","matrix","sunset","paper","hologram","blueprint","dsai_neural","dsai_terminal","maths_chalk","sharp_theme","sharp_cutline"].map(id=>[id,{
  geometry:'rounded',radius:12,cut:14,material:'palette',focus:'native',
  progress:'legacy',scrollbar:'legacy'
 }])));
 const frames=freezeEntries({
  "none": {
    "kind": "none",
    "color": "",
    "width": 1
  },
  "gold": {
    "kind": "solid",
    "color": "#e3bd5a",
    "width": 2
  },
  "legend": {
    "kind": "double",
    "color": "#ffe29d",
    "width": 2,
    "glow": "#ffd969"
  },
  "glow": {
    "kind": "glow",
    "color": "#91ffec",
    "width": 2,
    "glow": "#72ffdf"
  },
  "pixel": {
    "kind": "pixel",
    "color": "#b68bff",
    "secondary": "#63d2db",
    "width": 2
  },
  "dashed": {
    "kind": "dashed",
    "color": "#c69fea",
    "width": 2
  },
  "prism": {
    "kind": "gradient",
    "color": "#f28ddd",
    "secondary": "#76eee5",
    "third": "#ffc17c",
    "width": 3
  },
  "safety": {
    "kind": "safety",
    "color": "#ffde4c",
    "secondary": "#24202b",
    "width": 4
  },
  "dataframe": {
    "kind": "ticks",
    "color": "#58d7e4",
    "width": 2
  },
  "neural": {
    "kind": "nodes",
    "color": "#bf8aff",
    "secondary": "#71e6ff",
    "width": 2,
    "glow": "#be7dff"
  },
  "soft": {
    "kind": "soft",
    "color": "#b3cafb",
    "width": 2
  },
  "glass": {
    "kind": "glass",
    "color": "#e3efff",
    "secondary": "#86e6ff",
    "width": 2
  },
  "kenny_fossil": {
    "kind": "ridge",
    "color": "#ead4ab",
    "secondary": "#897655",
    "width": 2
  },
  "maths_axes": {
    "kind": "axes",
    "color": "#8bcd9e",
    "secondary": "#397c53",
    "width": 2
  },
  "maths_fibonacci": {
    "kind": "spiral",
    "color": "#c4dc8d",
    "secondary": "#98ca75",
    "width": 2
  },
  "christmas_icicles": {
    "kind": "icicles",
    "color": "#a9e3ff",
    "secondary": "#e4faff",
    "width": 2,
    "glow": "#80cfff"
  },
  "web_brackets": {
    "kind": "brackets",
    "color": "#eea264",
    "width": 2
  },
  "net_packet_frame": {
    "kind": "packets",
    "color": "#54d9f5",
    "secondary": "#16a5d6",
    "width": 2
  }
});
 const aliases=Object.freeze({"goldframe":"gold","chem_safety":"safety","dsai_dataframe":"dataframe","dsai_prism":"neural","g_soft_frame":"soft"});
 const roles=Object.freeze(['frame-thumbnail','card','panel','profile','preview']);
 const geometries=Object.freeze(['rounded','square','chamfer','folded']);
 const has=(map,id)=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(map,id);
 function resolve(theme,frame){
  const themeId=has(themes,theme)?theme:'base';
  const alias=has(aliases,frame)?aliases[frame]:frame;
  const frameId=has(frames,alias)?alias:'none';
  return {themeId,frameId,theme:themes[themeId],frame:frames[frameId]};
 }
 // All coordinates are CSS pixels. Inset chamfers follow parallel offset lines.
 function contour(width,height,geometry='rounded',radius=12,cut=14,inset=0){
  const w=Math.max(1,width),h=Math.max(1,height);
  const d=Math.min(Math.max(0,inset),Math.min(w,h)/2-.01);
  const x=d,y=d,r=w-d,b=h-d;
  const c=Math.max(0,Math.min(cut-(2-Math.SQRT2)*d,(r-x)/3,(b-y)/3));
  const q=Math.max(0,Math.min(radius-d,(r-x)/2,(b-y)/2));
  if(geometry==='chamfer')return `M${x+c} ${y}H${r-c}L${r} ${y+c}V${b-c}L${r-c} ${b}H${x+c}L${x} ${b-c}V${y+c}Z`;
  if(geometry==='folded')return `M${x} ${y}H${r-c}L${r} ${y+c}V${b}H${x}Z`;
  if(geometry==='square'||q===0)return `M${x} ${y}H${r}V${b}H${x}Z`;
  return `M${x+q} ${y}H${r-q}Q${r} ${y} ${r} ${y+q}V${b-q}Q${r} ${b} ${r-q} ${b}H${x+q}Q${x} ${b} ${x} ${b-q}V${y+q}Q${x} ${y} ${x+q} ${y}Z`;
 }
 function contextFor(el){
  // A miniature is a complete context even if it has no theme/frame attribute.
  // Never search beyond the nearest context for an individual slot.
  return el.closest('[data-sv-context],.universe,body.studyverse-cosmetics')||el.ownerDocument.body;
 }
 const ns='http://www.w3.org/2000/svg';
 const marker='[data-sv-surface]';
 let serial=0;
 function install(doc){
  if(!doc||!doc.defaultView||!doc.documentElement)return null;
  const win=doc.defaultView;
  const active=new Map();
  let pending=0,stopped=false;
  const schedule=()=>{if(!stopped&&!pending)pending=win.requestAnimationFrame(refresh);};
  const resize=new win.ResizeObserver(schedule);
  const style=doc.createElement('style');
  style.dataset.svSurfaceStyles='';
  style.textContent=`
   [data-sv-rendered]{position:relative;isolation:isolate;background:none;border-color:transparent;box-shadow:none}
   [data-sv-rendered]>svg[data-sv-layer]{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:-1;display:block}
   [data-sv-rendered]>svg[data-sv-layer] *{pointer-events:none}
   @media(forced-colors:active){[data-sv-rendered]{border-color:CanvasText}[data-sv-rendered]>svg[data-sv-layer]{visibility:hidden}}
  `;
  doc.head.appendChild(style);
  function node(tag,attrs={},parent){
   const el=doc.createElementNS(ns,tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
   if(parent)parent.appendChild(el);
   return el;
  }
  function detach(el,state){
   resize.unobserve(el);state.svg.remove();el.removeAttribute('data-sv-rendered');active.delete(el);
  }
  function paint(el,state){
   const ctx=contextFor(el);
   const ids=resolve(el.dataset.svTheme??ctx?.dataset.theme,el.dataset.svFrame??el.dataset.frame??ctx?.dataset.frame);
   const geometry=geometries.includes(el.dataset.svGeometry)?el.dataset.svGeometry:ids.theme.geometry;
   const w=el.clientWidth,h=el.clientHeight;
   if(!w||!h)return;
   const css=win.getComputedStyle(ctx||el);
   const base=ids.themeId==='base';
   // Base or unknown preview must not inherit another preview's palette.
   const token=(key,fallback)=>base?fallback:(css.getPropertyValue(key).trim()||fallback);
   const material=el.dataset.svSurface==='frame-thumbnail'?'#20253f':token('--card','#151b30');
   const accent=token('--accent','#ac90ff'),edge=token('--border','#52617f');
   const signature=JSON.stringify([w,h,ids.themeId,ids.frameId,geometry,material,accent,edge]);
   if(signature===state.signature)return;
   state.signature=signature;
   const svg=state.svg;svg.replaceChildren();
   svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
   svg.dataset.svTheme=ids.themeId;svg.dataset.svFrame=ids.frameId;svg.dataset.svGeometry=geometry;
   const path=(inset=0)=>contour(w,h,geometry,ids.theme.radius,ids.theme.cut,inset);
   const line=(d,stroke,width=1,extra={},parent=svg)=>node('path',{d,fill:'none',stroke,'stroke-width':width,'stroke-linejoin':'round',...extra},parent);
   const defs=node('defs',{},svg);
   node('path',{d:path(.5),fill:material,stroke:ids.frameId==='none'?edge:'none','stroke-width':1,'data-sv-material':''},svg);
   // Theme details live below the frame and are clipped only as decoration, never as DOM content.
   if(geometry==='chamfer'){
    const clip=node('clipPath',{id:state.id+'-clip'},defs);node('path',{d:path(.5)},clip);
    const detail=node('g',{'clip-path':`url(#${state.id}-clip)`,'data-sv-theme-detail':''},svg);
    line(`M0 10H${Math.min(35,w/3)}M${w-Math.min(35,w/3)} ${h-10}H${w}`,accent,2,{opacity:.7},detail);
   }
   if(geometry==='folded'){
    const cut=Math.min(ids.theme.cut,w/3,h/3);
    line(`M${w-cut} 1V${cut}H${w-1}`,accent,1,{opacity:.65});
   }
   const frame=ids.frame;
   if(frame.kind==='none')return;
   const group=node('g',{'data-sv-frame-decoration':ids.frameId},svg);
   // Frame-independent geometry. No border widths, padding, clipping or host style changes.
   const d=path(Math.max(1,frame.width/2+.5));
   if(frame.glow)line(d,frame.glow,frame.width+4,{opacity:.22},group);
   let color=frame.color;
   if(frame.kind==='gradient'){
    const gradient=node('linearGradient',{id:state.id+'-gradient',x1:'0%',y1:'0%',x2:'100%',y2:'100%'},defs);
    [frame.color,frame.third,frame.secondary,frame.color].forEach((c,i)=>node('stop',{offset:i/3,'stop-color':c},gradient));
    color=`url(#${state.id}-gradient)`;
   }else if(frame.kind==='safety'){
    const pattern=node('pattern',{id:state.id+'-stripe',width:12,height:12,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},defs);
    node('rect',{width:12,height:12,fill:frame.color},pattern);node('rect',{width:6,height:12,fill:frame.secondary},pattern);
    color=`url(#${state.id}-stripe)`;
   }
   const primary=line(d,color,frame.width,frame.kind==='dashed'?{'stroke-dasharray':'7 4'}:frame.kind==='soft'?{opacity:.7}:{},group);
   if(['double','ridge','glass','soft','ticks'].includes(frame.kind)){
    line(path(Math.min(5,Math.min(w,h)/6)),frame.secondary||frame.color,frame.kind==='double'?1.5:1,{opacity:frame.kind==='glass'?.55:.85},group);
   }
   if(frame.kind==='glass')line(d,frame.color,frame.width,{opacity:.35,'stroke-dasharray':'24 15'},group);
   const length=primary.getTotalLength();
   if(length<1)return;
   const at=fraction=>primary.getPointAtLength(length*fraction);
   const count=Math.max(4,Math.min(32,Math.floor(length/24)));
   if(['nodes','pixel','ticks','packets'].includes(frame.kind)){
    for(let i=0;i<count;i++){
     const p=at(i/count);
     if(frame.kind==='nodes')node('circle',{cx:p.x,cy:p.y,r:2.4,fill:frame.secondary,stroke:frame.color,'stroke-width':1},group);
     else if(frame.kind==='ticks'){
      const q=at((i+.02)%1),dx=q.x-p.x,dy=q.y-p.y,n=Math.hypot(dx,dy)||1;
      line(`M${p.x} ${p.y}l${-dy/n*4} ${dx/n*4}`,frame.color,1,{},group);
     }else node('rect',{x:p.x-2,y:p.y-2,width:4,height:4,fill:frame.secondary||frame.color},group);
    }
   }
   if(['axes','spiral','brackets'].includes(frame.kind)){
    // Decorate segments on the actual contour, not a separate rectangular frame.
    for(const fraction of [0,.25,.5,.75]){
     const p=at(fraction),q=at((fraction+.025)%1),r=at((fraction+.05)%1);
     if(frame.kind==='spiral'){
      const dx=w/2-p.x,dy=h/2-p.y,n=Math.hypot(dx,dy)||1;
      line(`M${p.x} ${p.y}q${dx/n*9} ${dy/n*9} ${q.x-p.x} ${q.y-p.y}`,frame.secondary,2,{},group);
     }else line(`M${p.x} ${p.y}L${q.x} ${q.y}L${r.x} ${r.y}`,frame.secondary||frame.color,4,{},group);
    }
   }
   if(frame.kind==='icicles'){
    for(let i=0;i<count;i++){
     const p=at(i/count);
     if(p.y>Math.max(3,Math.min(14,h/4)))continue;
     const depth=Math.min(8,h/6);
     node('path',{d:`M${p.x-3} ${p.y}L${p.x} ${p.y+depth}L${p.x+3} ${p.y}Z`,fill:frame.secondary,stroke:frame.color,'stroke-width':.5},group);
    }
   }
  }
  function refresh(){
   pending=0;if(stopped)return;
   for(const [el,state] of active)if(!el.isConnected||!roles.includes(el.dataset.svSurface))detach(el,state);
   for(const el of doc.querySelectorAll(marker)){
    if(!roles.includes(el.dataset.svSurface))continue;
    let state=active.get(el);
    if(!state){
     const svg=node('svg',{'data-sv-layer':'','aria-hidden':'true',focusable:'false'});
     state={svg,id:'sv-surface-'+(++serial),signature:''};active.set(el,state);
     el.prepend(svg);el.dataset.svRendered='';resize.observe(el);
    }else if(state.svg.parentNode!==el){el.prepend(state.svg);state.signature='';}
    paint(el,state);
   }
  }
  const containsSurface=n=>n.nodeType===1&&(n.matches(marker)||n.querySelector(marker));
  const mutation=new win.MutationObserver(records=>{
   for(const record of records){
    if(record.type==='attributes'){schedule();return;}
    if(record.target.nodeType===1&&record.target.closest('svg[data-sv-layer]'))continue;
    if([...record.addedNodes,...record.removedNodes].some(containsSurface)){schedule();return;}
   }
  });
  mutation.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-theme','data-frame','data-sv-theme','data-sv-frame','data-sv-context','data-sv-surface','data-sv-geometry']});
  win.addEventListener('pageshow',schedule);schedule();
  return Object.freeze({refresh:schedule,disconnect(){stopped=true;if(pending)win.cancelAnimationFrame(pending);mutation.disconnect();resize.disconnect();win.removeEventListener('pageshow',schedule);for(const [el,state] of active)detach(el,state);style.remove();}});
 }
 return Object.freeze({themes,frames,aliases,roles,geometries,resolve,contour,install});
});
