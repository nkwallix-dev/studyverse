// Contrast is a material/decoration concern, never a saved cosmetic value.
function channels(color){
 const hex=String(color).match(/^#([0-9a-f]{6})$/i);
 if(hex)return hex[1].match(/../g).map(s=>parseInt(s,16)/255);
 const rgb=String(color).match(/^rgba?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)/i);
 return rgb?rgb.slice(1,4).map(n=>Number(n)/255):null;
}
export function luminance(color){
 const c=channels(color);if(!c)return null;
 const l=c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*l[0]+.7152*l[1]+.0722*l[2];
}
export function contrastRatio(a,b){
 const x=luminance(a),y=luminance(b);
 return x===null||y===null?null:(Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
// Underline a low-contrast motif rather than changing the item's color.
export function frameBacking(frame,material){
 const colors=[frame.color,frame.secondary,frame.third].filter(Boolean);
 if(!colors.some(color=>(contrastRatio(color,material)??21)<3))return null;
 const dark='#15131A',light='#F8FAFF';
 return (contrastRatio(dark,material)??0)>=(contrastRatio(light,material)??0)?dark:light;
}
