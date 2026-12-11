'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async function(browser,base,screenshots){
 const ctx=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'}),page=await ctx.newPage();
 try{
  await page.addInitScript(()=>localStorage.setItem('studyverse_import_prompt_seen_v1','1'));
  await page.goto(base,{waitUntil:'load'});await page.waitForFunction(()=>window.StudyverseThemeSurfaces&&document.querySelector('.dashboard-grid'));
  const info=await page.evaluate(()=>({themes:Object.entries(window.StudyverseThemeSurfaces.themes).filter(([,t])=>t.material!=='palette').map(([id,t])=>({id,name:t.name||'Razor Syntax',geometry:t.geometry,material:t.material,palette:t.palette})),frames:Object.keys(window.StudyverseThemeSurfaces.frames)}));
  assert(info.themes.length>0);
  // Same real SVG renderer, identical sample content, separate nested contexts.
  await page.evaluate(themes=>{
   const gallery=document.createElement('section');gallery.id='sv-design-gallery';gallery.style.cssText='position:absolute;inset:0 auto auto 0;width:1320px;padding:18px;background:#11141a;z-index:30000;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;font:14px system-ui;box-sizing:border-box';
   for(const t of themes){
    const sample=document.createElement('section');sample.className='universe';sample.dataset.svContext='';sample.dataset.theme=t.id;sample.dataset.frame='none';
    Object.assign(sample.style,{minHeight:'0',height:'auto',display:'block',padding:'8px',background:t.palette.bg,color:t.palette.text,boxSizing:'border-box'});
    sample.innerHTML='<strong style="display:block;margin:4px 0 8px">'+t.name+'</strong><article data-sv-role="card" style="border:1px solid transparent;min-height:110px;padding:22px;box-sizing:border-box"><strong>Lernfortschritt</strong><p style="font-size:12px;margin:6px 0">Kapitel 2 · 70 %</p><div class="progress-track" style="height:12px"><i style="width:70%;height:100%;display:block"></i></div></article><div class="ux-content-scroll" style="height:28px;overflow:auto;margin-top:8px"><div style="height:64px">Scrollbar<br>Weitere Inhalte</div></div>';
    gallery.appendChild(sample);
   }
   document.body.appendChild(gallery);
  },info.themes);
  const gallery=page.locator('#sv-design-gallery');
  await page.waitForFunction(n=>document.querySelectorAll('#sv-design-gallery svg[data-sv-layer][data-sv-frame="none"]').length===n,info.themes.length);
  const snap=()=>page.evaluate(()=>Array.from(document.querySelectorAll('#sv-design-gallery article'),el=>({w:el.offsetWidth,h:el.offsetHeight,d:el.querySelector('[data-sv-material]').getAttribute('d'),fill:el.querySelector('[data-sv-material]').getAttribute('fill'),pattern:el.querySelector('[data-sv-theme-detail]').innerHTML,progress:getComputedStyle(el.querySelector('.progress-track i')).backgroundImage})));
  const before=await snap();assert.equal(new Set(before.map(x=>x.progress)).size,info.themes.length,'Unique progress styles');
  for(const frame of info.frames){
   await page.evaluate(id=>document.querySelectorAll('#sv-design-gallery > section').forEach(el=>el.dataset.frame=id),frame);
   await page.waitForFunction(({id,n})=>document.querySelectorAll('#sv-design-gallery svg[data-sv-layer][data-sv-frame="'+id+'"]').length===n,{id:frame,n:info.themes.length});
   assert.deepEqual(await snap(),before,'Geometry, material and progress invariant for '+frame);
   assert.equal(await gallery.locator('[data-sv-frame-decoration]').count(),frame==='none'?0:info.themes.length);
   if(frame==='none'||frame==='gold')await gallery.screenshot({path:path.join(screenshots,'theme2-all-'+frame+'.png')});
  }
  await page.evaluate(()=>{const root=document.querySelector('#sv-design-gallery');root.style.filter='grayscale(1)';root.querySelectorAll(':scope > section').forEach(el=>el.dataset.frame='gold');});
  await page.waitForFunction(()=>document.querySelectorAll('#sv-design-gallery svg[data-sv-frame="gold"]').length===20);
  await gallery.screenshot({path:path.join(screenshots,'theme2-all-grayscale.png')});
  await gallery.evaluate(el=>el.remove());
  console.log('PASS '+info.themes.length+' themes × '+info.frames.length+' frames; identical material and geometry, unique progress designs');
  // Real application: equip via local fixture, no production account. Each theme gets a profile view.
  for(const t of info.themes){
   await page.evaluate(id=>{const p=JSON.parse(localStorage.getItem('studyverse_profile_v1')||'{}');Object.assign(p,{xp:55,tokens:123,nickname:'Theme Design Test',shopDropMigrationV1:true,inventory:[id,'goldframe'],equipped:{theme:id,frame:'gold',banner:'default',avatar:'🧪',atm:'none',font:'standard',fx:'none',title:''}});localStorage.setItem('studyverse_profile_v1',JSON.stringify(p));},t.id);
   await page.goto(base+'#/profile',{waitUntil:'load'});await page.reload({waitUntil:'load'});
   await page.waitForFunction(id=>document.querySelector('.own-player-card svg[data-sv-layer]')?.dataset.svTheme===id,t.id);
   const p=page.locator('.own-player-card [role="progressbar"]');assert.equal(await p.getAttribute('aria-valuenow'),'50');assert.equal(await p.locator('i').evaluate(el=>el.style.width),'50%');
   assert.equal(await page.locator('.own-player-card svg[data-sv-layer]').getAttribute('data-sv-frame'),'gold');
   assert.equal(await page.locator('.own-player-card svg[data-sv-layer]').getAttribute('data-sv-geometry'),t.geometry);
   assert(await page.locator('.profile-xp-value').isVisible());
   if(['sakura','paper','hologram','dsai_neural','cosmic','sharp_theme'].includes(t.id))await page.screenshot({path:path.join(screenshots,'theme2-profile-'+t.id+'.png')});
  }
  console.log('PASS '+info.themes.length+' real profile XP bars and frame combinations');
 }finally{await ctx.close();}
};
