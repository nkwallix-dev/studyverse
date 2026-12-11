'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const api=require('../public/shared/theme-surfaces.js');
const code=ts.transpileModule(fs.readFileSync('src/app/shop-items.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const mod={exports:{}};new Function('module','exports',code)(mod,mod.exports);
const catalog=mod.exports.SHOP_ITEMS;
assert(catalog.length>0);
for(const item of catalog){
 if(item.group==='theme')assert.equal(api.resolve(item.equip||item.id,'none').themeId,item.equip||item.id,item.id);
 if(item.group==='frame'){
  assert.equal(api.resolve('base',item.equip||item.id).frameId,item.equip||item.id,item.id);
  assert.equal(api.resolve('base',item.id).frameId,item.equip||item.id,item.id+' alias');
 }
}
for(const theme of ['base','gold','ocean','chem_reactor'])assert.equal(api.resolve(theme,'none').themeId,theme);
for(const frame of ['none','glass','kenny_fossil'])assert.equal(api.resolve('base',frame).frameId,frame);
for(const unknown of ['unknown','__proto__','constructor',null,undefined]){
 assert.equal(api.resolve(unknown,unknown).themeId,'base');assert.equal(api.resolve(unknown,unknown).frameId,'none');
}
for(const g of api.geometries)for(const [w,h] of [[320,60],[88,150],[5,4],[1,1],[1440,900]])for(const inset of [0,1,4,20]){
 const d=api.contour(w,h,g,12,14,inset);assert(d.startsWith('M')&&d.endsWith('Z')&&!/NaN|Infinity/.test(d));
}
assert.notEqual(api.contour(220,90,'chamfer'),api.contour(220,90,'rounded'));
assert.notEqual(api.contour(220,90,'chamfer'),api.contour(220,90,'chamfer',12,14,4));
assert.equal(api.resolve('sharp_cutline','gold').theme.geometry,'chamfer');
assert.equal(api.resolve('sharp_cutline','gold').theme.material,'carbon');
assert.equal(api.resolve('cosmic','gold').theme.geometry,'rounded');
const designed=Object.entries(api.themes).filter(([,t])=>t.material!=='palette');
const catalogThemeIds=new Set(catalog.filter(i=>i.group==='theme').map(i=>i.equip||i.id));
assert.deepEqual(new Set(designed.map(([id])=>id)),catalogThemeIds,'Every catalog theme must have its own design');
assert.equal(new Set(designed.map(([,t])=>t.material)).size,designed.length);
assert.equal(new Set(designed.map(([,t])=>t.progress)).size,designed.length);
for(const [id,t] of designed)for(const frame of Object.keys(api.frames))assert.equal(api.resolve(id,frame).theme,t);
assert(Object.isFrozen(api.themes)&&Object.isFrozen(api.frames.gold));
const {contrastRatio,frameBacking}=require('../public/shared/theme-engine/contrast.js');
for(const [id,t] of designed){
 for(const bg of ['bg','card','card2','sidebar'])for(const fg of ['text','muted']){
  assert(contrastRatio(t.palette[fg],t.palette[bg])>=4.5,id+' '+fg+' on '+bg);
 }
 const fill=['sakura','paper'].includes(id)?t.palette.accent2:t.palette.accent;
 assert(contrastRatio(t.buttonInk||'#111114',fill)>=4.5,id+' button text');
 assert(contrastRatio(t.palette.accent,t.palette.card2)>=3,id+' scrollbar');
 for(const [frameId,frame] of Object.entries(api.frames))if(frameId!=='none'){
  const under=frameBacking(frame,t.palette.card);
  assert(contrastRatio(frame.color,t.palette.card)>=3||(under&&contrastRatio(under,t.palette.card)>=3),id+' / '+frameId);
 }
}
console.log('PASS Theme 2 palette contrast, buttons, scrollbars and frame backings');
console.log('PASS Theme 2 registry: '+Object.keys(api.themes).length+' themes, '+Object.keys(api.frames).length+' frames, aliases and responsive geometry');
