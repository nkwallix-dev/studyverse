// Regenerate the Christmas skin from the exact four original Blue Kenny poses.
// No resampling, no eight-frame sheet, no custom animation or runtime overlays.
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');

const dir = path.resolve(__dirname, '../src/assets/kenny/skins');
const out = path.join(dir, 'reindeer-frames');
const W = 541, H = 727, N = 4;
// Pose anchors (in the original 512 x 688 design coordinate space).
// Antler roots, nose, scarf collar endpoints, hanging scarf direction.
const POSES = {
  idle: [
    [[305,82],[391,96],[478,174],[302,278],[376,301],-1],
    [[276,76],[375,96],[212,162],[300,294],[374,276],1],
    [[325,92],[411,119],[472,250],[300,288],[359,318],-1],
    [[305,82],[391,96],[478,174],[302,278],[376,301],-1],
  ],
  feed: [
    [[305,82],[391,96],[478,174],[302,278],[376,301],-1],
    [[340,215],[422,246],[488,389],[288,343],[349,393],-1],
    [[333,250],[421,283],[490,414],[271,375],[332,420],-1],
    [[292,82],[384,96],[458,171],[295,270],[370,284],-1],
  ],
};
function recolor(pixels) {
  for (let i=0;i<pixels.length;i+=4) {
    if(pixels[i+3]===0) continue;
    const r=pixels[i]/255,g=pixels[i+1]/255,b=pixels[i+2]/255;
    const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
    if(max<0.15||delta<0.12||b!==max) continue;
    const hue=60*((r-g)/delta+4), sat=delta/max;
    const body=hue>=205&&hue<=256&&sat>=0.25;
    const belly=hue>=167&&hue<205&&sat>=0.18&&max>=0.37;
    if(!body&&!belly) continue;
    const h=body?20:34,s=body?0.65:0.26,v=Math.min(1,max*(body?0.81:1.04));
    const c=v*s,x=c*(1-Math.abs(h/60%2-1)),m=v-c;
    pixels[i]=Math.round((c+m)*255);
    pixels[i+1]=Math.round((x+m)*255);
    pixels[i+2]=Math.round(m*255);
  }
  return pixels;
}
const wrap = content => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 512 688">'+content+'</svg>');
function antler(root,sign) {
  const [x,y]=root;
  // Broad rounded reindeer antlers, outlined and shaded like the approved portrait.
  return '<g transform="translate('+x+' '+y+') scale('+sign+' 1)"><path d="M -8 12 C -4 1 4 -8 8 -19 C 0 -26 -7 -37 -2 -43 C 2 -49 9 -46 15 -35 C 19 -31 22 -32 23 -39 C 22 -49 19 -62 26 -65 C 35 -69 40 -56 37 -45 C 38 -34 44 -34 48 -45 C 53 -55 62 -53 63 -45 C 65 -29 45 -14 29 -15 C 20 -8 18 2 17 10 Z" fill="#dbab77" stroke="#291a13" stroke-width="4.5" stroke-linejoin="round"/><path d="M 2 2 Q 10 -14 20 -20 Q 36 -20 47 -32 M 24 -41 Q 28 -52 27 -57" fill="none" stroke="#f7d5a5" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>';
}
function snow(x,y,r=8) {
  return '<g transform="translate('+x+' '+y+')" stroke="#fff4e7" stroke-width="2.2" stroke-linecap="round"><path d="M -'+r+' 0 H '+r+' M 0 -'+r+' V '+r+' M -'+(r*.7)+' -'+(r*.7)+' L '+(r*.7)+' '+(r*.7)+' M -'+(r*.7)+' '+(r*.7)+' L '+(r*.7)+' -'+(r*.7)+'"/></g>';
}
function accessories(pose){
  const [a,b,nose,l,r,side]=pose;
  const [lx,ly]=l,[rx,ry]=r,[nx,ny]=nose;
  const dx=rx-lx,dy=ry-ly,mx=(lx+rx)/2,my=(ly+ry)/2;
  const [tx,ty]=side<0?[lx+10,ly+8]:[rx-10,ry+8];
  const tipx=tx+side*47,tipy=ty+51;
  const back=wrap(antler(a,-1)+antler(b,1));
  const front=wrap(
    '<defs><linearGradient id="scarf" x2="0" y2="1"><stop stop-color="#f04652"/><stop offset="1" stop-color="#a5162e"/></linearGradient><radialGradient id="nose" cx=".35" cy=".25" r=".75"><stop stop-color="#ff6871"/><stop offset=".45" stop-color="#ee303e"/><stop offset="1" stop-color="#a90c20"/></radialGradient></defs>'+
    '<path d="M '+tx+' '+ty+' Q '+(tx+side*19)+' '+(ty+13)+' '+tipx+' '+(tipy-9)+' L '+(tipx+side*6)+' '+(tipy+9)+' Q '+(tipx-side*12)+' '+(tipy+18)+' '+(tipx-side*22)+' '+(tipy+6)+' Q '+(tx+side*10)+' '+(ty+25)+' '+(tx-side*9)+' '+(ty+11)+' Z" fill="url(#scarf)" stroke="#35151b" stroke-width="4" stroke-linejoin="round"/>'+
    snow(tx+side*26,ty+31,8)+
    '<path d="M '+lx+' '+ly+' Q '+mx+' '+(my+10)+' '+rx+' '+ry+'" fill="none" stroke="#35151b" stroke-width="27" stroke-linecap="round"/>'+
    '<path d="M '+lx+' '+ly+' Q '+mx+' '+(my+10)+' '+rx+' '+ry+'" fill="none" stroke="url(#scarf)" stroke-width="21" stroke-linecap="round"/>'+
    '<path d="M '+lx+' '+(ly-6)+' Q '+mx+' '+(my+3)+' '+rx+' '+(ry-6)+'" fill="none" stroke="#ff8892" stroke-width="2.5" stroke-linecap="round"/>'+
    snow(lx+dx*.27,ly+dy*.27+3,7)+snow(lx+dx*.74,ly+dy*.74+3,7)+
    '<ellipse cx="'+nx+'" cy="'+ny+'" rx="15" ry="13" fill="url(#nose)" stroke="#34151b" stroke-width="3.5"/>'+
    '<ellipse cx="'+(nx-4)+'" cy="'+(ny-5)+'" rx="5.2" ry="3.4" fill="#ffe2d7" opacity=".9"/>'
  );
  return [back,front];
}
async function generate(kind){
  const input=path.join(dir,'kenny-blue-'+kind+'-strip.png');
  const meta=await sharp(input).metadata();
  assert.equal(meta.width,W*N);assert.equal(meta.height,H);
  const frames=[];
  for(let i=0;i<N;i++){
    const raw=await sharp(input).extract({left:i*W,top:0,width:W,height:H}).ensureAlpha().raw().toBuffer();
    recolor(raw);
    const [back,front]=accessories(POSES[kind][i]);
    const character=await sharp(raw,{raw:{width:W,height:H,channels:4}}).png().toBuffer();
    const frame=await sharp(back).composite([{input:character},{input:front}]).png().toBuffer();
    const dimensions=await sharp(frame).metadata();
    assert.equal(dimensions.width,W);assert.equal(dimensions.height,H);
    frames.push({input:frame,left:i*W,top:0});
  }
  const target=path.join(out,'kenny-reindeer-'+kind+'-strip.png');
  await sharp({create:{width:W*N,height:H,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
    .composite(frames).png().toFile(target);
  console.log('PASS: regenerated '+kind+' — 4 original Kenny poses, '+W*N+' × '+H+' PNG');
}
(async()=>{
  await fs.mkdir(out,{recursive:true});
  await generate('idle');
  await generate('feed');
})().catch(error=>{console.error(error);process.exitCode=1;});
