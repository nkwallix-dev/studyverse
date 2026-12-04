// Extract complete poses from the original atlas; never redraw or rescale artwork.
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');

const dir = path.resolve(__dirname, '../src/assets/kenny/skins');
const out = path.join(dir, 'reindeer-frames');
const W = 512, H = 688, N = 8;
async function split(kind) {
  const input = path.join(dir, 'kenny-reindeer-' + kind + '-strip.png');
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.width, W*N, kind + ' atlas width');
  assert.equal(info.height, H, kind + ' atlas height');
  assert.equal(info.channels, 4);
  // Locate the transparent gutter nearest each expected cell boundary.
  const columns = Array.from({length:info.width}, (_,x) => {
    let count=0;
    for(let y=0;y<H;y++) if(data[(y*info.width+x)*4+3]>32) count++;
    return count;
  });
  const seams=[0];
  for(let i=1;i<N;i++){
    const nominal=i*W;
    let best=nominal, score=Infinity;
    for(let x=nominal-28;x<=nominal+28;x++){
      const n=(columns[x-1]+columns[x])*100+Math.abs(x-nominal);
      if(n<score){score=n;best=x;}
    }
    assert(columns[best-1]+columns[best]<=8, kind+' frame '+i+' has no transparent gutter');
    seams.push(best);
  }
  seams.push(info.width);
  for(let i=0;i<N;i++){
    const left=seams[i], right=seams[i+1];
    let first=left,last=right-1;
    while(first<right&&!columns[first])first++;
    while(last>=left&&!columns[last])last--;
    assert(last>=first && last-first+1<=W,kind+' pose does not fit frame '+i);
    // Keep the nominal anchor wherever possible. Shift only enough to avoid clipping.
    const origin=Math.max(last-W+1,Math.min(first,i*W));
    const a=Math.max(left,origin), b=Math.min(right,origin+W);
    const pixels=await sharp(input).extract({left:a,top:0,width:b-a,height:H}).png().toBuffer();
    const file=path.join(out,'reindeer-'+kind+'-'+i+'.png');
    await sharp({create:{width:W,height:H,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
      .composite([{input:pixels,left:a-origin,top:0}]).png().toFile(file);
  }
  console.log('PASS: Reindeer '+kind+' — 8 independent '+W+'x'+H+' frames; gutters '+seams.join(','));
}
(async()=>{await fs.mkdir(out,{recursive:true});await split('idle');await split('feed');})()
  .catch(error=>{console.error(error);process.exitCode=1;});
