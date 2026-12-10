export const geometries=Object.freeze(['rounded','square','chamfer','folded']);
 // All coordinates are CSS pixels. Inset chamfers follow parallel offset lines.
 export function contour(width,height,geometry='rounded',radius=12,cut=14,inset=0){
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

