// Material-only drawings. All motifs are clipped to the SVG material layer, never to content.
export function drawPattern({kind,node,line,detail,defs,state,w,h,accent,palette}){
 const secondary=palette?.accent2||accent, id=state.id;
 const pattern=(size,draw,transform='')=>{
  const p=node('pattern',{id:id+'-texture',width:size,height:size,patternUnits:'userSpaceOnUse',patternTransform:transform},defs);
  draw(p);node('rect',{width:w,height:h,fill:`url(#${id}-texture)`},detail);
 };
 const stroke=(d,color=accent,width=1,opacity=.14,p=detail)=>line(d,color,width,{opacity},p);
 const dot=(x,y,r=1.5,opacity=.18,p=detail,color=accent)=>node('circle',{cx:x,cy:y,r,fill:color,opacity},p);
 const glow=(x,y,rx,ry,color=secondary,opacity=.22)=>{
  const name=id+'-g'+defs.childNodes.length,g=node('radialGradient',{id:name},defs);
  node('stop',{offset:'0%','stop-color':color,'stop-opacity':opacity},g);node('stop',{offset:'100%','stop-color':color,'stop-opacity':0},g);
  node('ellipse',{cx:x,cy:y,rx,ry,fill:`url(#${name})`},detail);
 };
 const u=Math.min(24,w*.15,h*.23),r=w-12,b=h-12;
 switch(kind){
 case 'plain':break;
 case 'glass':
  glow(w*.78,0,w*.7,h*.6,secondary,.24);
  pattern(30,p=>stroke('M0 0H30M0 0V30',accent,.65,.07,p));
  for(const [x,y,dx,dy] of [[10,10,1,1],[w-10,10,-1,1],[10,h-10,1,-1],[w-10,h-10,-1,-1]])stroke(`M${x} ${y+dy*u}V${y}h${dx*u}`,accent,1.5,.75);
  for(let i=0;i<5;i++)stroke(`M${r-i*5} ${h-10}v-4`,secondary,1,.6);
  break;
 case 'ice':
  pattern(48,p=>{stroke('M0 24L24 0L48 24L24 48Z M0 0L24 24L48 0M24 24V48',secondary,.7,.13,p);});
  node('path',{d:`M0 0H${w}L${w*.68} ${h*.2}L${w*.37} 8L0 ${h*.32}Z`,fill:secondary,opacity:.08},detail);
  stroke(`M10 ${u}L${u} 10H${w-u}L${w-10} ${u}`,secondary,2,.4);break;
 case 'blueprint':
  pattern(24,p=>{stroke('M0 0H24V24M0 12H24M12 0V24',secondary,.65,.13,p);});
  stroke(`M12 ${b}H${r}M12 ${b-3}v6M${r} ${b-3}v6`,secondary,1,.55);
  for(let i=1;i<Math.min(18,Math.floor(w/14));i++)stroke(`M${12+i*14} ${b}v-3`,secondary,.8,.42);
  break;
 case 'circuit':
  pattern(64,p=>{stroke('M0 8H18L30 20H52V42H64M8 64V44L18 34H36',accent,1,.14,p);dot(18,34,2,.25,p);dot(52,42,2,.25,p);});
  stroke(`M${w-u-26} 10h20l6 6v12`,accent,1.4,.65);dot(w-u,28,2.4,.75);break;
 case 'chalk':
  pattern(37,p=>{for(let i=0;i<7;i++)stroke(`M${(i*11)%34} ${(i*17)%33}l${3+i%5} -1`,secondary,.8,.10,p);});
  for(let i=0;i<3;i++)stroke(`M12 ${b-i*2}q${u} -1 ${u*2} 0`,secondary,.9,.42);break;
 case 'nebula':
  glow(w*.8,h*.18,w*.5,h*.65,secondary,.30);glow(w*.4,h*.9,w*.65,h*.5,'#4FCBFF',.17);
  pattern(97,p=>{for(let i=0;i<13;i++)dot((i*37+7)%97,(i*23+11)%97,i%4===0?1.1:.55,i%4===0?.45:.22,p,'#ffffff');});
  node('ellipse',{cx:w-25,cy:23,rx:u,ry:u*.29,transform:`rotate(-28 ${w-25} 23)`,fill:'none',stroke:secondary,'stroke-width':1,opacity:.35},detail);break;
 case 'candy':
  pattern(38,p=>{dot(9,9,2.3,.09,p);dot(28,27,1.4,.08,p);});
  node('path',{d:`M${r-9} 12q-8 -9 -12 0q-2 5 12 13q14 -8 12 -13q-4 -9 -12 0`,fill:accent,opacity:.25},detail);
  glow(w*.15,0,w*.5,h*.55,'#ffffff',.4);break;
 case 'wood':
  pattern(58,p=>{for(let i=0;i<7;i++)stroke(`M0 ${i*8}Q18 ${i*8+5} 32 ${i*8}T58 ${i*8}`,secondary,.8,.12,p);});
  for(let i=0;i<6;i++)node('rect',{x:12+i*7,y:b-4,width:7,height:5,fill:i%2?'#f6dfc5':'#b85038',opacity:.48},detail);break;
 case 'code':
  pattern(70,p=>{for(let i=0;i<5;i++){const t=node('text',{x:5+i*13,y:14+(i*19)%45,fill:accent,opacity:.12,'font-size':9,'font-family':'monospace'},p);t.textContent=i%2?'0':'1';}});
  stroke(`M12 ${b}h${u}m4 0h8`,accent,2,.6);break;
 case 'synapse':
  glow(w*.86,h*.2,w*.5,h*.8,secondary,.12);
  for(const [x,y] of [[w-15,16],[w-45,24],[w-72,11],[w-54,49],[w-12,54]]){
   stroke(`M${w-45} 24Q${x-12} ${y+5} ${x} ${y}`,accent,1,.35);dot(x,y,2.5,.75,detail,secondary);
  }
  pattern(85,p=>{stroke('M0 45Q20 9 43 23T85 68M43 23L63 4',accent,.9,.10,p);dot(43,23,1.8,.15,p);});break;
 case 'paper':
  pattern(24,p=>{stroke('M0 23H24',accent,.7,.10,p);dot(8,7,.6,.10,p);});
  node('path',{d:`M${w-u} 1V${u}H${w-1}Z`,fill:secondary,opacity:.45},detail);
  dot(w-19,h-19,9,.35,detail,'#9b3b32');stroke(`M${w-23} ${h-19}l3 3 6 -6`,'#f3d9bb',1,.65);break;
 case 'basalt':
  pattern(82,p=>{stroke('M0 8L18 23L34 16L48 40L68 30L82 57M18 23L12 62L34 82M48 40L50 62L68 70',accent,1.3,.21,p);});
  glow(w*.9,h,w*.5,h*.6,accent,.19);break;
 case 'terminal':
  pattern(4,p=>stroke('M0 1H4',secondary,.6,.06,p));
  stroke('M9 10h7m-7 4h7',accent,1.3,.7);
  for(let i=0;i<3;i++)dot(w-10-i*7,10,1.5,.7);break;
 case 'hazard':
  pattern(48,p=>{stroke('M0 48L48 0M0 24L24 0M24 48L48 24',accent,1,.065,p);});
  for(let i=0;i<4;i++)stroke(`M${r-i*7} 11l-5 8`,accent,3,.65);
  stroke(`M12 ${b}l6 -10 6 10z`,accent,1.1,.65);break;
 case 'hardware':
  glow(w*.9,0,w*.7,h*.6,accent,.22);
  pattern(48,p=>{stroke('M0 40L40 0M12 48L48 12',secondary,1,.10,p);});
  for(let i=0;i<3;i++)stroke(`M${r-i*8-16} 10l-7 9h12`,secondary,2,.65);break;
 case 'pixels':
  pattern(32,p=>{for(let i=0;i<4;i++)node('rect',{x:(i*11)%28,y:(i*19)%28,width:3,height:3,fill:i%2?secondary:accent,opacity:.15},p);});
  for(let i=0;i<4;i++)node('rect',{x:12+i*7,y:b-5,width:5,height:5,fill:i%2?secondary:accent,opacity:.65},detail);break;
 case 'retro':
  glow(w*.72,h*.45,w*.6,h*.7,accent,.21);
  pattern(18,p=>stroke('M0 16H18',secondary,.7,.10,p));
  for(let i=0;i<4;i++)stroke(`M${r-u*1.4} ${b-i*4}h${u*1.4}`,accent,1.5,.45);break;
 case 'editor':
  pattern(36,p=>{stroke('M8 0V36M13 8h13M13 15h8M17 22h15',secondary,.8,.11,p);});
  stroke(`M12 11h${u}M12 15h${u*.6}`,accent,1.5,.55);
  stroke(`M${r-8} ${b-6}l-5 5 5 5m5 -10l5 5 -5 5`,secondary,1,.5);break;
 case 'peppermint':
  pattern(28,p=>{stroke('M0 28L28 0M-7 7L7 -7M21 35L35 21',secondary,5,.13,p);});
  dot(w-20,20,8,.35,detail,accent);stroke(`M${w-27} 20q7 -10 14 0q-7 10 -14 0`,secondary,2,.65);break;
 }
}
