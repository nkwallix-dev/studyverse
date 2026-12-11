export const geometries=Object.freeze(['rounded','square','chamfer','folded','facet','asymmetric','stepped']);
 // All coordinates are CSS pixels. Inset chamfers follow parallel offset lines.
 export function contour(width,height,geometry='rounded',radius=12,cut=14,inset=0){
  const w=Math.max(1,width),h=Math.max(1,height);
  const d=Math.min(Math.max(0,inset),Math.min(w,h)/2-.01);
  const x=d,y=d,r=w-d,b=h-d;
  const c=Math.max(0,Math.min(cut-(2-Math.SQRT2)*d,(r-x)/3,(b-y)/3));
  const q=Math.max(0,Math.min(radius-d,(r-x)/2,(b-y)/2));
  if(geometry==='facet')return `M${x+c} ${y}H${r-c*.6}L${r} ${y+c}V${b-c*.6}L${r-c*1.25} ${b}H${x+c*.7}L${x} ${b-c}V${y+c*1.25}Z`;
  if(geometry==='stepped'&&c>0){const u=c/2;return `M${x+c} ${y}H${r-c}V${y+u}H${r-u}V${y+c}H${r}V${b-c}H${r-u}V${b-u}H${r-c}V${b}H${x+c}V${b-u}H${x+u}V${b-c}H${x}V${y+c}H${x+u}V${y+u}H${x+c}Z`;}
  if(geometry==='asymmetric'&&q>0){const s=q*.25;return `M${x+q} ${y}H${r-s}Q${r} ${y} ${r} ${y+s}V${b-q}Q${r} ${b} ${r-q} ${b}H${x+s}Q${x} ${b} ${x} ${b-s}V${y+q}Q${x} ${y} ${x+q} ${y}Z`;}
  if(geometry==='chamfer')return `M${x+c} ${y}H${r-c}L${r} ${y+c}V${b-c}L${r-c} ${b}H${x+c}L${x} ${b-c}V${y+c}Z`;
  if(geometry==='folded')return `M${x} ${y}H${r-c}L${r} ${y+c}V${b}H${x}Z`;
  if(geometry==='square'||q===0)return `M${x} ${y}H${r}V${b}H${x}Z`;
  return `M${x+q} ${y}H${r-q}Q${r} ${y} ${r} ${y+q}V${b-q}Q${r} ${b} ${r-q} ${b}H${x+q}Q${x} ${b} ${x} ${b-q}V${y+q}Q${x} ${y} ${x+q} ${y}Z`;
 }

