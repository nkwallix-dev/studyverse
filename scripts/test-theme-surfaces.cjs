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
assert.equal(designed.length,20);
assert.equal(new Set(designed.map(([,t])=>t.material)).size,20);
assert.equal(new Set(designed.map(([,t])=>t.progress)).size,20);
for(const [id,t] of designed)for(const frame of Object.keys(api.frames))assert.equal(api.resolve(id,frame).theme,t);
assert(Object.isFrozen(api.themes)&&Object.isFrozen(api.frames.gold));
console.log('PASS Theme 2 registry: '+Object.keys(api.themes).length+' themes, '+Object.keys(api.frames).length+' frames, aliases and responsive geometry');
