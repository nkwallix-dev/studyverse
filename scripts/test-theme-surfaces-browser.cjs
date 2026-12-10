'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async function(browser,base,screenshots){
 const viewports=[[320,568],[390,800],[768,1024],[1280,720],[1366,768],[1600,900],[1920,1080],[640,360]];
 for(const [width,height] of viewports){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await context.newPage();
  try{
   await page.addInitScript(()=>localStorage.setItem('studyverse_import_prompt_seen_v1','1'));
   await page.goto(base,{waitUntil:'load'});
   await page.waitForFunction(()=>window.StudyverseThemeSurfaces&&document.querySelector('.ux-shell .dashboard-grid'));
   // One technical test surface in the real Angular page, with a nested preview context.
   // Legacy surfaces remain unmarked: compare same legacy node before/after renderer use.
   const legacy=await page.evaluate(()=>{
    const root=document.querySelector('.ux-shell');
    const card=root.querySelector('.activity-card,.stat,.subject-card');
    const style=card&&getComputedStyle(card);
    return style?[style.borderColor,style.borderRadius,style.backgroundColor,style.boxShadow]:null;
   });
   await page.evaluate(()=>{
    const outer=document.createElement('section');outer.id='sv-test-context';outer.dataset.svContext='';outer.dataset.theme='sharp_cutline';outer.dataset.frame='gold';
    Object.assign(outer.style,{position:'fixed',inset:'12px 12px auto',maxWidth:'420px',zIndex:'10000',padding:'12px',background:'#111114',color:'#fff'});
    outer.innerHTML='<div data-sv-surface="card" data-sv-geometry="chamfer" style="padding:16px;border:1px solid #52617f"><button id="sv-test-button">Fokus</button><p>Text bleibt normaler DOM-Inhalt.</p></div><div data-sv-context data-theme="base" data-frame="dashed"><div data-sv-surface="preview" style="padding:10px;border:1px solid #52617f">Eigene Vorschau</div></div>';
    document.body.appendChild(outer);
   });
   const surface=page.locator('#sv-test-context > [data-sv-surface]');
   const layer=surface.locator(':scope > svg[data-sv-layer]');
   await layer.waitFor();await page.waitForFunction(()=>document.querySelector('#sv-test-context > [data-sv-surface] svg')?.dataset.svFrame==='gold');
   const snapshot=()=>surface.evaluate(el=>({width:el.offsetWidth,height:el.offsetHeight,shape:el.querySelector('[data-sv-material]').getAttribute('d'),material:el.querySelector('[data-sv-material]').getAttribute('fill'),content:el.innerText,clip:getComputedStyle(el).clipPath}));
   const before=await snapshot();
   assert.equal(await surface.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
   assert.equal(before.clip,'none');assert.equal(await layer.getAttribute('aria-hidden'),'true');
   assert.equal(await layer.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
   const nested=page.locator('#sv-test-context [data-sv-surface="preview"] svg[data-sv-layer]');
   await nested.waitFor();assert.equal(await nested.getAttribute('data-sv-frame'),'dashed');assert.equal(await nested.getAttribute('data-sv-theme'),'base');
   await page.locator('#sv-test-button').focus();assert(await page.locator('#sv-test-button').evaluate(el=>document.activeElement===el));
   const frameIds=await page.evaluate(()=>Object.keys(window.StudyverseThemeSurfaces.frames));
   for(const id of frameIds){
    await page.evaluate(id=>document.querySelector('#sv-test-context').dataset.frame=id,id);
    await page.waitForFunction(id=>document.querySelector('#sv-test-context > [data-sv-surface] svg').dataset.svFrame===id,id);
    assert.deepEqual(await snapshot(),before,'Frame must preserve geometry/content/material: '+id);
    assert.equal(await nested.getAttribute('data-sv-frame'),'dashed');
    assert.equal(await surface.locator(':scope > svg[data-sv-layer]').count(),1);
    assert.equal(await layer.locator('[data-sv-frame-decoration]').count(),id==='none'?0:1);
   }
   await page.evaluate(()=>{const e=document.querySelector('#sv-test-context');e.dataset.frame='unknown';e.dataset.theme='unknown';});
   await page.waitForFunction(()=>{const s=document.querySelector('#sv-test-context > [data-sv-surface] svg');return s.dataset.svTheme==='base'&&s.dataset.svFrame==='none'});
   await surface.evaluate(el=>{el.querySelector('p').textContent+=' '+('Dynamisch wachsender Inhalt. '.repeat(5));});
   await page.waitForFunction(h=>document.querySelector('#sv-test-context > [data-sv-surface]').clientHeight>h-2,before.height);
   await page.waitForFunction(shape=>document.querySelector('#sv-test-context [data-sv-material]').getAttribute('d')!==shape,before.shape);
   if(width===390||width===1366)await page.locator('#sv-test-context').screenshot({path:path.join(screenshots,'theme2-engine-'+width+'.png')});
   await surface.evaluate(el=>el.removeAttribute('data-sv-surface'));
   await page.waitForFunction(()=>!document.querySelector('#sv-test-context > div:first-child > svg[data-sv-layer]'));
   await page.evaluate(()=>document.querySelector('#sv-test-context').remove());
   const after=await page.evaluate(()=>{
    const card=document.querySelector('.ux-shell').querySelector('.activity-card,.stat,.subject-card');
    const style=card&&getComputedStyle(card);return style?[style.borderColor,style.borderRadius,style.backgroundColor,style.boxShadow]:null;
   });
   assert.deepEqual(after,legacy,'Legacy surface remains unchanged');
   console.log('PASS Theme 2 geometry and frame isolation '+width+'x'+height);
  }finally{await context.close();}
 }
 // Standalone uses exactly the same engine, without changing its existing trainer surfaces.
 const context=await browser.newContext({viewport:{width:390,height:800}});
 try{
  const page=await context.newPage();await page.goto(base+'nscs/smue-02/',{waitUntil:'load'});
  await page.waitForFunction(()=>window.StudyverseThemeSurfaces);
  await page.evaluate(()=>{const card=document.createElement('div');card.dataset.svSurface='panel';card.dataset.svGeometry='chamfer';card.dataset.svFrame='gold';card.textContent='Gemeinsame Engine';card.style.cssText='position:fixed;top:10px;left:10px;width:200px;height:80px;padding:12px;z-index:10000';document.body.appendChild(card);});
  await page.locator('[data-sv-surface="panel"] svg[data-sv-layer]').waitFor();
  assert.equal(await page.locator('[data-sv-surface="panel"] svg').getAttribute('data-sv-frame'),'gold');
 }finally{await context.close();}
 // Real shop/Spind thumbnail, not just a synthetic fixture.
 const real=await browser.newContext({viewport:{width:1366,height:768}});
 try{
  const page=await real.newPage();await page.addInitScript(()=>{localStorage.setItem('studyverse_import_prompt_seen_v1','1');localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:0,nickname:'ThemeTest',inventory:['goldframe','pixel','legend'],shopDropMigrationV1:true,equipped:{theme:'base',frame:'gold',atm:'none',fx:'none',font:'standard',banner:'default',avatar:'🧪',title:''}}));});
  await page.goto(base+'#/locker',{waitUntil:'load'});
  const slot=page.locator('.locker-grid [data-slot="frame"]');await slot.waitFor();
  await slot.locator('svg[data-sv-layer]').waitFor();
  assert.equal(await slot.locator('svg[data-sv-layer]').getAttribute('data-sv-frame'),'gold');
  await slot.click();const choice=page.locator('.locker-choice[data-item="pixel"]');await choice.waitFor();await choice.locator('svg[data-sv-layer]').waitFor();assert.equal(await choice.locator('svg[data-sv-layer]').getAttribute('data-sv-frame'),'pixel');
  await page.screenshot({path:path.join(screenshots,'theme2-real-locker-1366.png')});
 }finally{await real.close();}
 console.log('PASS shared Theme 2 renderer in Angular, NetVerse and real locker');
};
