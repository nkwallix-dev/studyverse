'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async function(browser,base,screenshots){
 const views=[[320,568],[390,800],[768,1024],[1280,720],[1366,768],[1600,900],[1920,1080],[640,360]];
 for(const [width,height] of views){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await context.newPage();
  try{
   await page.addInitScript(()=>{localStorage.setItem('studyverse_import_prompt_seen_v1','1');if(!localStorage.getItem('studyverse_profile_v1'))localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:55,tokens:123,nickname:'Razor Test',inventory:['sharp_cutline','goldframe','pixel','legend'],shopDropMigrationV1:true,claimedLevels:{},activity:[],equipped:{theme:'sharp_cutline',frame:'gold',atm:'none',fx:'none',font:'standard',banner:'default',avatar:'🧪',title:''}}));});
   await page.goto(base,{waitUntil:'load'});
   await page.waitForFunction(()=>document.querySelector('.dashboard-view [data-sv-auto] svg[data-sv-layer]')?.dataset.svTheme==='sharp_cutline');
   const real=page.locator('.dashboard-view [data-sv-auto]').first();
   const geometry=()=>real.evaluate(el=>({w:el.offsetWidth,h:el.offsetHeight,d:el.querySelector('[data-sv-material]').getAttribute('d'),background:getComputedStyle(el).backgroundColor,border:getComputedStyle(el).borderTopWidth,radius:getComputedStyle(el).borderTopLeftRadius}));
   const original=await geometry();
   assert.equal(original.background,'rgba(0, 0, 0, 0)');assert.equal(original.radius,'0px');
   const frameIds=await page.evaluate(()=>Object.keys(window.StudyverseThemeSurfaces.frames));
   for(const id of frameIds){
    await page.evaluate(id=>document.querySelector('.ux-shell').dataset.frame=id,id);
    await page.waitForFunction(id=>document.querySelector('.dashboard-view [data-sv-auto] svg[data-sv-layer]')?.dataset.svFrame===id,id);
    assert.deepEqual(await geometry(),original,'Real dashboard frame cannot change shape: '+id);
   }
   await page.evaluate(()=>document.querySelector('.ux-shell').dataset.frame='gold');
   await page.waitForFunction(()=>document.querySelector('.dashboard-view [data-sv-auto] svg')?.dataset.svFrame==='gold');
   if(width===390||width===1366)await page.screenshot({path:path.join(screenshots,'razor-dashboard-'+width+'.png')});
   await page.locator('.top-profile-link').click();
   await page.locator('.own-player-card[data-sv-auto] svg[data-sv-layer]').waitFor();
   assert.equal(await page.locator('.own-player-card [role="progressbar"]').getAttribute('aria-valuenow'),'50');
   assert.match(await page.locator('.own-player-card [role="progressbar"] i').evaluate(el=>getComputedStyle(el).backgroundImage),/repeating-linear-gradient/);
   assert.equal(await page.locator('.own-player-card').evaluate(el=>getComputedStyle(el).borderTopColor),'rgba(0, 0, 0, 0)');
   assert.match(await page.locator('.profile-xp-value').innerText(),/50 %/);
   if(width===390||width===1366)await page.screenshot({path:path.join(screenshots,'razor-profile-'+width+'.png')});
   await page.locator('.profile-style-link').click();
   const locker=page.locator('.locker-profile[data-sv-auto] svg[data-sv-layer]');
   await locker.waitFor();assert.equal(await locker.getAttribute('data-sv-geometry'),'chamfer');
   assert(await page.locator('.locker-profile[data-sv-auto]').evaluate(el=>parseFloat(getComputedStyle(el).paddingTop)>=8),'Banner must leave the top contour exposed');
   if(width===390||width===1366)await page.screenshot({path:path.join(screenshots,'razor-locker-'+width+'.png')});
   const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
   assert.equal(state.xp,55);assert.equal(state.tokens,123);assert.equal(state.equipped.frame,'gold');assert.equal(state.equipped.theme,'sharp_cutline');
   if(width===1366){
    await page.reload();await locker.waitFor();assert.equal(await locker.getAttribute('data-sv-frame'),'gold');
    await page.locator('.locker-grid [data-slot="frame"]').click();
    await page.locator('.locker-choice[data-item="pixel"]').click();
    await page.waitForFunction(()=>document.querySelector('.locker-profile[data-sv-auto] svg')?.dataset.svFrame==='pixel');
    assert.equal(await locker.getAttribute('data-sv-geometry'),'chamfer');
    await page.reload();await locker.waitFor();assert.equal(await locker.getAttribute('data-sv-frame'),'pixel','Reload must retain actual equipped frame');
    await page.locator('.locker-choice[data-item="goldframe"]').click();
    await page.waitForFunction(()=>document.querySelector('.locker-profile[data-sv-auto] svg')?.dataset.svFrame==='gold');
    await page.locator('.locker-back').click();
    await page.locator('.navigation button[aria-label="Lernwelten"]').click();
    await page.locator('.subject-card[data-sv-auto] svg[data-sv-layer]').first().waitFor();
    assert.equal(await page.locator('.subject-card[data-sv-auto] svg[data-sv-layer]').first().getAttribute('data-sv-geometry'),'chamfer');
    await page.locator('.navigation button[aria-label="Item-Shop"]').click();
    await page.getByRole('tab',{name:'Entdecken'}).click();
    await page.locator('.store-item[data-item="cosmic"]').click();
    await page.locator('.preview-before .shop-frame-card[data-sv-auto] svg[data-sv-layer]').first().waitFor();
    await page.locator('.preview-after .shop-frame-card[data-sv-auto] svg[data-sv-layer]').first().waitFor();
    assert.equal(await page.locator('.preview-after .shop-frame-card svg[data-sv-layer]').first().getAttribute('data-sv-theme'),'cosmic');
    assert.equal(await page.locator('.preview-after .shop-frame-card svg[data-sv-layer]').first().getAttribute('data-sv-geometry'),'rounded');
    assert.equal(await page.locator('.preview-after .shop-live-stage').getAttribute('data-theme'),'cosmic');
    await page.locator('.store-back').click();
    await page.locator('.navigation button[aria-label="Spind"]').click();
    await page.locator('.locker-grid').waitFor();

    // Gallery is inserted exclusively in CI, using the same actual renderer.
    await page.evaluate(ids=>{
     const root=document.createElement('section');root.id='razor-gallery';root.className='universe';root.dataset.theme='sharp_cutline';root.dataset.svContext='';
     root.style.cssText='position:absolute;left:0;top:0;width:1160px;z-index:20000;background:#111114;color:#f3f4f7;padding:24px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;box-sizing:border-box;font-family:system-ui';
     for(const id of ids){
      const ctx=document.createElement('section');ctx.dataset.svContext='';ctx.dataset.theme='sharp_cutline';ctx.dataset.frame=id;ctx.style.cssText='display:grid;gap:8px;min-width:0;padding:4px';
      const label=document.createElement('strong');label.textContent=id;ctx.appendChild(label);
      for(const size of [100,62]){
       const tile=document.createElement('article');tile.dataset.svSurface='card';tile.style.cssText='padding:18px;border:1px solid transparent;min-height:'+size+'px;display:grid;align-content:center;gap:4px';
       tile.innerHTML='<strong>Razor Syntax</strong><small>Carbon · Kontur · Material</small>';ctx.appendChild(tile);
      }
      root.appendChild(ctx);
     }
     document.body.appendChild(root);
    },frameIds);
    await page.waitForFunction(n=>document.querySelectorAll('#razor-gallery svg[data-sv-layer][data-sv-frame]').length===2*n,frameIds.length);
    await page.locator('#razor-gallery').screenshot({path:path.join(screenshots,'razor-all-frames-gallery.png')});
    await page.evaluate(()=>document.querySelector('#razor-gallery').remove());
   }
   console.log('PASS Razor real surfaces + '+frameIds.length+' frames '+width+'x'+height);
  }finally{await context.close();}
 }
 // Real XP progression, including rounded 100% just before the next level.
 for(const [xp,percent] of [[0,0],[1,1],[55,50],[109,99],[439,100],[440,0]]){
  const ctx=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  try{
   const page=await ctx.newPage();
   await page.addInitScript(xp=>{localStorage.setItem('studyverse_import_prompt_seen_v1','1');localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp,tokens:123,nickname:'XP Test',inventory:['sharp_cutline'],shopDropMigrationV1:true,claimedLevels:{},activity:[],equipped:{theme:'sharp_cutline',frame:'none'}}));},xp);
   await page.goto(base,{waitUntil:'load'});await page.locator('.top-profile-link').click();
   const progress=page.locator('.own-player-card [role="progressbar"]');await progress.waitFor();
   assert.equal(await progress.getAttribute('aria-valuenow'),String(percent),'XP rounding '+xp);
   assert.equal(await progress.locator('i').evaluate(el=>el.style.width),percent+'%');
   assert.match(await page.locator('.profile-xp-value').innerText(),new RegExp('^'+percent+' %'));
  }finally{await ctx.close();}
 }
 console.log('PASS actual XP values 0, 1, 50, 99, 100 percent and level rollover');
};
