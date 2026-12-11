import {frameBacking} from './contrast.js';
// Frame artists only decorate the geometry callback supplied by the theme.
export function renderFrame({ids,svg,defs,state,w,h,path,line,node,material}){
   const frame=ids.frame;
   if(frame.kind==='none')return;
   const group=node('g',{'data-sv-frame-decoration':ids.frameId},svg);
   // Frame-independent geometry. No border widths, padding, clipping or host style changes.
   const backing=frameBacking(frame,material);
   const d=path(Math.max(1,frame.width/2+.5)+(backing?1.4:0));
   // Same contour and dash rhythm; no new native border or layout shift.
   if(backing)line(d,backing,frame.width+2.6,{'data-sv-frame-contrast':'',...(frame.kind==='dashed'?{'stroke-dasharray':'7 4'}:{})},group);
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
   primary.setAttribute('data-sv-frame-primary','');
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
      const ux=dx/n,uy=dy/n,tx=-uy,ty=ux;
      // Small curling corner motif rather than a replacement radius.
      const pt=(a,b)=>[p.x+ux*a+tx*b,p.y+uy*a+ty*b].join(' ');
      line(`M${pt(2,-7)}Q${pt(15,-7)} ${pt(15,4)}Q${pt(15,10)} ${pt(8,10)}Q${pt(3,10)} ${pt(3,5)}Q${pt(3,2)} ${pt(7,2)}`,frame.secondary,1.5,{},group);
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
