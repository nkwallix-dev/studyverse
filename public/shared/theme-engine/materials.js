import {drawPattern} from './material-patterns.js';
// SVG materials are decorative only; the interactive host is never clipped.
export function renderMaterial({ids,svg,defs,state,w,h,path,line,node,geometry,material,accent,edge}){
 node('path',{d:path(.5),fill:material,stroke:ids.frameId==='none'?edge:'none','stroke-width':1,'data-sv-material':''},svg);
 if(ids.theme.material!=='palette'||geometry==='chamfer'||geometry==='folded'){
  const clip=node('clipPath',{id:state.id+'-clip'},defs);node('path',{d:path(.5)},clip);
  const detail=node('g',{'clip-path':`url(#${state.id}-clip)`,'data-sv-theme-detail':''},svg);
  if(ids.theme.material==='carbon'){
   const pattern=node('pattern',{id:state.id+'-carbon',width:8,height:8,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},defs);
   node('path',{d:'M0 0H4V4H0ZM4 4H8V8H4Z',fill:'#ffffff',opacity:.018},pattern);
   node('path',{d:'M0 4H4V8H0ZM4 0H8V4H4Z',fill:'#000000',opacity:.055},pattern);
   const sheen=node('linearGradient',{id:state.id+'-metal',x1:'0%',y1:'0%',x2:'100%',y2:'100%'},defs);
   node('stop',{offset:'0%','stop-color':'#c2c7d0','stop-opacity':.13},sheen);
   node('stop',{offset:'45%','stop-color':'#c2c7d0','stop-opacity':0},sheen);
   node('stop',{offset:'100%','stop-color':'#000','stop-opacity':.25},sheen);
   node('rect',{width:w,height:h,fill:`url(#${state.id}-carbon)`},detail);
   node('rect',{width:w,height:h,fill:`url(#${state.id}-metal)`},detail);
   // Interior accents deliberately stop before the independent contour.
   const run=Math.min(48,w*.22),rise=Math.min(13,h*.18);
   line(`M12 ${rise}H${12+run}l5 -5 M${w-12-run-5} ${h-rise+5}l5 -5H${w-12}`,accent,2,{opacity:.95},detail);
   line(`M${w-30} 9l8 8 M${w-24} 9l8 8`,'#c2c7d0',1,{opacity:.45},detail);
  }else if(ids.theme.material!=='palette'){
   drawPattern({kind:ids.theme.material,node,line,detail,defs,state,w,h,accent,palette:ids.theme.palette});
  }else if(geometry==='chamfer'){
   line(`M0 10H${Math.min(35,w/3)}M${w-Math.min(35,w/3)} ${h-10}H${w}`,accent,2,{opacity:.7},detail);
  }else{
   const cut=Math.min(ids.theme.cut,w/3,h/3);line(`M${w-cut} 1V${cut}H${w-1}`,accent,1,{opacity:.65},detail);
  }
 }
}
