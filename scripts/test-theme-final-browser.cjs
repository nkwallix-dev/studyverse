'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
module.exports=async function(browser,base,screenshots,{engine='chromium',capture=true}={}){
 const ctx=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'}),page=await ctx.newPage();
 const failures=[];page.on('pageerror',e=>failures.push(e.message));
 try{
  await page.addInitScript(()=>localStorage.setItem('studyverse_import_prompt_seen_v1','1'));
  await page.goto(base,{waitUntil:'load'});
  await page.waitForFunction(()=>window.StudyverseThemeSurfaces&&document.querySelector('.dashboard-grid'));
  const info=await page.evaluate(()=>({themes:Object.keys(window.StudyverseThemeSurfaces.themes),frames:Object.keys(window.StudyverseThemeSurfaces.frames),designed:Object.entries(window.StudyverseThemeSurfaces.themes).filter(([,t])=>t.material!=='palette').map(([id])=>id)}));
  // Complete registry matrix on the real renderer and role adapter. Legacy
  // entries use the explicit surface API; their existing app CSS remains intact.
  await page.evaluate(({themes,designed})=>{
   const g=document.createElement('section');g.id='sv-final-matrix';
   g.style.cssText='position:absolute;inset:0 auto auto 0;width:1320px;padding:12px;background:#141720;color:#fff;z-index:30000;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;font:13px system-ui;box-sizing:border-box';
   for(const id of themes){
    const t=window.StudyverseThemeSurfaces.themes[id],block=document.createElement('section');
    block.dataset.svContext='';block.dataset.theme=id;block.dataset.frame='none';
    block.style.cssText='background:var(--bg);color:var(--text);padding:10px;display:grid;gap:7px;min-width:0;box-sizing:border-box';
    const title=document.createElement('strong');title.textContent=id+' · '+t.geometry;block.appendChild(title);
    for(const [role,size] of [['card',118],['profile',68]]){
     const surface=document.createElement('article');
     if(designed.includes(id))surface.dataset.svRole=role;else surface.dataset.svSurface=role;
     surface.dataset.matrixRole=role;surface.style.cssText='box-sizing:border-box;border:1px solid transparent;min-height:'+size+'px;padding:15px;display:grid;align-content:center;gap:5px;width:'+(role==='card'?'100%':'180px');
     surface.innerHTML='<strong>Studyverse · '+role+'</strong><button class="btn primary" style="min-height:24px;max-width:100%;font-size:11px">70 % · Weiter</button>';
     surface.querySelector('button').addEventListener('click',()=>surface.dataset.clicked='yes');
     block.appendChild(surface);
    }
    const sc=document.createElement('div');sc.className='ux-content-scroll';sc.style.cssText='height:28px;overflow:auto';sc.tabIndex=0;sc.innerHTML='<div style="height:84px">Scroll-Test</div>';block.appendChild(sc);
    g.appendChild(block);
   }
   document.body.appendChild(g);
  },info);
  const gallery=page.locator('#sv-final-matrix'),count=info.themes.length*2;
  const wait=frame=>page.waitForFunction(({frame,count})=>document.querySelectorAll('#sv-final-matrix svg[data-sv-layer][data-sv-frame="'+frame+'"]').length===count,{frame,count});
  const read=()=>page.evaluate(()=>{
   const api=window.StudyverseThemeSurfaces;
   return [...document.querySelectorAll('#sv-final-matrix article')].map(el=>{
    const ctx=el.parentElement,id=ctx.dataset.theme,frameId=ctx.dataset.frame,t=api.themes[id],f=api.frames[frameId],svg=el.querySelector('svg[data-sv-layer]'),material=svg.querySelector('[data-sv-material]'),primary=svg.querySelector('[data-sv-frame-primary]'),backing=svg.querySelector('[data-sv-frame-contrast]');
    const w=el.clientWidth,h=el.clientHeight;
    const expect=api.contour(w,h,t.geometry,t.radius,t.cut,.5);
    const expectedFrame=api.contour(w,h,t.geometry,t.radius,t.cut,Math.max(1,f.width/2+.5)+(backing?1.4:0));
    const native=getComputedStyle(el);
    if(material.getAttribute('d')!==expect||svg.dataset.svTheme!==id||svg.dataset.svGeometry!==t.geometry)throw Error(id+' material contour mismatch');
    if(t.palette&&material.getAttribute('fill')!==t.palette.card)throw Error(id+' wrong material color');
    if(frameId==='none'?!!primary:!primary||primary.getAttribute('d')!==expectedFrame||Number(primary.getAttribute('stroke-width'))!==f.width)throw Error(id+' '+frameId+' wrong primary contour');
    if(primary&&f.kind==='dashed'&&primary.getAttribute('stroke-dasharray')!=='7 4')throw Error('Missing dash motif');
    if(primary&&f.kind==='double'&&svg.querySelector('[data-sv-frame-decoration]').querySelectorAll('path').length<2)throw Error('Missing double contour');
    if(primary&&['pixel','packets','nodes'].includes(f.kind)&&!svg.querySelector('[data-sv-frame-decoration] :is(rect,circle)'))throw Error('Missing frame motif');
    if(primary&&['gradient','safety'].includes(f.kind)&&!primary.getAttribute('stroke').startsWith('url('))throw Error('Missing frame pattern');
    if(backing&&backing.getAttribute('d')!==expectedFrame)throw Error('Backing detached');
    if(svg.getAttribute('aria-hidden')!=='true'||getComputedStyle(svg).pointerEvents!=='none'||native.clipPath!=='none'||native.borderTopColor!=='rgba(0, 0, 0, 0)')throw Error(id+' overlay/native frame conflict');
    if(el.querySelectorAll(':scope > svg[data-sv-layer]').length!==1||el.scrollWidth>el.clientWidth+4||el.scrollHeight>el.clientHeight+4)throw Error(id+' duplicate layer or content overflow');
    return {id,role:el.dataset.matrixRole,w:el.offsetWidth,h:el.offsetHeight,d:expect,fill:material.getAttribute('fill'),content:el.innerText,detail:svg.querySelector('[data-sv-theme-detail]')?.innerHTML||''};
   });
  });
  await wait('none');const baseline=await read();
  for(const frame of info.frames){
   await page.evaluate(frame=>document.querySelectorAll('#sv-final-matrix > section').forEach(el=>el.dataset.frame=frame),frame);
   await wait(frame);
   assert.deepEqual(await read(),baseline,'Frame must preserve geometry, size, content, material '+frame);
   assert.equal(await gallery.locator('[data-sv-frame-decoration]').count(),frame==='none'?0:count);
   const unique=await page.evaluate(()=>{const ids=[...document.querySelectorAll('#sv-final-matrix svg [id]')].map(el=>el.id);return ids.length===new Set(ids).size;});
   assert(unique,'SVG IDs must be unique');
   if(capture)await gallery.screenshot({path:path.join(screenshots,'theme5-matrix-'+frame+'.png')});
  }
  const action=gallery.locator('[data-theme="sharp_cutline"] article button').first();
  await action.focus();assert(await action.evaluate(el=>document.activeElement===el));
  await page.keyboard.press('Enter');assert.equal(await action.locator('..').getAttribute('data-clicked'),'yes');
  const sc=gallery.locator('[data-theme="paper"] .ux-content-scroll');
  assert.notEqual(await sc.evaluate(el=>getComputedStyle(el).scrollbarColor),'auto');
  await sc.focus();await page.keyboard.press('End');await page.waitForFunction(()=>document.querySelector('#sv-final-matrix [data-theme="paper"] .ux-content-scroll').scrollTop>0);
  await gallery.evaluate(el=>el.remove());
  await page.waitForFunction(()=>!document.querySelector('#sv-final-matrix'));
  // All designed pairs on a productive dashboard card, at desktop and
  // narrow/reflow widths. Existing real equip and reload tests remain intact.
  for(const width of (engine==='chromium'?[1366,390]:[390])){
   await page.setViewportSize({width,height:850});
   await page.goto(base+'#/',{waitUntil:'load'});
   await page.locator('.dashboard-grid').waitFor();
   const tested=await page.evaluate(async ({designed,frames})=>{
    const root=document.querySelector('.ux-shell'),card=root.querySelector('.dashboard-view [data-sv-role="card"]'),api=window.StudyverseThemeSurfaces;
    if(!card)throw Error('No productive dashboard card');
    const original={theme:root.dataset.theme,frame:root.dataset.frame};
    const ready=async(theme,frame)=>{
     root.dataset.theme=theme;root.dataset.frame=frame;
     for(let i=0;i<80;i++){
      await new Promise(requestAnimationFrame);
      const svg=card.querySelector(':scope > svg[data-sv-layer]');
      if(svg?.dataset.svTheme===theme&&svg.dataset.svFrame===frame)return svg;
     }
     throw Error('Dashboard surface did not update '+theme+'/'+frame);
    };
    let n=0;
    for(const theme of designed){
     const t=api.themes[theme];await ready(theme,'none');
     const size=[card.offsetWidth,card.offsetHeight];
     for(const frame of frames){
      const svg=await ready(theme,frame);
      const material=svg.querySelector('[data-sv-material]'),primary=svg.querySelector('[data-sv-frame-primary]');
      if(material.getAttribute('d')!==api.contour(card.clientWidth,card.clientHeight,t.geometry,t.radius,t.cut,.5)||material.getAttribute('fill')!==t.palette.card)throw Error('Wrong real dashboard material '+theme);
      if(card.offsetWidth!==size[0]||card.offsetHeight!==size[1])throw Error('Frame shifted real card '+theme+'/'+frame);
      if(frame!=='none'&&!primary)throw Error('No productive frame '+theme+'/'+frame);
      n++;
     }
    }
    root.dataset.theme=original.theme||'base';root.dataset.frame=original.frame||'none';
    for(let i=0;i<80&&card.querySelector('svg[data-sv-layer]');i++)await new Promise(requestAnimationFrame);
    if(card.querySelector('svg[data-sv-layer]'))throw Error('Legacy fallback retained SVG');
    return n;
   },info);
   assert.equal(tested,info.designed.length*info.frames.length);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'Dashboard horizontal overflow');
   console.log('PASS '+engine+' real dashboard '+width+'px '+tested+' combinations');
  }
  assert.deepEqual(failures,[],'Runtime exceptions');
  const report={engine,themeVariants:info.themes,frameVariants:info.frames,uniquePairs:info.themes.length*info.frames.length,rendererRoleSizes:count*info.frames.length,roleSizes:['card/118px','profile/68px'],productiveDashboardPairs:info.designed.length*info.frames.length,productiveWidths:engine==='chromium'?[1366,390]:[390],legacy:'explicit shared renderer plus native app fallback',screenshots:capture};
  fs.writeFileSync(path.join(screenshots,'theme5-matrix-'+engine+'.json'),JSON.stringify(report,null,2));
  console.log('PASS '+engine+' full '+report.uniquePairs+' theme/frame pairs, '+report.rendererRoleSizes+' role/size checks; keyboard, scroll and cleanup');
 }finally{await ctx.close();}
};
