// Real Chromium mobile smoke test for Studyverse, Chemverse, Dsaiverse and Sharpverse.
// Run after: npm run build -- --base-href /studyverse/ --output-path dist/site
// Requires the Playwright package and Google Chrome/Chromium on the test runner.
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium,firefox}=require('playwright');

const root=path.resolve('dist/site/browser');
const screenshots=path.resolve('mobile-screenshots');
const contentTypes={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json',
 '.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp',
 '.jpg':'image/jpeg','.woff2':'font/woff2','.ico':'image/x-icon'
};
function binaryPath(){
 if(process.env.CHROME_BIN&&fs.existsSync(process.env.CHROME_BIN))return process.env.CHROME_BIN;
 for(const name of ['google-chrome','google-chrome-stable','chromium','chromium-browser']){
  try{return execFileSync('which',[name],{encoding:'utf8'}).trim()}catch{}
 }
 throw Error('No system Google Chrome or Chromium found for mobile visual test');
}
const server=http.createServer((request,response)=>{
 let pathname;
 try{pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname)}catch{response.writeHead(400).end();return}
 if(!pathname.startsWith('/studyverse/')){response.writeHead(404).end();return}
 if(pathname==='/studyverse/cloud-config.json'){
  // Keep the test fully local: no Firebase credentials or live account requests.
  response.writeHead(200,{'Content-Type':'application/json'}).end('{"apiKey":"","projectId":""}');
  return;
 }
 const relative=pathname.slice('/studyverse/'.length);
 const target=path.resolve(root,relative||'index.html');
 if(!target.startsWith(root+path.sep)&&target!==path.join(root,'index.html')){
  response.writeHead(403).end();return;
 }
 const source=fs.existsSync(target)&&fs.statSync(target).isDirectory()?path.join(target,'index.html'):target;
 fs.readFile(source,(error,data)=>{
  if(error){response.writeHead(404).end();return}
  response.writeHead(200,{'Content-Type':contentTypes[path.extname(source)]||'application/octet-stream'});
  response.end(data);
 });
});
function overflow(page,label){
 return page.evaluate(label=>{
  const width=document.documentElement.clientWidth;
  const bodyWidth=Math.max(document.body.scrollWidth,document.documentElement.scrollWidth);
  const bad=[...document.querySelectorAll('body *')].filter(el=>{
   const cs=getComputedStyle(el);
   if(cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed')return false;
   const box=el.getBoundingClientRect();
   return box.width>0&&(box.right>width+3||box.left< -3)
      &&cs.overflowX!=='hidden'&&cs.overflowX!=='clip';
  }).slice(0,7).map(el=>({
    tag:el.tagName.toLowerCase(),class:String(el.className).slice(0,90),
    left:Math.round(el.getBoundingClientRect().left),right:Math.round(el.getBoundingClientRect().right)
  }));
  return {label,width,bodyWidth,extra:Math.round(bodyWidth-width),candidates:bad};
 },label);
}
async function main(){
 assert(fs.existsSync(path.join(root,'index.html')),'Build is missing: dist/site/browser/index.html');
 fs.mkdirSync(screenshots,{recursive:true});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/studyverse/';
 const browser=await chromium.launch({
  executablePath:binaryPath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
 });
 const problems=[];
 const check=async(page,label)=>{
  const result=await overflow(page,label);
  if(result.extra>3)problems.push(result);
  console.log((result.extra>3?'OVERFLOW':'OK')+' '+label+': '+result.width+'px viewport, overflow '+result.extra+'px');
  if(result.extra>3)console.log(JSON.stringify(result.candidates));
 };
 try{
  await require('./test-theme-surfaces-browser.cjs')(browser,base,screenshots);
  await require('./test-razor-prototype-browser.cjs')(browser,base,screenshots);
  await require('./test-theme-designs-browser.cjs')(browser,base,screenshots);
  await require('./test-theme-integration-browser.cjs')(browser,base,screenshots);
  await require('./test-theme-final-browser.cjs')(browser,base,screenshots);
  // CI installs Firefox explicitly. This is a mandatory second engine for
  // the final matrix, not a silently skipped optional smoke test.
  if(process.env.STUDYVERSE_FIREFOX==='1'){
   const fox=await firefox.launch({headless:true});
   try{await require('./test-theme-final-browser.cjs')(fox,base,screenshots,{engine:'firefox',capture:false});}
   finally{await fox.close();}
  }
  // Phase 1: the same shell stays fixed across desktop routes.
  for (const viewport of [{width:1920,height:1080},{width:1600,height:900},{width:1366,height:768},{width:1280,height:720}]) {
   const context=await browser.newContext({viewport});
   const page=await context.newPage();
   await page.addInitScript(()=>localStorage.setItem('studyverse_import_prompt_seen_v1','1'));
   await page.goto(base,{waitUntil:'load'});
   await page.locator('.ux-shell .dashboard-grid').waitFor();
   const geometry=()=>page.evaluate(()=>{
    const shell=document.querySelector('.ux-shell'),bar=shell.querySelector('.workspace > .topbar'),side=shell.querySelector('.sidebar');
    const b=bar.getBoundingClientRect(),s=side.getBoundingClientRect();
    return {top:b.top,height:b.height,left:b.left,sideWidth:s.width,sideTop:s.top,pageHeight:document.documentElement.scrollHeight,viewport:innerHeight};
   });
   const baseline=await geometry();
   for(const name of ['Lernwelten','Mein Profil','Item-Shop','Spind','Aktuelle Season','Begleiter']){
    await page.locator(name==='Mein Profil'?'.top-profile-link':name==='Aktuelle Season'?'.season-link:visible':'.navigation button[aria-label="'+name+'"]').click();
    const actual=await geometry();
    assert(Math.abs(actual.top-baseline.top)<=1&&Math.abs(actual.height-baseline.height)<=1&&Math.abs(actual.left-baseline.left)<=1&&Math.abs(actual.sideWidth-baseline.sideWidth)<=1&&Math.abs(actual.sideTop-baseline.sideTop)<=1,'Phase 1 shell geometry '+name+': '+JSON.stringify(actual));
    assert(actual.pageHeight<=actual.viewport+3,'Phase 1 root document must not scroll: '+name);
    if(name==='Item-Shop'){
     const filter=page.locator('.store-filters summary');
     await filter.click();
     assert(await page.locator('.store-filter-panel').isVisible());
     await filter.click();
     assert(await page.locator('.store-filter-panel').isHidden());
    }
    await page.screenshot({path:path.join(screenshots,'ux-'+name+'-'+viewport.width+'.png')});
   }
   await context.close();
  }
  // Webverse: viewport-fixed shell, consistent work panels, and separately scrollable lesson cards.
  for(const viewport of [{width:1365,height:850},{width:1920,height:1080},{width:390,height:844}]){
   const context=await browser.newContext({viewport});
   const p=await context.newPage();
   const errors=[];p.on('pageerror',e=>errors.push(String(e)));
   await p.addInitScript(()=>localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:0,nickname:'LayoutTest',inventory:[],equipped:{theme:'christmas_candy',title:'christmas_gluhwein_title',avatar:'web_avatar_bug'}})));
   await p.goto(base+'wmc/pa-01/',{waitUntil:'load'});
   await p.locator('#main .hero').waitFor();
   assert.equal(await p.locator('.verse-endgame a').count(),0);
   assert.equal(await p.locator('.top-actions .profile-link').count(),1);
   const nav=async name=>{if(viewport.width<=640)await p.locator('#menu').click();await p.locator('[data-nav="'+name+'"]').click()};
   const shell=async()=>p.evaluate(()=>{const main=document.querySelector('#main'),footer=document.querySelector('footer'),header=document.querySelector('.topbar');return {page:document.documentElement.scrollHeight,viewport:innerHeight,main:main.clientHeight,mainScroll:main.scrollHeight,overflow:getComputedStyle(main).overflowY,footer:footer.getBoundingClientRect().bottom,header:header.getBoundingClientRect().top}});
   for(const name of ['academy','cheat','workshop','lab']){
    await nav(name);
    const fixed=await shell();
    assert(fixed.page<=fixed.viewport+2&&fixed.mainScroll<=fixed.main+2&&fixed.overflow==='hidden'&&fixed.footer<=fixed.viewport+2&&fixed.header>=-1,'Webverse fixed shell '+name+': '+JSON.stringify(fixed));
    await check(p,'Webverse '+name+' '+viewport.width);
    if(viewport.width>850&&(name==='academy'||name==='cheat')){
     const sel=name==='academy'?'.academy-examples':'.cheat-examples';
     const scroll=await p.evaluate(sel=>{const el=document.querySelector(sel),head=document.querySelector('.page-head');const top=head.getBoundingClientRect().top;el.scrollTop=500;return {scroll:el.scrollTop,top,after:head.getBoundingClientRect().top}},sel);
     assert(scroll.scroll>0&&scroll.top===scroll.after,'Only Webverse examples should scroll: '+name);
    }
    if(name==='workshop'&&viewport.width>850){
     const sizes=[];
     for(const group of ['Signals','Signal Forms','HTTP','Routing & Auth']){
      await p.locator('.tabs button').filter({hasText:group}).click();
      sizes.push(await p.locator('.editor-work > .card').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})));
     }
     assert(sizes.every(size=>JSON.stringify(size)===JSON.stringify(sizes[0])),'Webverse workshop sizes must be independent of topic: '+JSON.stringify(sizes));
    }
    if(name==='lab'){
     await p.locator('.tabs button').filter({hasText:'Signal Forms'}).click();
     await p.locator('[data-lab="name"]').fill('Test');
     await p.locator('[data-lab="email"]').fill('test@example.com');
     await p.locator('[data-lab="privacy"]').check();
     await p.locator('[data-item="0"]').fill('Kuchen');
     await p.locator('[data-action="labSubmit"]').click();
     assert((await p.locator('#registered').textContent()).includes('1 gültige'));
     const fixedForm=await shell();assert(fixedForm.mainScroll<=fixedForm.main+2,'Signal form should not scroll the page');
    }
   }
   assert.deepEqual(errors,[],'Webverse browser errors');
   await context.close();
  }
  // Mobile regressions: the real catalogue must keep its artwork/footer and
  // standalone worlds keep their topbar focused on learning.
  for(const width of [320,360,390,430,768]){
   const context=await browser.newContext({viewport:{width,height:800},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   const p=await context.newPage();
   await p.addInitScript(()=>{
    localStorage.setItem('studyverse_import_prompt_seen_v1','1');
    localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:935,nickname:'MobileTester',inventory:['christmas_candy'],equipped:{theme:'christmas_candy',avatar:'default',title:'',banner:'default',frame:'none',atm:'none',font:'standard',fx:'none'},claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[]}));
   });
   await p.goto(base+'#/shop',{waitUntil:'load'});
   await p.getByRole('tab',{name:'Entdecken'}).click();
   await p.locator('.store-item').first().waitFor();
   const shop=await p.locator('.store-item').evaluateAll(nodes=>nodes.map(el=>{
    const a=el.querySelector('.store-art').getBoundingClientRect(),f=el.querySelector('.store-item-footer').getBoundingClientRect(),r=el.getBoundingClientRect(),n=el.querySelector('.item-title-row').getBoundingClientRect();
    const grid=el.closest('.store-grid');
    return {id:el.dataset.item,art:a.height,footer:f.height,card:r.height,name:n.height,contained:f.bottom<=r.bottom+1,scroll:grid.scrollHeight>grid.clientHeight};
   }));
   const bad=shop.filter(x=>!(x.art>=90&&x.footer>=16&&x.card>=210&&x.contained&&x.scroll));
   assert(shop.length&&!bad.length,'Mobile shop cards are compressed: '+JSON.stringify(bad.slice(0,5)));
   await check(p,'Shop artwork '+width);
   await p.screenshot({path:path.join(screenshots,'shop-art-'+width+'.png')});
   await p.goto(base+'nscs/smue-02/',{waitUntil:'load'});
   assert.equal(await p.locator('.notification-bell,.notification-panel,.verse-equipped-title').count(),0,'NetVerse keeps account navigation in Studyverse');
   if(width<=640)await p.locator('#menu').click();
   await p.locator('[data-nav="academy"]').click();
   await check(p,'NetVerse academy '+width);
   await p.screenshot({path:path.join(screenshots,'netverse-academy-'+width+'.png')});
   await p.goto(base+'bwm/test-02/',{waitUntil:'load'});
   if(width<=640)await p.locator('#menu').click();
   await p.locator('[data-nav="practice"]').click();
   await check(p,'BWMVerse practice '+width);
   const layout=await p.evaluate(()=>{const main=document.querySelector('#main'),body=main.querySelector('.page-body'),split=body.querySelector('.bwm-split'),cards=[...split.querySelectorAll(':scope > .card')];return {main:getComputedStyle(main).overflowY,body:getComputedStyle(body).overflowY,root:document.documentElement.scrollHeight<=innerHeight+1,panels:cards.length,innerScroll:[split,...cards].some(el=>getComputedStyle(el).overflowY==='auto'&&el.scrollHeight>el.clientHeight)}});
   assert(layout.main==='hidden'&&layout.body==='hidden'&&layout.root&&layout.panels===2&&layout.innerScroll,'BWMVerse must scroll only inner panels: '+JSON.stringify(layout));
   await p.screenshot({path:path.join(screenshots,'bwmverse-practice-'+width+'.png')});
   if(width<=850){
    if(width<=640)await p.locator('#menu').click();
    await p.locator('[data-nav="academy"]').click();
    for(const group of ['Vorauszahlungen','Rückstände']){
     await p.getByRole('button',{name:group,exact:true}).click();
     const scroll=await p.locator('.bwm-panel').evaluate(el=>{el.scrollTop=el.scrollHeight;return {height:el.clientHeight,overflow:getComputedStyle(el).overflowY,top:el.scrollTop,full:el.scrollHeight,root:document.documentElement.scrollHeight<=innerHeight+1}});
     assert(scroll.height>0&&scroll.overflow==='auto'&&scroll.root&&(scroll.full<=scroll.height+1||scroll.top>0),'BWM academy must scroll when lessons exceed panel: '+JSON.stringify(scroll));
     if(width<=390)assert(scroll.full>scroll.height&&scroll.top>0,'Phone lessons must have a usable scroll range');
     await p.locator('.bwm-panel [data-action="learn"]').last().click();
     assert((await p.locator('.bwm-panel [data-action="learn"]').last().textContent()).includes('Abgeschlossen'));
    }
    await check(p,'BWMVerse academy '+width);
   }
   if(width<=640)await p.locator('#menu').click();
   await p.locator('[data-nav="questions"]').click();
   for(const group of ['Vorauszahlungen','Rückstände']){
    await p.getByRole('button',{name:group,exact:true}).click();
    const geometry=await p.locator('.bwm-question-row').evaluateAll(nodes=>nodes.map(el=>({width:el.offsetWidth,height:el.offsetHeight,align:getComputedStyle(el).textAlign,scroll:el.scrollHeight,client:el.clientHeight})));
    assert(geometry.length>0&&geometry.every(g=>g.width===geometry[0].width&&g.height===geometry[0].height&&g.align==='left'&&g.scroll<=g.client+2),'BWM question tiles must be equal, left-aligned and readable '+JSON.stringify(geometry));
   }
   await check(p,'BWMVerse questions '+width);
   if(width===768){
    await p.setViewportSize({width:834,height:375});
    await p.locator('[data-nav="academy"]').click();
    const landscape=await p.locator('.bwm-panel').evaluate(el=>{el.scrollTop=el.scrollHeight;return {height:el.clientHeight,top:el.scrollTop,root:document.documentElement.scrollHeight<=innerHeight+1}});
    assert(landscape.height>30&&landscape.top>0&&landscape.root,'Landscape BWM lessons must scroll: '+JSON.stringify(landscape));
    await p.locator('.bwm-panel [data-action="learn"]').last().click();
   }
   await context.close();
  }
  // New Chemverse: test the actual final-question, shared daily and free-title flow.
  for(const width of [390,768,1365]){
   const context=await browser.newContext({viewport:{width,height:850}});
   const p=await context.newPage();
   const errors=[];p.on('pageerror',e=>errors.push(String(e)));
   await p.addInitScript(()=>{
    if(sessionStorage.getItem('chem2-seeded'))return;
    sessionStorage.setItem('chem2-seeded','1');
    localStorage.setItem('studyverse_import_prompt_seen_v1','1');
    localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:1000,nickname:'FossilTester',inventory:[],equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[]}));
    localStorage.setItem('chemverse_test02_v1',JSON.stringify({xp:0,coins:1000,solved:Object.fromEntries(Array.from({length:36},(_,i)=>['q-erdoel-'+String(i+1).padStart(2,'0'),true])),earned:{},courseDone:{},purchased:{}}));
    localStorage.setItem('studyverse_trainer_launch_v2',JSON.stringify({id:'nawi-test-02',saveKey:'chemverse_test02_v1',xp:0}));
   });
   await p.goto(base+'nawi/test-02/',{waitUntil:'load'});
   if(width>=1001){
    const geometry=await p.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect();
     const main=box('.app>.main'),bar=box('.main>.topbar'),scroll=box('#pages'),hero=box('#pages .chem-fit-content>.hero');
     return {barLeft:bar.left-main.left,barRight:main.right-bar.right,scrollLeft:scroll.left-main.left,scrollRight:main.right-scroll.right,gutterLeft:hero.left-scroll.left,gutterRight:scroll.right-hero.right,overflow:document.documentElement.scrollWidth-innerWidth};
    });
    assert(Math.abs(geometry.barLeft)<=1&&Math.abs(geometry.barRight)<=1&&Math.abs(geometry.scrollLeft)<=1&&Math.abs(geometry.scrollRight)<=1&&geometry.gutterLeft>=16&&geometry.gutterRight>=16&&geometry.overflow<=1,'Chemverse desktop topbar spans workspace and frames have protected scroll gutters: '+JSON.stringify(geometry));
   }
   assert.equal(await p.locator('.topbar .pill').count(),0);
   assert.deepEqual(await p.locator('#verseEndgame button').allTextContents(),['👹Bosskampf','📚Quellen']);
   await p.locator('[data-page="boss"]').click();
   assert(await p.locator('[data-action="boss-start"]').isVisible());
   await p.locator('[data-page="academy"]').click();
   await p.locator('[data-action="complete"]').click();
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('chemverse_test02_v1')).xp),20);
   await check(p,'Chemverse 2 academy '+width);
   assert(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'Chemverse: only the learning panel should scroll');
   await p.locator('[data-page="graph"]').click();
   await p.locator('details.graphic-reference summary').click();
   await p.locator('.graph-img').evaluate(img=>img.decode());
   await p.locator('#graph-point').selectOption('12');
   await check(p,'Chemverse 2 original ROZ diagram '+width);
   assert(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'Chemverse graph: only the learning panel should scroll');
   await p.locator('[data-page="oral"]').click();
   await p.locator('#oral-count').selectOption('1');
   await p.locator('[data-action="oral-start"]').click();
   await p.locator('[data-action="oral-reveal"]').click();
   await p.locator('[data-action="oral-mark:2"]').click();
   assert(await p.getByText('Runde abgeschlossen',{exact:true}).isVisible());
   await p.locator('[data-page="quiz"]').click();
   await p.locator('#quiz-filter').selectOption('fossil');
   await p.locator('[data-action="start:open"]').click();
   await p.locator('[data-action="answer:1"]').click();
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('chemverse_test02_v1')).solved['q-erdoel-37']),undefined);
   await p.locator('[data-action="start:open"]').click();
   await p.locator('[data-action="answer:0"]').click();
   const save=await p.evaluate(()=>JSON.parse(localStorage.getItem('chemverse_test02_v1')));
   assert.equal(save.solved['q-erdoel-37'],true);assert.equal(save.xp,35);assert.equal(save.coins,1010);
   await p.locator('[data-action="next"]').click();
   assert(await p.getByText('Alle Fragen gemeistert!',{exact:true}).isVisible());
   await p.screenshot({path:path.join(screenshots,'chemverse-02-completion-'+width+'.png')});
   await p.locator('.studyverse-return').click();
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).inventory.includes('chem_fossil_title'));
   await p.locator('.notification-celebration').filter({hasText:'Fossiler Chemiker'}).waitFor();
   await p.locator('.notification-finish').click();
   const profile=await p.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
   assert(profile.inventory.includes('chem_fossil_title'));
   assert.equal(profile.tokens,1010);
   assert.equal(profile.xp,35);
   assert.deepEqual(errors,[]);
   await context.close();
  }
  for(const width of [320,360,390,430,768]){
   const context=await browser.newContext({
    viewport:{width,height:800},deviceScaleFactor:1,isMobile:true,hasTouch:true
   });
   const page=await context.newPage();
   await page.addInitScript(()=>localStorage.setItem('studyverse_import_prompt_seen_v1','1'));
   const errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto(base,{waitUntil:'load'});
   await page.locator('.dashboard-grid').waitFor({timeout:12000});
   await check(page,'Studyverse Dashboard '+width);
   assert.equal(await page.locator('.dashboard-view .dashboard-level,.dashboard-view .stats,.dashboard-view .loot-card,.dashboard-view .achievements-preview').count(),0,'Dashboard must not repeat profile or topbar statistics');
   assert.equal(await page.locator('.dashboard-grid .subject-card').count(),0,'Dashboard must not repeat Lernwelten tiles');
   if(width>=1001){
    const geometry=await page.evaluate(()=>({page:document.documentElement.scrollHeight,viewport:innerHeight,grid:document.querySelector('.dashboard-grid').getBoundingClientRect().bottom}));
    assert(geometry.page<=geometry.viewport+3&&geometry.grid<=geometry.viewport+3,'Desktop dashboard fits viewport '+JSON.stringify(geometry));
   }
   await page.getByRole('button',{name:/Lernwelten entdecken/}).click();
   await page.locator('.all-subjects').waitFor();
   await page.locator('.all-subjects .subject-card:not([disabled])').first().click();
   await page.locator('.subject-test-list').waitFor();
   await page.locator('.navigation button[aria-label="Dashboard"]').click();
   await page.locator('.dashboard-grid').waitFor();
   if(width===390)await page.screenshot({path:path.join(screenshots,'studyverse-dashboard-390.png'),fullPage:true});
   let shopFilterTop=null;
   for(const [label,nav] of [
    ['Lernwelten','Lernwelten'],['Achievements','Mein Profil'],['Item-Shop','Item-Shop'],
    ['Spind','Spind'],['Aktuelle Season','Aktuelle Season'],['Begleiter','Begleiter']]){
    // Inventory stays inside the Shop; companions are a full destination.
    const button=page.locator(nav==='Mein Profil'?'.top-profile-link':nav==='Aktuelle Season'?'.season-link:visible':'.navigation button[aria-label="'+nav+'"]');
    await button.waitFor({state:'visible',timeout:5000});
    await button.click();
    if(label==='Achievements')await page.getByRole('button',{name:'Alle Achievements ↗',exact:true}).click();
    await page.waitForTimeout(100);
    await check(page,'Studyverse '+label+' '+width);
    if(['Item-Shop','Spind'].includes(label)){
     const layout=await page.evaluate(()=>({viewport:innerHeight,page:document.documentElement.scrollHeight,
      mainBottom:document.querySelector('main').getBoundingClientRect().bottom}));
     assert(layout.page<=layout.viewport+3&&layout.mainBottom<=layout.viewport+3,
      'Shop destinations should fit the screen without page scrolling: '+JSON.stringify(layout));
    }
    if (label === 'Lernwelten' && width <= 700) {
     const categoryFilter = page.getByRole('combobox', { name: 'Lernwelten nach Kategorie filtern' });
     await categoryFilter.selectOption('Informatik');
     await page.waitForFunction(() =>
       [...document.querySelectorAll('.all-subjects .subject-card')].every((card) =>
         card.querySelector('small').textContent.includes('Informatik'),
       ),
     );
     assert(await page.locator('.all-subjects .subject-card').count());
     await categoryFilter.selectOption('Alle');
     await page.waitForFunction(() => document.querySelectorAll('.all-subjects .subject-card').length > 3);
     const worldColumns = await page.locator('.all-subjects').evaluate((grid) =>
       getComputedStyle(grid).gridTemplateColumns.split(' ').length,
     );
     assert.equal(worldColumns, 3);
     if (width === 390) await page.screenshot({ path: path.join(screenshots, 'studyverse-lernwelten-390.png') });
    }
    if(label==='Achievements'){
     await page.locator('.achievement-results').waitFor();
     assert.equal(await page.locator('.navigation button[aria-label="Achievements"]').count(),0);
     assert.equal(await page.locator('.achievement-filters select:visible').count(),1);
     await page.locator('.achievement-sort summary').click();
     await page.getByLabel('Achievements sortieren').selectOption('title');
     await page.locator('.achievement-sort summary').click();
     await page.locator('.achievement-card:visible').first().waitFor();
     const gallery=await page.evaluate(()=>{
      const card=[...document.querySelectorAll('.achievement-card')].find(el=>el.getBoundingClientRect().height>0);
      const icon=card.querySelector('.achievement-symbol'),title=card.querySelector('h3');
      return {height:card.getBoundingClientRect().height,icon:icon.getBoundingClientRect().width,font:parseFloat(getComputedStyle(title).fontSize),cols:getComputedStyle(card.parentElement).gridTemplateColumns.split(' ').length,overflow:card.scrollWidth>card.clientWidth+2};
     });
     assert(gallery.height>=110&&gallery.icon>=64&&gallery.font>=17&&gallery.cols===1&&!gallery.overflow,'Readable full-width achievement cards on mobile: '+JSON.stringify(gallery));
     const details=page.locator('.achievement-details summary').first();
     await details.click();
     assert(await page.locator('.achievement-details[open]').first().isVisible());
     await page.locator('.profile-local-heading button').click();
     await page.locator('.profile-achievements-preview').waitFor();
     assert(await page.locator('.profile-recent-item').count()<=4);
    }
    if(label==='Begleiter'){
     await page.locator('.companions-grid').waitFor();
     assert.equal(await page.locator('.companion-choice').count(),1);
     assert(await page.locator('.companion-enter').isVisible());
     const mystery=page.locator('.companion-placeholder');
     await mystery.waitFor({state:'visible'});
     assert.equal(await mystery.count(),1);
     assert.equal(await mystery.locator('button,a').count(),0,'Undiscovered companion must stay locked');
     const companionTitle=await page.locator('.companions-page>.page-title').boundingBox();
     await page.locator('.companion-choice[data-companion="kenny"]').click();
     await page.waitForURL('**/#/companions/kenny');
     assert.equal(await page.locator('.companion-actions button').count(),4);
     await page.locator('.companion-actions button').filter({hasText:'anpassen'}).click();
     await page.locator('.dino-designer-grid').waitFor();
     const designerTitle=await page.locator('.dino-designer-heading>.page-title').boundingBox(),back=await page.locator('.designer-back').boundingBox();
     assert(designerTitle&&back&&back.y>=designerTitle.y+designerTitle.height-1,'Back button belongs in a separate row');
     if(width>=1001)assert(companionTitle&&Math.abs(companionTitle.y-designerTitle.y)<=2,'Designer and companions titles align');
     await page.locator('.designer-back').click();
     await page.locator('.companions-page').waitFor();
     if(width===390)await page.screenshot({path:path.join(screenshots,'begleiter-390.png'),fullPage:true});
    }
    if(label==='Spind'){
     await page.locator('.locker-grid').waitFor();
     assert.equal(await page.locator('.locker-grid .locker-slot').count(),8);
      const slotGeometry=await page.locator('.locker-grid .slot-art').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return [r.width,r.height];}));
      assert(slotGeometry.every(([w,h])=>w>0&&Math.abs(w-h)<=2),'Spind artwork must be square: '+JSON.stringify(slotGeometry));
      assert.equal(await page.locator('.locker-preview').evaluate(el=>getComputedStyle(el).overflowY),'visible','Live preview must not have a dedicated scrollbar');
      assert(await page.locator('app-inventory').evaluate(el=>el.clientHeight>=el.scrollHeight-2&&getComputedStyle(el).overflowY==='hidden'),'Spind host must fit without outer scrolling');
     assert.equal(await page.locator('.locker-slot').count(),8,'Exactly eight player slots; no duplicate companion loadout');
     assert.deepEqual(await page.locator('.locker-grid .locker-slot').evaluateAll(nodes=>nodes.map(n=>n.dataset.slot)),['avatar','title','theme','banner','atm','fx','frame','font']);
     assert.equal(await page.locator('.inventory-filter-bar').count(),0);
     assert.equal(await page.locator('.locker-choices').count(),0,'Only equipped items shown on entry');
     await page.locator('.locker-grid [data-slot="avatar"]').click();
     await page.locator('.locker-picker').waitFor();
     assert.equal(await page.locator('.locker-preview').count(),1);
     await page.locator('.locker-back').click();
     await page.locator('.locker-grid').waitFor();
     assert.equal(await page.locator('.locker-grid .locker-slot').count(),8);
     if(width===390)await page.screenshot({path:path.join(screenshots,'spind-390.png')});
    }
    if(label==='Aktuelle Season'){
     await page.locator('.kenny-page').waitFor({state:'visible'});
     assert(await page.locator('.kenny-feed-btn').isVisible(),
      'Aktuelle Season must remain a direct, independent feeding destination');
     const prizesDialog=page.getByRole('dialog',{name:'Kennys mögliche Gewinne'});
     const prizesButton=width<=700?page.locator('.kenny-mobile-prizes'):page.locator('.kenny-season-summary .kenny-pool-button');
     assert(await page.locator(width<=700?'.kenny-mobile-countdown':'.kenny-season-countdown').isVisible(),'Countdown remains available on every viewport');
     assert(await page.locator(width<=700?'.kenny-season-countdown':'.kenny-mobile-countdown').isHidden(),'Only one countdown is visible');
     await prizesButton.click();
     await prizesDialog.waitFor();
     await page.locator('.kenny-dialog-close').click();
     await prizesDialog.waitFor({state:'hidden'});
     assert((await page.locator('.kenny-feed-btn').innerText()).includes('300 TT'));
     await page.locator('.kenny-action-row .kenny-style-btn').click();
     await page.locator('.dino-designer-grid').waitFor({state:'visible'});
     assert.equal(await page.locator('.shop-view-tabs button').count(),0);
     assert.equal(await page.locator('.dino-designer-card').count(),1);
     assert.equal(await page.locator('.dino-designer-locked').count(),0);
     await page.locator('.designer-back').click();
     await page.locator('.kenny-feed-btn').waitFor({state:'visible'});
     assert(await page.locator('.kenny-page').isVisible(),
       'Feeding shortcut must open the existing current-season Aktuelle Season, not trigger feeding');
    }
    if(label==='Item-Shop'){
     assert.equal(await page.getByRole('tab',{name:'Kaufbar',exact:true}).getAttribute('aria-selected'),'true');
     assert.equal(await page.locator('.store-item.locked').count(),0);
     assert.equal(await page.locator('.store-filter-panel').isVisible(),false);
     await page.getByRole('tab',{name:'Entdecken',exact:true}).click();
     await page.locator('.store-item.locked').first().waitFor({state:'visible'});
     assert(await page.locator('.store-item.locked').count()>0);
     await page.locator('.store-filters summary').click();
     const select=page.locator('#shop-drop-select');
     await select.selectOption('global');
     await page.getByLabel('Shop-Artikel nach Kategorie filtern').selectOption('frame');
     await page.waitForFunction(()=>{const items=[...document.querySelectorAll('.store-item')];return items.length>0&&items.every(el=>el.dataset.category==='frame')});
     await page.getByRole('button',{name:'Filter zurücksetzen'}).click();
     await page.locator('.store-filters summary').click();
     const locked=page.locator('.store-item.locked').first();
     await locked.click();
     await page.locator('.store-detail').waitFor();
     assert(await page.locator('.store-detail .btn.primary').isDisabled());
     assert.equal(await page.locator('.shop-preview-veil').count(),0);
     await page.locator('.store-back').click();
     await page.locator('.store-grid').waitFor({state:'visible'});
     await check(page,'Studyverse Shop-Drop-Selector '+width);
     if(width===390)await page.screenshot({path:path.join(screenshots,'studyverse-item-shop-390.png'),fullPage:true});
     await page.locator('.season-link:visible').click();
     await page.locator('.kenny-page .kenny-stage').waitFor({state:'visible'});
     const dinoLayout=await page.evaluate(()=>({
      viewport:innerHeight,scroll:document.documentElement.scrollHeight,
      stage:document.querySelector('.kenny-stage').getBoundingClientRect().height,
      feedBottom:document.querySelector('.kenny-feed-btn').getBoundingClientRect().bottom,
      countdownBottom:document.querySelector('.kenny-season-foot').getBoundingClientRect().bottom
     }));
     assert(dinoLayout.scroll<=dinoLayout.viewport+3&&dinoLayout.stage>100&&
      dinoLayout.feedBottom<=dinoLayout.viewport&&dinoLayout.countdownBottom<=dinoLayout.viewport,
      'Kenny must fit on-screen without vertical page scrolling at '+width+'px: '+JSON.stringify(dinoLayout));
     assert(await page.locator('.kenny-sprite').evaluate(el=>el.getBoundingClientRect().width>90),
      'Kenny sprite must have a visible, nonzero width at '+width+'px');
     if(width===390)await page.screenshot({path:path.join(screenshots,'kenny-390.png')});
     await page.locator('.navigation button[aria-label="Item-Shop"]').click();
    }
    if(width===390&&label==='Achievements')
     await page.screenshot({path:path.join(screenshots,'studyverse-'+label.toLowerCase()+'-390.png'),fullPage:true});
   }
   await page.locator('.top-friends-link').click();
   await page.locator('.friends-page').waitFor({timeout:4000});
   await check(page,'Studyverse Freunde '+width);
   if(width===390)await page.screenshot({path:path.join(screenshots,'studyverse-freunde-390.png'),fullPage:true});
   await page.locator('.top-profile-link').click();
   await page.locator('.profile-grid').waitFor({timeout:4000});
   await check(page,'Studyverse Profil '+width);
   if(width===390)await page.screenshot({path:path.join(screenshots,'studyverse-profil-390.png'),fullPage:true});
   assert.equal(await page.locator('.navigation button[aria-label="Mein Profil"]').count(),0,'Only topbar opens the profile');
   const navLabels=await page.locator('.navigation button .mobile-nav-label:visible').count();
   if(width<=430){
    assert.equal(navLabels,5,'Phone navigation has exactly five permanent destinations');
    assert.equal(await page.locator('.top-season-link:visible').count(),1,'Active event remains reachable through the topbar');
    const visibleNavButtons=await page.locator('.navigation button:visible').count();
    assert.equal(visibleNavButtons,5,'Spind has its own mobile navigation destination; season is separate');
   }
   assert(!errors.length,'Studyverse script errors at '+width+': '+errors.join('; '));
   await context.close();
  }
  // Structural Phase 1: real hash navigation, reload, history and legacy aliases.
  {
   const context=await browser.newContext({viewport:{width:1366,height:850}});
   const p=await context.newPage();
   await p.addInitScript(()=>localStorage.setItem('studyverse_import_prompt_seen_v1','1'));
   await p.goto(base+'#/learning/mat/maths-sa-01');
   await p.locator('.subject-heading').waitFor();
   assert.equal(await p.locator('.test-row:visible').count(),1);
   await p.locator('.navigation button[aria-label="Lernwelten"][aria-current="page"]').waitFor();
   await p.reload();await p.locator('.subject-heading').waitFor();
   assert(p.url().endsWith('#/learning/mat/maths-sa-01'));
   // Phase 7: permanent world overview and package detail have their own history.
   await p.getByRole('button',{name:'← Zur Lernwelt'}).click();
   await p.waitForURL('**/#/learning/mat');
   await p.getByRole('button',{name:/MathsVerse.*Details öffnen/}).click();
   await p.waitForURL('**/#/learning/mat/maths-sa-01');
   await p.getByText('Prüfungstermin:',{exact:false}).waitFor();
   assert.equal(await p.locator('.test-row:visible').count(),1);
   await p.getByRole('button',{name:/MathsVerse.*Prüfung öffnen/}).click();
   await p.waitForURL('**/#/learning/mat/assessment/maths-sa-01');
   await p.getByText('Prüfungstermin:',{exact:false}).waitFor();
   await p.goBack();await p.waitForURL('**/#/learning/mat/maths-sa-01');
   await p.goBack();await p.waitForURL('**/#/learning/mat');
   await p.locator('.navigation button[aria-label="Item-Shop"]').click();
   await p.waitForURL('**/#/shop');await p.locator('.store-grid').waitFor();
   await p.locator('.navigation button[aria-label="Spind"]').click();
   await p.waitForURL('**/#/locker');await p.locator('.locker-grid').waitFor();
   await p.goBack();await p.waitForURL('**/#/shop');await p.locator('.store-grid').waitFor();
   await p.goForward();await p.waitForURL('**/#/locker');await p.locator('.locker-grid').waitFor();
   await p.goto(base+'#profile/achievements');
   await p.waitForURL('**/#/profile/achievements');await p.locator('.achievement-results').waitFor();
   if((await p.evaluate(()=>innerWidth))>=1001){
    await p.locator('.achievement-card:visible').first().waitFor();
    const gallery=await p.evaluate(()=>{const card=[...document.querySelectorAll('.achievement-card')].find(el=>el.getBoundingClientRect().height>0);return ({height:card.getBoundingClientRect().height,icon:card.querySelector('.achievement-symbol').getBoundingClientRect().width,font:parseFloat(getComputedStyle(card.querySelector('h3')).fontSize),cols:getComputedStyle(card.parentElement).gridTemplateColumns.split(' ').length});});
    assert(gallery.height>=140&&gallery.icon>=90&&gallery.font>=20&&gallery.cols===2,'Desktop achievements should have large icons and two readable columns: '+JSON.stringify(gallery));
   }
   await p.goto(base+'#/learning/unknown');
   await p.waitForURL('**/#/learning');await p.locator('.all-subjects').waitFor();
   await p.goto(base+'#/companions/unknown/skins');
   await p.waitForURL('**/#/companions');await p.locator('.companions-page').waitFor();
   await p.goto(base+'#spind');await p.waitForURL('**/#/locker');await p.locator('.locker-grid').waitFor();
   assert.equal(await p.locator('.navigation button').count(),5);
   await context.close();
  }
  // Structural Phase 1: authenticated v2 hydration and navigation, isolated from production.
  {
   const context=await browser.newContext({viewport:{width:1366,height:850}});
   const p=await context.newPage();
   const errors=[];p.on('pageerror',e=>errors.push(String(e)));
   const uid='route-test-owner',project='demo-studyverse-v2';
   const accountRoot='projects/'+project+'/databases/(default)/documents/users/'+uid;
   const updateTime='2026-01-02T03:04:05.000Z';
   const save={version:1,profile:{nickname:'RouteTester',xp:0,tokens:777,inventory:[],equipped:{theme:'base',banner:'default'},claimedLevels:{},activity:[],trainerSaves:{},christmas2026Granted:true,christmas2026PopupSeen:true,noticeBackfillV1:true,rewardSeen:{},rewardQueue:[],shopDropMigrationV1:true},trainers:{}};
   const {splitSnapshot}=require('../scripts/firestore-snapshot-v2.cjs');
   const parts=splitSnapshot(save);
   const docs=new Map([[accountRoot,{name:accountRoot,updateTime,fields:{schemaVersion:{integerValue:'2'},revision:{integerValue:'0'},updatedAt:{timestampValue:updateTime}}}]]);
   for(const [key,payload] of Object.entries(parts))docs.set(accountRoot+'/'+key,{name:accountRoot+'/'+key,updateTime,fields:{schemaVersion:{integerValue:'2'},payload:{stringValue:payload}}});
   let commits=0,seq=0;
   await context.route('**/cloud-config.json',r=>r.fulfill({json:{apiKey:'synthetic-test-api-key',projectId:project,migrationV2:true}}));
   await context.route('https://firestore.googleapis.com/**',async r=>{
    const u=new URL(r.request().url()),name=decodeURIComponent(u.pathname.slice(4)),method=r.request().method();
    if(method==='POST'&&name.endsWith('/documents:commit')){
     const {writes}=r.request().postDataJSON();const writeResults=[];
     commits++;
     for(const w of writes){
      const key=w.update?.name||w.delete;
      if(w.delete){docs.delete(key);writeResults.push({});continue;}
      const old=docs.get(key);
      const time=new Date(Date.parse(updateTime)+ ++seq*1000).toISOString();
      docs.set(key,{name:key,updateTime:time,fields:w.updateMask?{...old?.fields,...w.update.fields}:w.update.fields});
      writeResults.push({updateTime:time});
     }
     return r.fulfill({json:{writeResults}});
    }
    if(method==='GET'&&docs.has(name))return r.fulfill({json:docs.get(name)});
    if(method==='GET'&&name.endsWith('/publicProfiles'))return r.fulfill({json:{documents:[]}});
    if(method==='PATCH'&&name.includes('/publicProfiles/'))return r.fulfill({json:{name,fields:{}}});
    return r.fulfill({status:404,json:{error:{status:'NOT_FOUND'}}});
   });
   await p.addInitScript(({uid})=>{
    localStorage.setItem('studyverse_import_prompt_seen_v1','1');
    localStorage.setItem('studyverse_cloud_session_v1',JSON.stringify({uid,username:'routetester',idToken:'mock-id-token',refreshToken:'mock-refresh-token',expiresAt:Date.now()+3600000}));
   },{uid});
   await p.goto(base+'#/profile/settings');
   await p.locator('#profile-name-input').waitFor();
   await p.waitForFunction(()=>document.querySelector('#profile-name-input')?.value==='RouteTester'&&!document.querySelector('.cloud-auth-veil'));
   // Wait for the existing one-time post-hydration save before measuring navigation.
   await p.waitForFunction(()=>document.body.textContent.includes('Online gespeichert'),{},{timeout:20000});
   const values=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('studyverse_profile_v1'));return {xp:s.xp,tokens:s.tokens,inventory:s.inventory,equipped:s.equipped};});
   const initial=await values(),initialCommits=commits;
   for(const [label,url,selector] of [['Lernwelten','/learning','.all-subjects'],['Item-Shop','/shop','.store-grid'],['Spind','/locker','.locker-grid'],['Begleiter','/companions','.companions-page'],['Dashboard','/','.dashboard-grid']]){
    await p.locator('.navigation button[aria-label="'+label+'"]').click();
    await p.waitForURL('**/#'+url);await p.locator(selector).waitFor();
    assert.deepEqual(await values(),initial,'Navigation must not mutate hydrated economy or equipped items');
   }
   await p.waitForTimeout(1200);
   assert.equal(commits,initialCommits,'Navigation must not write an unchanged v2 account');
   assert(!errors.length,'Authenticated route errors: '+errors.join('; '));
   await context.close();
  }
  // Phase 6: actual action cards, real saved learning evidence and responsive layout.
  for(const [stamp,feeds,questions,boss,width,height] of [
    ['2026-12-08T12:00:00+01:00',25,7,false,1280,720],
    ['2026-12-08T12:00:00+01:00',0,20,true,390,844],
    ['2027-02-15T12:00:00+01:00',25,20,true,390,844],
    ['2027-02-15T12:00:00+01:00',24,0,false,320,640]
  ]){
    const c=await browser.newContext({viewport:{width,height}});
    const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));
    await p.addInitScript(({stamp,feeds,questions,boss})=>{
      const OriginalDate=Date;const time=OriginalDate.parse(stamp);
      window.Date=class extends OriginalDate{constructor(...args){super(...(args.length?args:[time]));}static now(){return time;}};
      if(sessionStorage.getItem('phase6-seeded'))return;sessionStorage.setItem('phase6-seeded','1');
      localStorage.setItem('studyverse_import_prompt_seen_v1','1');
      localStorage.setItem('studyverse_profile_v1',JSON.stringify({nickname:'DashboardTest mit einem langen Namen',xp:0,tokens:299,inventory:[],equipped:{banner:'pink_paradise'},activity:[{label:'MathsVerse · 1. Schularbeit · Lernrunde',date:'2026-12-07T12:00:00Z'}],claimedLevels:{},shopDropMigrationV1:true,dinoSeasons:{'kenny-2026':{feeds,skin:'blue',settled:true,settlement:0}}}));
      localStorage.setItem('mathsverse_sa01_v1',JSON.stringify({xp:0,coins:299,courseDone:{one:true},bookCompleted:{one:true},descriptorCompleted:{one:true},bestBoss:42}));
      const d=new Date(),date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
      localStorage.setItem('studyverse_shared_daily_v1',JSON.stringify({date,quizIds:Array.from({length:questions},(_,i)=>'chem:q'+i),bossPaid:boss}));
    },{stamp,feeds,questions,boss});
    await p.goto(base+'#/');
    await p.locator('.dashboard-resume-row').first().waitFor();
    assert((await p.locator('.dashboard-resume-row').first().innerText()).includes('MathsVerse'));
    assert((await p.locator('.dashboard-resume-row').first().innerText()).includes('2 Aufgaben gelöst'));
    assert.equal(await p.locator('.dashboard-season').count(),stamp.startsWith('2026')?1:0);
    assert.equal(await p.locator('.dashboard-daily').count(),stamp.startsWith('2026')||feeds===25?1:0);
    assert.equal(await p.locator('.dashboard-news').count(),stamp.startsWith('2026')?1:0);
    if(stamp.startsWith('2026')||feeds===25){
      assert((await p.locator('.dashboard-daily-summary').innerText()).includes(((20-questions)*10+(boss?0:100))+' TT'));
      assert.equal(await p.locator('.dashboard-done').count(),questions===20&&boss?1:0);
    }
    const getProfile=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('studyverse_profile_v1'));return {xp:s.xp,tokens:s.tokens,inventory:s.inventory,equipped:s.equipped};});
    const before=await getProfile();
    await p.getByRole('button',{name:/Lernwelten entdecken/}).click();await p.locator('.all-subjects').waitFor();
    await p.locator('.navigation button[aria-label="Dashboard"]').click();await p.locator('.dashboard-resume-row').first().waitFor();
    assert.deepEqual(await getProfile(),before,'Dashboard navigation is read-only');
    await check(p,'Action dashboard '+width+'x'+height);
    if(width===1280){
      const size=await p.evaluate(()=>({document:document.documentElement.scrollHeight,height:innerHeight,bottom:document.querySelector('.dashboard-grid').getBoundingClientRect().bottom}));
      assert(size.document<=size.height+3&&size.bottom<=size.height+3,'Desktop action dashboard fits 1280x720 '+JSON.stringify(size));
      await p.getByRole('button',{name:/Details ansehen/}).click();await p.locator('.patch-note[data-patch="2026-12-08-locker"]').waitFor();assert.match(await p.locator('.notification-tabs button[aria-pressed="true"]').innerText(),/^Patch Notes/);assert(p.url().endsWith('#/'));await p.locator('.notification-close').click();
      await p.locator('.dashboard-season button').click();await p.waitForURL('**/#/season/kenny-2026');
      await p.locator('.navigation button[aria-label="Dashboard"]').click();
      await p.locator('.dashboard-daily button').filter({hasText:'Quiz'}).click();await p.waitForURL('**/kennyverse/index.html?mode=quiz');
      await p.goBack();await p.locator('.dashboard-resume-row').first().waitFor();
    }
    await p.locator('.dashboard-resume-row').first().click();await p.waitForURL('**/maths/sa-01/index.html');
    assert(!errors.length,errors.join('; '));await c.close();
  }
  console.log('PASS: action dashboard, genuine learning state, active/max-level season, retired companion, expired news and 1280x720 layout.');
  // Phase 4: a real purchase uses the existing price exactly once and never equips.
  const shopContext=await browser.newContext({viewport:{width:1366,height:768}});
  const shopPage=await shopContext.newPage();
  await shopPage.addInitScript(()=>{
    localStorage.setItem('studyverse_import_prompt_seen_v1','1');
    const funds=sessionStorage.getItem('shop-test-funded')==='yes'?1000:0;
    localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:funds,nickname:'ShopTester',inventory:[],equipped:{banner:'default'},claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{sharp_pink:true},rewardQueue:[]}));
  });
  await shopPage.goto(base,{waitUntil:'load'});
  await shopPage.locator('.navigation button[aria-label="Item-Shop"]').click();
  const offer=shopPage.locator('.store-item[data-item="sharp_pink"]');
  await offer.waitFor();
  assert((await offer.innerText()).includes('300 TT'));
  await offer.click();
  const buy=shopPage.locator('.store-detail .btn.primary');
  await buy.waitFor();
  assert(await buy.isDisabled(),'Insufficient tokens do not hide an unlocked item');
  await shopPage.evaluate(()=>sessionStorage.setItem('shop-test-funded','yes'));
  await shopPage.reload({waitUntil:'load'});
  await shopPage.locator('.navigation button[aria-label="Item-Shop"]').click();
  await offer.click();
  await buy.waitFor();
  const beforeBuy=await shopPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  await buy.evaluate(button=>{button.click();button.click()});
  await offer.waitFor({state:'detached'});
  const afterBuy=await shopPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert.equal(afterBuy.tokens,beforeBuy.tokens-300);
  assert.equal(afterBuy.inventory.filter(id=>id==='sharp_pink').length,1);
  assert.deepEqual(afterBuy.equipped,beforeBuy.equipped,'Shop purchase must not equip');
  await shopPage.locator('.navigation button[aria-label="Spind"]').click();
  await shopPage.locator('.locker-grid [data-slot="banner"]').click();
  await shopPage.locator('.locker-choice').filter({hasText:'Pink Paradise'}).waitFor();
  await shopContext.close();
  // Compare actual saved equipment with one cosmetic, including readable text thumbnails.
  const comparisonIds = [
    ...fs.readFileSync('src/app/shop-items.ts', 'utf8').matchAll(/\{id:'([^']+)'/g),
    ...fs.readFileSync('src/app/dino-season.ts', 'utf8').matchAll(/\{id:'([^']+)'/g),
  ].map((match) => match[1]);
  for (const width of [320, 390, 650, 768, 1365]) {
    const comparisonContext = await browser.newContext({ viewport: { width, height: 800 } });
    await comparisonContext.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
    const comparisonPage = await comparisonContext.newPage();
    await comparisonPage.addInitScript((inventory) => {
      if(sessionStorage.getItem('locker-phase5-seeded'))return;
      sessionStorage.setItem('locker-phase5-seeded','1');
      localStorage.setItem('studyverse_import_prompt_seen_v1', '1');
      localStorage.setItem('studyverse_profile_v1', JSON.stringify({
        xp: 0, tokens: 5000, nickname: 'PreviewTester', inventory:[...new Set([...inventory,'kenny_skin_pink','kenny_avatar_pink','kenny_volcano_banner','kenny_winter_banner'])],
        dinoSeasons:{'kenny-2026':{feeds:25,skin:'pink',settled:false,settlement:0}},
        companions:{version:1,pickups:Object.fromEntries(Array.from({length:50},(_,i)=>['locker_horn_'+i,'triceratops-horns'])),equippedSlots:{offense:'triceratops-horns',defense:null}},
        equipped: {
          dinoSkin:'pink',
          title: 'kenny_pangea_title', font: 'velvet_voltage', avatar: 'kenny_avatar_pink',
          theme: 'sakura', banner: 'pink_paradise', frame: 'neural', atm: 'dots', fx: 'pulse_rings',
        },
        claimedLevels: {}, activity: [], shopDropMigrationV1: true, rewardSeen: {}, rewardQueue: [],
      }));
    }, comparisonIds);
    await comparisonPage.goto(base, { waitUntil: 'load' });
    await comparisonPage.evaluate(() => document.fonts.ready);
    assert((await comparisonPage.locator('.universe').first().evaluate((universe) =>
      getComputedStyle(universe).fontFamily)).includes('Unbounded'),
    'The equipped Velvet Voltage font must override the default interface font');

    const notice = comparisonPage.locator('.notice button');
    if (await notice.isVisible()) await notice.click();
    await comparisonPage.locator('.navigation button[aria-label="Item-Shop"]').click();
    await comparisonPage.locator('.navigation button[aria-label="Spind"]').click();
    await comparisonPage.locator('.locker-grid').waitFor();
    const baseline = await comparisonPage.evaluate(() => JSON.parse(localStorage.getItem('studyverse_profile_v1')));
    for (const group of ['avatar','title','theme','banner','atm','fx','frame','font']) {
      await comparisonPage.locator('.locker-grid [data-slot="'+group+'"]').click();
      const cards=comparisonPage.locator('.locker-choices .locker-choice');
      await cards.first().waitFor();
      assert(await cards.count()>0,'Owned category must contain choices: '+group);
      assert((await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.category))).every(id=>id===group),'No unrelated categories');
      if(group==='title'){
        await comparisonPage.waitForFunction(()=>{
          const grid=document.querySelector('.locker-choices'),cards=[...grid.querySelectorAll('.locker-choice')];
          const labels=cards.flatMap(card=>[card.querySelector('.slot-art .cosmetic-text'),card.querySelector('.item-name')]);
          return cards.length>1&&getComputedStyle(grid).gridTemplateColumns.split(' ').length===2&&labels.every(el=>el&&getComputedStyle(el).whiteSpace==='nowrap'&&el.scrollWidth<=el.clientWidth+1&&el.clientWidth>0);
        },null,{timeout:5000});
      }
      const beforeEquip=await comparisonPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
      const itemId=await cards.filter({has:comparisonPage.locator('.status-placeholder')}).first().getAttribute('data-item');
      assert(itemId,'Unequipped cosmetic must have a stable ID');
      const card=cards.and(comparisonPage.locator('[data-item="'+itemId+'"]'));
      const originalOrder=await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.item));
      const originalSizes=await cards.evaluateAll(nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight]));
      await card.click();
      await card.and(comparisonPage.locator('.selected')).waitFor();
      assert.equal(await comparisonPage.locator('.notice').filter({hasText:'Ausrüstung geändert'}).count(),0,'Equipping in Spind is silent');
      assert.deepEqual(await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.item)),originalOrder,'Equip keeps picker order');
      assert.deepEqual(await cards.evaluateAll(nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight])),originalSizes,'Equip keeps tile dimensions');
      await card.locator('.equipped-status').waitFor();
      assert.equal(await comparisonPage.locator('.shop-preview-modal').count(),0,'Spind uses inline preview');
      const stage=comparisonPage.locator('.locker-stage');
      await stage.waitFor();
      if(['theme','atm','frame','font','banner','fx'].includes(group)) {
        const after=await stage.evaluate(el=>Object.fromEntries(['theme','atm','frame','font','banner','fx'].map(key=>[key,el.dataset[key]])));
        for(const key of Object.keys(after)) if(key!==group)assert.equal(after[key],beforeEquip.equipped[key],'Selection preserves '+key);
        assert.notEqual(after[group],beforeEquip.equipped[group]);
      }
      if(group==='avatar')assert(await stage.locator('.locker-profile app-cosmetic-icon img').count()>0);
      if(group==='title')assert.equal((await stage.locator('.locker-profile .cosmetic-text').innerText()).replace(/^✦\s*/,'').trim(),(await card.locator('.item-name').innerText()).trim());
      const saved=await comparisonPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
      assert.notEqual(saved.equipped[group],beforeEquip.equipped[group],'Selection directly equips the item');
      for(const key of Object.keys(beforeEquip.equipped))if(key!==group)assert.equal(saved.equipped[key],beforeEquip.equipped[key]);
      assert.equal(await comparisonPage.locator('.locker-preview .locker-action.primary').count(),0);
      assert.deepEqual(saved.inventory,baseline.inventory);
      assert.equal(saved.tokens,baseline.tokens);
      assert.equal(saved.xp,baseline.xp);
      assert.deepEqual(saved.dinoSeasons,baseline.dinoSeasons,'Player cosmetic equip must not modify legacy season skin');
      assert.deepEqual(saved.companions,baseline.companions,'Player cosmetic equip must not modify companion gear/ledger');
      if(width===390)await comparisonPage.screenshot({path:path.join(screenshots,'spind-'+group+'-390.png')});
      await comparisonPage.locator('.locker-back').click();
      await comparisonPage.locator('.locker-grid [data-slot="'+group+'"]').click();
      assert.equal(await cards.first().getAttribute('data-item'),itemId,'Reopening pins equipped item');
      if(group==='title'||group==='avatar'||group==='banner'){
        await comparisonPage.locator('.locker-filter-next').click();
        await comparisonPage.waitForFunction(()=>{const nodes=[...document.querySelectorAll('.locker-choice')];return nodes.length>0&&nodes.every(n=>n.getAttribute('data-exclusive')==='true');});
        assert((await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.exclusive))).every(value=>value==='true'),'Only exclusive items on exclusive page');
        await comparisonPage.locator('.locker-filter-prev').click();
        await comparisonPage.waitForFunction(()=>{const nodes=[...document.querySelectorAll('.locker-choice')];return nodes.length>0&&nodes.every(n=>n.getAttribute('data-exclusive')==='false');});
        assert((await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.exclusive))).every(value=>value==='false'),'Only nonexclusive items on learning page');
      }
      if(width===390||width===1365){
        const stableSizes=await cards.evaluateAll(nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight]));
        const defaults={avatar:'🧪',title:'',theme:'base',banner:'default',atm:'none',fx:'none',frame:'none',font:'standard'};
        await card.click();
        await card.locator('.equipped-status').waitFor({state:'hidden'});
        const removed=await comparisonPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
        assert.equal(removed.equipped[group],defaults[group],'Unequip returns to the original default: '+group);
        assert.deepEqual(await cards.evaluateAll(nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight])),stableSizes,'Unequip must retain picker tile dimensions '+group);
        await comparisonPage.locator('.locker-back').click();
        // Route changes and cosmetic re-rendering can complete after the click.
         // Require all real overview slots, then measure on a rendered frame.
         const overviewSlots=comparisonPage.locator('.locker-grid .locker-slot');
         const overviewDimensions=async()=>{
           await comparisonPage.waitForFunction(()=>{const slots=[...document.querySelectorAll('.locker-grid .locker-slot')];return slots.length===8&&slots.every(el=>el.offsetWidth>0&&el.offsetHeight>0)});
           await comparisonPage.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
           const dimensions=await overviewSlots.evaluateAll(nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight]));
           assert.equal(dimensions.length,8,'All eight overview slots must be rendered');
           assert(dimensions.every(([w,h])=>w>0&&h>0),'Overview slots must have measurable dimensions');
           return dimensions;
         };
         const overview=await overviewDimensions();
        await comparisonPage.locator('.locker-grid [data-slot="'+group+'"]').click();
        await card.click();await card.locator('.equipped-status').waitFor();
        const restored=await comparisonPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
        assert.deepEqual(restored.equipped,saved.equipped);
        await comparisonPage.locator('.locker-back').click();
        assert.deepEqual(await overviewDimensions(),overview,'Overview size must not change after re-equip '+group);
        await comparisonPage.locator('.locker-grid [data-slot="'+group+'"]').click();
        assert.equal(restored.tokens,baseline.tokens);assert.equal(restored.xp,baseline.xp);assert.deepEqual(restored.inventory,baseline.inventory);
      }
      if(group==='banner')assert(await cards.evaluateAll(nodes=>nodes.every(n=>{const el=n.querySelector('.item-name');return getComputedStyle(el).whiteSpace==='nowrap'&&el.scrollWidth<=el.clientWidth+1;})),'Full banner name on one line');
      await comparisonPage.locator('.locker-back').click();
    }
    const beforeReload=await comparisonPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
    if(width===390){
      await comparisonPage.goto(base+'#/locker/avatar?item=kenny_avatar_pink');
      await comparisonPage.locator('.locker-choice.selected[data-item="kenny_avatar_pink"]').waitFor();
      const afterLink=await comparisonPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
      assert.deepEqual(afterLink.equipped,beforeReload.equipped,'Item notification route is preview-only');
      assert.equal(await comparisonPage.locator('.locker-choice[data-category="dinoSkin"]').count(),0);
      await comparisonPage.goto(base+'#/locker/banner?item=kenny_winter_banner');
      await comparisonPage.locator('.locker-choice.selected[data-item="kenny_winter_banner"]').waitFor();
      await comparisonPage.locator('.locker-choice[data-item="kenny_volcano_banner"]').waitFor();
      await comparisonPage.goto(base+'#/locker/skin');
      await comparisonPage.waitForURL('**/#/companions/kenny/skins');
      await comparisonPage.locator('.dino-designer-skin-grid button').filter({hasText:'Kenny Pink'}).waitFor();
      for(const slot of ['offense','defense']){
        await comparisonPage.goto(base+'#/locker/'+slot);
        await comparisonPage.waitForURL('**/#/companions/kenny/equipment');
        await comparisonPage.locator('.start-loadout').waitFor();
      }
      for(const alias of ['#inventory','#inventar','#spind']){
        await comparisonPage.goto(base+alias);
        await comparisonPage.waitForURL('**/#/locker');await comparisonPage.locator('.locker-grid').waitFor();
      }
      await comparisonPage.reload();
      await comparisonPage.locator('.locker-grid').waitFor();
      const afterReload=await comparisonPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
      for(const key of ['equipped','inventory','dinoSeasons','companions','xp','tokens'])assert.deepEqual(afterReload[key],beforeReload[key],'Reload preserves '+key);
      const shell=await comparisonPage.locator('.universe.ux-shell').evaluate(el=>({theme:el.dataset.theme,frame:el.dataset.frame,font:el.dataset.font}));
      for(const key of ['theme','frame','font'])assert.equal(shell[key],beforeReload.equipped[key]);
    }
    await check(comparisonPage, 'Velvet Voltage inventory ' + width);
    await comparisonContext.close();
  }
  console.log('PASS: complete titles fit every thumbnail and preview; effects and backgrounds show only the selected cosmetic.');

  const bannerContext = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const bannerPage = await bannerContext.newPage();
  await bannerPage.addInitScript((itemIds) => {
    localStorage.setItem('studyverse_import_prompt_seen_v1', '1');
    localStorage.setItem('studyverse_profile_v1', JSON.stringify({
      xp: 0,
      tokens: 10000,
      nickname: 'BannerTester',
      inventory: ['chem_link'],
      equipped: { banner: 'molecule' },
      claimedLevels: {},
      activity: [],
      shopDropMigrationV1: true,
      rewardSeen: Object.fromEntries(itemIds.map((id) => [id, true])),
      rewardQueue: [],
      trainerSaves: {
        'pos-pa-01': {
          courseDone: { first: true, second: true },
          solved: Object.fromEntries(Array.from({ length: 10 }, (_, index) => ['d' + index, true])),
        },
      },
    }));
  }, [...fs.readFileSync('src/app/shop-items.ts', 'utf8').matchAll(/\{id:'([^']+)'/g)]
    .map((match) => match[1]));
  await bannerPage.goto(base, { waitUntil: 'load' });
  const bannerNotice = bannerPage.locator('.notice button');
  if (await bannerNotice.isVisible()) await bannerNotice.click();
  await bannerPage.locator('.navigation button[aria-label="Item-Shop"]').click();
  const specialBanners = [
    { name: 'Pink Paradise', key: 'pink_paradise', scene: 'pink', color: 'rgb(105, 48, 95)', drop: 'global' },
    { name: 'Solitaire Cascade', key: 'solitaire', scene: 'solitaire', color: 'rgb(16, 46, 50)', drop: 'pos-pa-01' },
    { name: 'Parallel Pulse', key: 'parallel_pulse', scene: 'parallel', color: 'rgb(23, 32, 67)', drop: 'pos-pa-01' },
  ];
  async function openBannerPreview(card, { name, key, scene, color }) {
    const thumbnail = card.locator('app-cosmetic-banner img');
    await thumbnail.scrollIntoViewIfNeeded();
    assert(await thumbnail.evaluate(async (image, key) => {
      await image.decode();
      return image.naturalWidth > 0 && image.src.endsWith('/' + key + '.webp');
    }, key), name + ' must use its own thumbnail');
    await card.click();
    const stage = bannerPage.locator('.preview-after .shop-live-stage[data-banner="' + key + '"]');
    await stage.locator('.scene-' + scene).waitFor({ state: 'visible' });
    assert.equal(await stage.locator('.banner-scene:visible').count(), 1);
    assert((await stage.locator('.shop-live-hero').evaluate((hero) =>
      getComputedStyle(hero).backgroundImage)).includes(color),
    name + ' must show its own background instead of the equipped one');
  }
  for (const banner of specialBanners) {
    const card = bannerPage.locator('.store-item[data-category="banner"]').filter({ hasText: banner.name });
    await openBannerPreview(card, banner);
    await bannerPage.locator('.shop-preview-modal .btn.primary').click();
    await bannerNotice.click();
  }
  await bannerPage.locator('.navigation button[aria-label="Spind"]').click();
  await bannerPage.locator('.locker-grid [data-slot="banner"]').click();
  for (const banner of specialBanners) {
    const card = bannerPage.locator('.locker-choice[data-category="banner"]').filter({ hasText: banner.name });
    await card.click();
    const img=bannerPage.locator('.locker-banner img');
    assert(await img.evaluate(async el=>{await el.decode();return el.naturalWidth>el.naturalHeight;}),'Actual banner asset in inline preview');
  }
  await bannerContext.close();
  console.log('PASS: Pink Paradise, Solitaire Cascade, and Parallel Pulse show their Shop and Inventory previews.');

  const refundContext=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
  const refundPage=await refundContext.newPage();
  await refundPage.addInitScript(()=>{
   localStorage.setItem('studyverse_import_prompt_seen_v1','1');
   const purchased={sharp_sheep:true,sharp_theme:true,sharp_scissors:true};
   const trainer={xp:0,coins:500,purchased,earned:{},solved:{},learned:{}};
   localStorage.setItem('sharpverse_pa01_v1',JSON.stringify(trainer));
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:500,nickname:'RefundTester',
    inventory:['sharp_sheep','sharp_theme','sharp_scissors','dsai_bot'],
    equipped:{theme:'sharp_theme',atm:'none',frame:'none',avatar:'🐑',font:'standard',banner:'default',title:'',fx:'none'},
    claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],
    kennyWonItems:{sharp_sheep:true,sharp_theme:true},trainerSaves:{'pos-pa-01':trainer}}));
  });
  await refundPage.goto(base,{waitUntil:'load'});
  const refund=await refundPage.evaluate(()=>({profile:JSON.parse(localStorage.getItem('studyverse_profile_v1')),
   trainer:JSON.parse(localStorage.getItem('sharpverse_pa01_v1'))}));
  assert.equal(refund.profile.tokens,1100,'Two Kenny Sharpverse drops must refund 300 TT each');
  assert(!refund.profile.inventory.includes('sharp_sheep')&&!refund.profile.inventory.includes('sharp_theme'));
  assert(refund.profile.inventory.includes('sharp_scissors')&&refund.profile.inventory.includes('dsai_bot'),
   'Legitimately owned and other-Verse cosmetics must survive the refund');
  assert.equal(refund.profile.equipped.avatar,'🧪');
  assert.equal(refund.profile.equipped.theme,'base');
  assert(!refund.trainer.purchased.sharp_sheep&&!refund.trainer.purchased.sharp_theme,
   'Old trainer saves must not restore revoked Kenny drops');
  await refundPage.reload({waitUntil:'load'});
  assert.equal((await refundPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')))).tokens,1100,
   'The migration must not refund the same items twice');
  await refundContext.close();
  console.log('PASS: Kenny Sharpverse refunds are selective and idempotent.');
  // Feeding spends one shared wallet, awards a reveal for each draw and reaches
  // level 2 after precisely three feeds without granting study XP.
  const dinoContext=await browser.newContext({
    viewport: { width: 390, height: 800 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const dinoPage=await dinoContext.newPage();
  await dinoPage.addInitScript(()=>{
   localStorage.setItem('studyverse_import_prompt_seen_v1','1');
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:10000,nickname:'DinoTester',
    inventory:[],equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
    claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[]}));
  });
  await dinoPage.goto(base,{waitUntil:'load'});
  await dinoPage.locator('.navigation button[aria-label="Begleiter"]').tap();
  await dinoPage.locator('.companion-season-shortcut').tap();
  for(let n=1;n<=3;n++){
   await dinoPage.locator('.kenny-feed-btn').tap();
   await dinoPage.locator('.kenny-stage.kenny-feeding').waitFor();
   assert.equal(await dinoPage.locator('.notification-celebration').count(),0,
    'Reward must wait while Kenny walks to his meal');
   if(n===1){
    await dinoPage.waitForTimeout(1100);
    assert.equal(await dinoPage.locator('.notification-celebration').count(),0,
     'Feeding animation must remain visible for more than a brief flash');
    const delivery=await dinoPage.evaluate(()=>{
     const stage=document.querySelector('.kenny-stage').getBoundingClientRect();
     const drone=document.querySelector('.kenny-drone');
     const meat=document.querySelector('.kenny-meat');
     return {stageRight:stage.right,droneLeft:drone.getBoundingClientRect().left,
      droneOpacity:Number(getComputedStyle(drone).opacity),meatOpacity:Number(getComputedStyle(meat).opacity)};
    });
    assert(delivery.droneLeft<delivery.stageRight&&delivery.droneOpacity>.3&&delivery.meatOpacity>.3,
     'The drone must fly into the stage and release the meat before Kenny eats: '+JSON.stringify(delivery));
    await dinoPage.screenshot({path:path.join(screenshots,'kenny-feeding-390.png')});
    await dinoPage.waitForTimeout(900);
    await dinoPage.screenshot({path:path.join(screenshots,'kenny-eating-390.png')});
   }
   await dinoPage.locator('.kenny-stage.kenny-feeding').waitFor({state:'hidden'});
   await dinoPage.waitForFunction(n=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).dinoSeasons['kenny-2026'].feeds===n,n);
   if(n===3){
     await dinoPage.locator('.notification-celebration').waitFor();
     assert((await dinoPage.locator('.notification-celebration').innerText()).includes('Level 2'));
   }
   if(await dinoPage.locator('.notification-celebration').isVisible()){
     await dinoPage.screenshot({path:path.join(screenshots,'kenny-reward-'+n+'.png')});
     await dinoPage.locator('.notification-finish').tap();
     await dinoPage.locator('.notification-celebration').waitFor({state:'hidden'});
   }
  }
  const dinoProfile=await dinoPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert.equal(dinoProfile.dinoSeasons['kenny-2026'].feeds,3);
  assert.equal(dinoProfile.xp,0,'Feeding must never grant learning XP');
  assert(dinoProfile.tokens>=9100,'300 TT per feed, net of random Token rewards');
  await dinoPage.locator('.kenny-action-row .kenny-style-btn').tap();
  await dinoPage.locator('.dino-designer-grid').waitFor({state:'visible'});
  assert.equal(await dinoPage.locator('.dino-designer-card').count(),1);
  assert.equal(await dinoPage.locator('.dino-designer-locked').count(),0);
  assert.equal(await dinoPage.locator('.dino-designer-skin-grid button:disabled').count(),0);
  await dinoPage.locator('.designer-back').tap();
  await dinoPage.locator('.kenny-page').waitFor();
  await dinoContext.close();
  console.log('PASS: Kenny viewport, three feeds, reward reveals, XP isolation and locked skins.');
  // The blue avatar is granted at the 25th feed, independently of the random drop.
  const allIds=[...fs.readFileSync('src/app/shop-items.ts','utf8').matchAll(/\{id:'([^']+)'/g),
   ...fs.readFileSync('src/app/dino-season.ts','utf8').matchAll(/\{id:'([^']+)'/g)]
   .map(match=>match[1]).concat('kenny_skin_zebra').filter(id=>id!=='kenny_avatar');

  // A nearly complete Kenny collection should see the ENTIRE prize dialog
  // on one screen, not a tiny scroll box below redundant help text.
  for(const [width,theme] of [[390,'base'],[1365,'base'],[390,'christmas_candy'],[1640,'christmas_candy']]){
   const poolContext=await browser.newContext({viewport:{width,height:800},deviceScaleFactor:1});
   const poolPage=await poolContext.newPage();
   await poolPage.addInitScript(({owned,theme})=>{
    const collected = sessionStorage.getItem('studyverse_test_zebra_owned') === '1'
      ? [...owned, 'kenny_skin_zebra'] : owned;
    const inventory = collected.filter(id =>
      (sessionStorage.getItem('studyverse_test_missing_green') !== '1' || id !== 'kenny_skin_green') &&
      (sessionStorage.getItem('studyverse_test_missing_reindeer') !== '1' || id !== 'kenny_skin_reindeer'));
    localStorage.setItem('studyverse_import_prompt_seen_v1','1');
    localStorage.setItem('studyverse_profile_v1',JSON.stringify({
     xp:0,tokens:900,nickname:'PrizePreview',
     inventory,equipped:{theme,atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
     claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],
     dinoSeasons:{'kenny-2026':{feeds:25,skin:'blue',overfeeds:0,overTokenWins:0,settled:false,settlement:0}}
    }));
   },{owned:allIds.filter(id=>id!=='kenny_skin_zebra'),theme});
   await poolPage.goto(base,{waitUntil:'load'});
   await poolPage.locator('.season-link:visible').click();
   await poolPage.locator('.kenny-page').waitFor({state:'visible'});
   await poolPage.waitForFunction(()=>document.querySelector('.universe')?.classList.contains('kenny-mode'));
   assert.equal(await poolPage.locator('.kenny-test-unlock').count(),0,
    'The temporary free drop is not available without an authenticated cloud account');
   if (width <= 700) {
    const spriteFits = await poolPage.locator('.kenny-play .kenny-sprite').evaluate((sprite) => {
      const bounds = sprite.getBoundingClientRect();
      const stage = sprite.parentElement.getBoundingClientRect();
      return bounds.top >= stage.top && bounds.bottom <= stage.bottom &&
        bounds.left >= stage.left && bounds.right <= stage.right;
    });
    assert(spriteFits, 'Kenny’s max-level sprite must fit completely in the mobile feeding stage');
   }
   const prizeSelector = width <= 700 ? '.kenny-mobile-prizes' : '.kenny-pool-button';
   const poolButtonFit=await poolPage.evaluate((selector)=>{
    const rect=selector=>{const box=document.querySelector(selector)?.getBoundingClientRect();return box?{top:box.top,bottom:box.bottom,height:box.height}:null};
    return {button:rect(selector),
      navigation:rect('.sidebar .navigation'),navButton:rect('.sidebar .navigation button'),
      page:rect('.kenny-page'),main:rect('main'),workspace:rect('.workspace'),
      ctrl:rect('.kenny-controls'),viewport:innerHeight};
   }, prizeSelector);
   console.log('KENNY POOL BUTTON GEOMETRY '+width+': '+JSON.stringify(poolButtonFit));
   assert(poolButtonFit.button&&
      (width>700 || (poolButtonFit.navigation.height<=80 &&
        poolButtonFit.button.bottom<=poolButtonFit.navigation.top+2)),
    'The collector prize button must stay above the single-row mobile navigation: '+
     JSON.stringify(poolButtonFit));
   const before=await poolPage.locator('.kenny-stage').boundingBox();
   // Inspect the exact third sprite frame without consuming tokens or changing saves.
   const mealGeometry=await poolPage.locator('.kenny-play>.kenny-stage').evaluate(stage=>{
     const sprite=stage.querySelector('.kenny-sprite'),meat=stage.querySelector('.kenny-meat');
     const idle=sprite.getBoundingClientRect(),bounds=stage.getBoundingClientRect();
     stage.classList.add('kenny-feeding');
     try{
       for(const el of [sprite,meat]){
         for(const anim of el.getAnimations()){anim.pause();anim.currentTime=2000;}
       }
       const s=sprite.getBoundingClientRect(),m=meat.getBoundingClientRect();
       return {idle:(idle.left+idle.width/2-bounds.left)/bounds.width,dx:Math.abs(s.left+s.width*.8-m.left-m.width/2),dy:Math.abs(s.top+s.height*.64-m.top-m.height/2),width:s.width,height:s.height,visible:Number(getComputedStyle(meat).opacity),inside:s.left>=bounds.left-2&&s.right<=bounds.right+2};
     }finally{stage.classList.remove('kenny-feeding');}
   });
   assert(mealGeometry.inside&&mealGeometry.visible>.9&&mealGeometry.dx<=Math.max(4,mealGeometry.width*.025)&&mealGeometry.dy<=Math.max(5,mealGeometry.height*.065),'Kenny mouth and delivered meal must align: '+JSON.stringify(mealGeometry));
   if(width>700)assert(mealGeometry.idle<.46&&mealGeometry.idle>.42,'Desktop Kenny stands slightly left of center');
   if(width>700){
     const controls=await poolPage.locator('.kenny-controls').boundingBox(),season=await poolPage.locator('.kenny-season-summary').boundingBox();
     assert(before&&controls&&season&&controls.x>=before.x+before.width-1&&season.x>=before.x+before.width-1,'Feeding controls and season info belong to the right of Kenny');
     const heading=await poolPage.locator('.kenny-page-heading').boundingBox(),title=await poolPage.locator('.kenny-page-heading>.page-title').boundingBox(),actions=await poolPage.locator('.companion-kenny-back').boundingBox();
     assert(heading&&title&&actions&&before.y-heading.y-heading.height<=18&&before.y-title.y-title.height<=28,'Kenny stage must start immediately beneath its heading');
     assert(Math.abs(actions.x-controls.x)<=2&&Math.abs(actions.width-controls.width)<=2,'Top actions align with right controls');
     const identity=await poolPage.locator('.kenny-play>.kenny-stage>.kenny-stage-name').boundingBox();
     assert(identity&&identity.y>=before.y&&identity.y-before.y<=30,'Kenny identity belongs at the top of the stage');
     assert.equal(await poolPage.locator('.kenny-play>.kenny-stage>.kenny-stage-label').count(),0);
     assert(await poolPage.locator('.kenny-season-countdown').isVisible());
     assert(await poolPage.locator('.kenny-mobile-countdown').isHidden());
   }
   await poolPage.locator(prizeSelector).click();
   await poolPage.locator('.kenny-pool-dialog').waitFor({state:'visible'});
   const after=await poolPage.locator('.kenny-stage').boundingBox();
   assert(before&&after&&['x','y','width','height'].every(k=>Math.abs(before[k]-after[k])<=1),
     'Opening the prize popup must never resize or move Kenny: '+JSON.stringify({before,after,width,theme}));
   const overlay=await poolPage.locator('.kenny-dialog-veil').evaluate(el=>{
     const r=el.getBoundingClientRect(),m=el.querySelector('.kenny-pool-dialog').getBoundingClientRect(),s=getComputedStyle(el);
     return {position:s.position,x:r.x,y:r.y,w:r.width,h:r.height,vw:innerWidth,vh:innerHeight,
       mx:m.x,my:m.y,mw:m.width,mh:m.height,bg:s.backgroundColor,
       covers:el.contains(document.elementFromPoint(2,2))};
   });
   assert(overlay.position==='fixed'&&Math.abs(overlay.x)<=1&&Math.abs(overlay.y)<=1&&
     Math.abs(overlay.w-overlay.vw)<=1&&Math.abs(overlay.h-overlay.vh)<=1&&
     Math.abs(overlay.mx+overlay.mw/2-overlay.vw/2)<=2&&Math.abs(overlay.my+overlay.mh/2-overlay.vh/2)<=2&&
     overlay.mw<=overlay.vw-8&&overlay.mh<=overlay.vh-8&&overlay.covers&&overlay.bg!=='rgba(0, 0, 0, 0)',
     'Prize popup must be centered in a full-screen overlay: '+JSON.stringify({overlay,width,theme}));
   const exclusiveSection=poolPage.locator('.kenny-pool-section').filter({hasText:'Saisonexklusiv'}).first();
   assert.equal(await exclusiveSection.locator('.kenny-pool-items > span').count(), 1,
     'A completed regular collection must leave only the missing white skin in the prize pool');
   const exclusiveLayout=await exclusiveSection.locator('.kenny-pool-items').evaluate(el=>{
     const bar=el.querySelector('.kenny-pool-zebra-divider');
     const zebra=el.querySelector('.kenny-pool-zebra');
     const children=[...el.children];
     return {bar:bar?.textContent?.trim(),barPosition:children.indexOf(bar),
       zebraPosition:children.indexOf(zebra),totalChildren:children.length,
       heading:el.closest('.kenny-pool-section')?.querySelector(':scope > strong')?.textContent?.trim(),
       zebraLabel:zebra?.textContent?.trim()};
   });
   assert(exclusiveLayout.bar==='Exklusiv ab Level 4 mit 0,5%'&&
     exclusiveLayout.zebraLabel?.includes('Kenny Weiß')&&
     exclusiveLayout.barPosition===exclusiveLayout.totalChildren-2&&
     exclusiveLayout.zebraPosition===exclusiveLayout.totalChildren-1&&
     !exclusiveLayout.heading?.includes('Zebra separat'),
     'The white skin must appear immediately after its own rarity bar, following Kenny Rot: '+JSON.stringify(exclusiveLayout));
   assert.equal(await exclusiveSection.locator('.kenny-pool-complete-regular').count(),1,
     'The five ordinary season exclusives must show their own completed note');
   assert.equal(await exclusiveSection.locator('.kenny-pool-complete-zebra').count(),0,
     'The rare white-skin note must stay absent before it is owned');
   const modal=await poolPage.evaluate(()=>{
    const root=document.querySelector('.kenny-pool-dialog');
    const list=document.querySelector('.kenny-pool-scroll');
    const rect=root.getBoundingClientRect();
    const rows=[...list.children].map(el=>el.getBoundingClientRect());
    const listRect=list.getBoundingClientRect();
    return {viewport:innerHeight,modalTop:rect.top,modalBottom:rect.bottom,
      modalScroll:root.scrollHeight,modalClient:root.clientHeight,
      listScroll:list.scrollHeight,listClient:list.clientHeight,
      sectionCount:rows.length,contentBottom:Math.max(...rows.map(r=>r.bottom)),
      listBottom:listRect.bottom,overflow:document.documentElement.scrollHeight-innerHeight};
   });
   assert(modal.sectionCount===5&&modal.modalTop>=-1&&modal.modalBottom<=modal.viewport+2&&
     modal.modalScroll<=modal.modalClient+3&&modal.listScroll<=modal.listClient+3&&
     modal.contentBottom<=modal.listBottom+3&&modal.overflow<=3,
     'The compact full-prize popup must fit the whole viewport without scrolling at '+width+': '+JSON.stringify(modal));
   assert.equal(await poolPage.locator('.kenny-pool-dialog > p').count(),0,
    'Redundant explanation paragraphs must not use modal height');
   await poolPage.screenshot({path:path.join(screenshots,'kenny-prize-modal-'+theme+'-'+width+'.png')});
   // addInitScript reseeds localStorage on every reload. Pass the collected
   // state via sessionStorage so the next document loads Zebra as owned.
   await poolPage.evaluate(()=>sessionStorage.setItem('studyverse_test_zebra_owned','1'));
   await poolPage.reload({waitUntil:'load'});
   await poolPage.locator('.season-link:visible').click();
   await poolPage.locator(prizeSelector).click();
   await poolPage.locator('.kenny-pool-dialog').waitFor({state:'visible'});
   const completeSection = poolPage.locator('.kenny-pool-section')
     .filter({ hasText: 'Saisonexklusiv' }).first();
   assert.deepEqual(await completeSection.locator('.kenny-pool-complete').allInnerTexts(),
     ['Alles aus dieser Kategorie eingesammelt.'],
     'The fully owned exclusive category must show the same single completion message as other categories');
   assert.equal(await completeSection.locator('.kenny-pool-items > span').count(), 0);
   assert.equal(await completeSection.locator('.kenny-pool-zebra-divider').count(), 0);
   if (width === 390) {
     await poolPage.screenshot({ path: path.join(screenshots, 'kenny-prizes-complete-'+theme+'-390.png') });
   }
   await poolPage.evaluate(() => sessionStorage.setItem('studyverse_test_missing_green', '1'));
   await poolPage.reload({ waitUntil: 'load' });
   await poolPage.locator('.season-link:visible').click();
   await poolPage.locator(prizeSelector).click();
   const partialSection = poolPage.locator('.kenny-pool-section')
     .filter({ hasText: 'Saisonexklusiv' }).first();
   await partialSection.waitFor();
   assert.equal(await partialSection.locator('.kenny-pool-items > span').count(), 1);
   assert((await partialSection.locator('.kenny-pool-items > span').innerText()).includes('Kenny Grün'));
   assert.equal(await partialSection.locator('.kenny-pool-complete-regular').count(), 0);
   assert.equal(await partialSection.locator('.kenny-pool-complete-zebra').count(), 1,
     'Directly granted Zebra must complete only its own group while a missing regular skin stays listed');
   if(width>=1001){
     await poolPage.evaluate(()=>sessionStorage.setItem('studyverse_test_missing_reindeer','1'));
     await poolPage.reload({waitUntil:'load'});
     await poolPage.locator('.season-link:visible').click();
     await poolPage.locator(prizeSelector).click();
     const seasonSection=poolPage.locator('.kenny-pool-section[data-tier="event"]');
     await seasonSection.waitFor();
     assert((await seasonSection.locator('[data-item="kenny_skin_reindeer"]').innerText()).includes('5'));
     assert((await seasonSection.locator(':scope > strong').innerText()).includes('14'));
     assert.equal(await poolPage.locator('.kenny-pool-section[data-tier="reindeer"]').count(),0);
     for(const label of ['Banner, Hintergründe & Themes','Effekte & Rahmen','Avatare & Titel']){
       assert.equal(await poolPage.locator('.kenny-pool-section > strong').filter({hasText:label}).count(),1);
     }
     await poolPage.locator('.kenny-dialog-close').click();
     await poolPage.locator('.kenny-action-row .kenny-style-btn').click();
     await poolPage.locator('.dino-designer-card').waitFor();
     for(const viewport of [{width:1280,height:720},{width:1366,height:768},{width:1920,height:1080}]){
       await poolPage.setViewportSize(viewport);
       const layout=await poolPage.evaluate(()=>{
         const get=s=>document.querySelector(s),box=s=>get(s).getBoundingClientRect();
         const card=box('.dino-designer-card'),stage=box('.dino-designer-live'),page=box('.dino-designer-page'),grid=box('.dino-designer-grid'),skin=box('.dino-designer-skin-grid .kenny-skin-preview'),equip=box('.designer-equip');
         const host=get('app-dino-designer'),main=get('.workspace>main');
         return {width:card.width,gridWidth:grid.width,pageWidth:page.width,bottom:card.bottom,pageBottom:page.bottom,stageHeight:stage.height,skinHeight:skin.height,equipBottom:equip.bottom,hostOverflow:host.scrollHeight-host.clientHeight,mainOverflow:main.scrollHeight-main.clientHeight,rootOverflow:document.documentElement.scrollHeight-innerHeight};
       });
       assert(layout.width>=layout.pageWidth-2&&Math.abs(layout.bottom-layout.pageBottom)<=2&&layout.stageHeight>=140&&layout.skinHeight>=70&&layout.equipBottom<=layout.bottom+1&&layout.hostOverflow<=3&&layout.mainOverflow<=3&&layout.rootOverflow<=3,'Full-size designer must fill the viewport with readable skins and no scrolling: '+JSON.stringify(layout));
       await poolPage.screenshot({path:path.join(screenshots,'kenny-designer-full-'+theme+'-'+viewport.width+'.png')});
     }
   }
   await poolContext.close();
  }
  console.log('PASS: Kenny complete-collection prize dialog and temporary reward gating.');
  const avatarContext=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
  const avatarPage=await avatarContext.newPage();
  await avatarPage.addInitScript(ids=>{
   localStorage.setItem('studyverse_import_prompt_seen_v1','1');
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:1000,nickname:'AvatarTester',
    inventory:ids,equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
    claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],
    dinoSeasons:{'kenny-2026':{feeds:24,overfeeds:0,overTokenWins:0,skin:'blue',settled:false,settlement:0}}}));
   const original=crypto.getRandomValues.bind(crypto);
   crypto.getRandomValues=array=>{
    if(array instanceof Uint32Array){array[0]=0;return array;}
    return original(array);
   };
  },allIds);
  await avatarPage.goto(base,{waitUntil:'load'});
  await avatarPage.locator('.navigation button[aria-label="Begleiter"]').click();
  await avatarPage.locator('.companion-season-shortcut').click();
  await avatarPage.locator('.kenny-feed-btn').click();
  await avatarPage.locator('.notification-celebration').waitFor();
  assert((await avatarPage.locator('.notification-celebration').innerText()).includes('Kenny bleibt für immer'));
  const avatarSave=await avatarPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert(avatarSave.inventory.includes('kenny_avatar'));
  await avatarPage.locator('.notification-finish').click();
  await avatarPage.locator('.notification-bell').click();
  await avatarPage.locator('.notification-entry[data-event="item:kenny_avatar"] .notification-action').click();
  await avatarPage.locator('.locker-choice[data-category="avatar"]').filter({hasText:'Kenny Blau'}).waitFor();
  await avatarContext.close();
  console.log('PASS: level 5 grants blue Kenny avatar, full-body reveal and direct inventory shortcut.');
  const colorContext=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
  const colorPage=await colorContext.newPage();
  await colorPage.addInitScript(ids=>{
   localStorage.setItem('studyverse_import_prompt_seen_v1','1');
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:1000,nickname:'PinkTester',
    inventory:ids,equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
    claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[]}));
   const original=crypto.getRandomValues.bind(crypto);
   crypto.getRandomValues=array=>{if(array instanceof Uint32Array){array[0]=0;return array;}return original(array);};
  },[...allIds,'kenny_avatar'].filter(id=>(!id.startsWith('kenny_skin_')||id==='kenny_skin_reindeer')&&id!=='kenny_avatar_pink'));
  await colorPage.goto(base,{waitUntil:'load'});
  await colorPage.locator('.navigation button[aria-label="Begleiter"]').click();
  await colorPage.locator('.companion-season-shortcut').click();
  await colorPage.locator('.kenny-feed-btn').click();
  await colorPage.locator('.notification-celebration').waitFor();
  const colorProfile=await colorPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert(colorProfile.inventory.includes('kenny_skin_blue')&&colorProfile.inventory.includes('kenny_skin_pink')&&colorProfile.inventory.includes('kenny_avatar_pink'));
  assert(colorProfile.kennyWonItems['kenny_avatar_pink']);
  assert(colorProfile.notifications.some(e=>e.item==='kenny_skin_pink'));
  assert(colorProfile.notifications.some(e=>e.item==='kenny_avatar_pink'));
  await colorPage.locator('.notification-finish').click();
  await colorPage.locator('.notification-bell').click();
  await colorPage.locator('.notification-entry[data-event="item:kenny_skin_pink"] .notification-action').click();
  await colorPage.locator('.dino-designer-skin-grid button').filter({hasText:'Kenny Pink'}).waitFor();
  await colorPage.locator('.designer-back').click();
  await colorPage.locator('.navigation button[aria-label="Item-Shop"]').click();
  await colorPage.locator('.navigation button[aria-label="Spind"]').click();
  await colorPage.locator('.locker-grid [data-slot="avatar"]').click();
  await colorPage.locator('.locker-choice').first().waitFor({state:'visible'});
  await colorPage.locator('.locker-filter-next').click();
  const pinkAvatar=colorPage.locator('.locker-choice[data-category="avatar"][data-item="kenny_avatar_pink"]');
  await pinkAvatar.waitFor({state:'visible'});
  assert.equal(await pinkAvatar.count(),1,'The matching avatar remains in the exclusive avatar slot');
  assert.equal(await pinkAvatar.getAttribute('data-exclusive'),'true');
  assert.equal(await colorPage.locator('.locker-choice[data-category="dinoSkin"]').count(),0,'Dino skins use their own companion slot');
  await colorPage.locator('.locker-back').click();
  assert.equal(await colorPage.locator('.locker-companions,.companion-slot').count(),0);
  await colorPage.locator('.navigation button[aria-label="Begleiter"]').click();
  await colorPage.locator('.companion-actions button').filter({hasText:'anpassen'}).click();
  await colorPage.locator('.dino-designer-skin-grid button').filter({hasText:'Kenny Pink'}).waitFor();
  await colorPage.locator('.designer-back').click();
  await colorPage.locator('.companions-page').waitFor();
  await colorContext.close();
  console.log('PASS: skin and avatar earned together, designer reachable via history.');

  // Reindeer has exactly the same three-step reveal as other color skins.
  const deerContext=await browser.newContext({viewport:{width:390,height:800}});
  const deerPage=await deerContext.newPage();
  await deerPage.addInitScript(ids=>{
   localStorage.setItem('studyverse_import_prompt_seen_v1','1');
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:1000,nickname:'ReindeerTester',
    inventory:ids,equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
    claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],
    dinoSeasons:{'kenny-2026':{feeds:25,skin:'blue',overfeeds:0,overTokenWins:0,settled:false,settlement:0}}}));
   const original=crypto.getRandomValues.bind(crypto);
   crypto.getRandomValues=array=>{if(array instanceof Uint32Array){array[0]=0;return array;}return original(array);};
  },[...allIds,'kenny_avatar'].filter(id=>!['kenny_skin_reindeer','kenny_avatar_reindeer','kenny_winter_banner'].includes(id)));
  await deerPage.goto(base,{waitUntil:'load'});
  // Compare all four Reindeer poses to the shared Blue Kenny animation in Chromium.
  const deerFrames=await deerPage.evaluate(async()=>{
    const play=document.createElement('div'),stage=document.createElement('div'),sprite=document.createElement('div');
    play.className='kenny-play';stage.className='kenny-stage';sprite.className='kenny-sprite';
    play.style.cssText='position:absolute;width:420px;height:340px;visibility:hidden;pointer-events:none';
    stage.style.height='340px';stage.append(sprite);play.append(stage);document.body.append(play);
    try {
      const result={};
      for(const [kind,times,duration,name] of [['idle',[10,35,58,85],6400,'kenny-look'],['feed',[10,45,68,90],3200,'kenny-feed-frames']]){
        for(const skin of ['blue','reindeer']){
          sprite.dataset.skin=skin;
          stage.classList.toggle('kenny-feeding',kind==='feed');
          getComputedStyle(sprite).animationName;
          const animation=sprite.getAnimations().find(a=>a.animationName===name);
          if(!animation)throw Error('Missing shared '+kind+' animation for '+skin);
          animation.pause();await animation.ready;
          const frames=[];
          for(const time of times){
            animation.currentTime=time/100*duration;
            const style=getComputedStyle(sprite),url=style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
            if(!url)throw Error('Expected sprite strip: '+style.backgroundImage);
            const image=new Image();image.src=url;await image.decode();
            frames.push({url,width:image.naturalWidth,height:image.naturalHeight,size:style.backgroundSize,position:style.backgroundPosition,ratio:style.aspectRatio});
          }
          result[skin+'-'+kind]=frames;
        }
      }
      return result;
    }finally{play.remove();}
  });
  for(const kind of ['idle','feed']){
    const frames=deerFrames['reindeer-'+kind],blue=deerFrames['blue-'+kind];
    assert.equal(new Set(frames.map(f=>f.url)).size,1,'One shared-layout strip per animation');
    assert.equal(new Set(frames.map(f=>f.position)).size,4,'Four distinct sprite positions');
    frames.forEach((f,i)=>{
      assert(f.url.includes('kenny-reindeer-'+kind+'-strip'),'Correct Reindeer sheet: '+f.url);
      assert.equal(f.width,2164);assert.equal(f.height,727);
      assert.equal(f.size,blue[i].size);assert.equal(f.position,blue[i].position);assert.equal(f.ratio,blue[i].ratio);
    });
  }
  await deerPage.locator('.season-link:visible').click();
  await deerPage.locator('.kenny-feed-btn').click();
  await deerPage.locator('.notification-celebration').waitFor();
  const deerSave=await deerPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  for(const id of ['kenny_skin_reindeer','kenny_avatar_reindeer','kenny_winter_banner']){
    assert(deerSave.inventory.includes(id));assert(deerSave.notifications.some(e=>e.item===id));
  }
  assert.equal(new Set(deerSave.notifications.filter(e=>['kenny_skin_reindeer','kenny_avatar_reindeer','kenny_winter_banner'].includes(e.item)).map(e=>e.group)).size,1);
  await deerPage.locator('.notification-finish').click();
  await deerPage.locator('.notification-bell').click();
  await deerPage.locator('.notification-entry[data-event="item:kenny_skin_reindeer"] .notification-action').click();
  const beforeSkin=await deerPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).dinoSeasons['kenny-2026'].skin);
  assert.equal(await deerPage.getByRole('button',{name:'Rig testen'}).count(),0);
  assert.equal(await deerPage.locator('app-kenny-rig-preview').count(),0);
  await deerPage.locator('.dino-designer-skin-grid button').filter({hasText:'Kenny Rentier'}).click();
  assert.equal(await deerPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).dinoSeasons['kenny-2026'].skin),beforeSkin);
  await deerPage.locator('.designer-equip').click();
  assert.equal(await deerPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).dinoSeasons['kenny-2026'].skin),'reindeer');
  await deerContext.close();

  const botContext = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const botPage = await botContext.newPage();
  await botPage.addInitScript((inventory) => {
    localStorage.setItem('studyverse_import_prompt_seen_v1', '1');
    localStorage.setItem('studyverse_profile_v1', JSON.stringify({
      xp: 0, tokens: 900, nickname: 'BotTester', inventory, equipped: { avatar: '🧪' },
      claimedLevels: {}, activity: [], shopDropMigrationV1: true, rewardSeen: {}, rewardQueue: [],
    }));
    const original = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (array) => {
      if (!(array instanceof Uint32Array)) return original(array);
      array[0] = 0;
      return array;
    };
  }, allIds.filter((id) => id !== 'dsai_bot'));
  await botPage.goto(base, { waitUntil: 'load' });
  await botPage.locator('.season-link:visible').click();
  await botPage.locator('.kenny-feed-btn').click();
  await botPage.locator('.notification-celebration').waitFor();
  const botSave=await botPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert(botSave.inventory.includes('dsai_bot'));
  assert(botSave.notifications.some(e=>e.item==='dsai_bot'));
  await botPage.locator('.notification-finish').click();
  await botPage.locator('.notification-bell').click();
  await botPage.locator('.notification-entry[data-event="item:dsai_bot"] .notification-action').click();
  await botPage.locator('.locker-choice[data-item="dsai_bot"]').click();
  await botPage.waitForFunction(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).equipped.avatar==='🤖');
  await botContext.close();
  console.log('PASS: Data-Bot drop remains owned and can be equipped via Spind.');

  // A non-avatar prize must name the cosmetic category (as Shop / Inventory
  // do) and put Kenny's random sentence on a separate line from its description.
  const itemContext=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
  const itemPage=await itemContext.newPage();
  await itemPage.addInitScript(ids=>{
   localStorage.setItem('studyverse_import_prompt_seen_v1','1');
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:900,nickname:'BubbleTester',
    inventory:ids,equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
    claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[]}));
   const original=crypto.getRandomValues.bind(crypto);
   crypto.getRandomValues=array=>{if(array instanceof Uint32Array){array[0]=0;return array;}return original(array)};
  },allIds.filter(id=>id!=='bubbles'));
  await itemPage.goto(base,{waitUntil:'load'});
  await itemPage.locator('.season-link:visible').click();
  await itemPage.locator('.kenny-feed-btn').click();
  await itemPage.locator('.notification-celebration').waitFor({state:'visible'});
  const itemSave=await itemPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert(itemSave.inventory.includes('bubbles'));
  assert(itemSave.notifications.some(e=>e.item==='bubbles'));
  await itemPage.screenshot({path:path.join(screenshots,'kenny-item-drop-390.png')});
  await itemContext.close();
  console.log('PASS: non-avatar drop appears in the shared celebration and history.');
  const maxContext=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
  const maxPage=await maxContext.newPage();
  await maxPage.addInitScript(()=>{
   localStorage.setItem('studyverse_import_prompt_seen_v1','1');
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:6000,nickname:'MaxTester',
    inventory:['dsai_bot','dsai_panda','sharp_sheep','kenny_skin_pink','chem_link'],
    equipped:{theme:'base',atm:'none',frame:'none',avatar:'🦖',font:'standard',banner:'default',title:'',fx:'none'},
    claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],
    dinoSeasons:{'kenny-2026':{feeds:32,overfeeds:0,overTokenWins:2000,skin:'blue',settled:false,settlement:0}}}));
  });
  await maxPage.goto(base,{waitUntil:'load'});
  assert((await maxPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')))).inventory.includes('kenny_avatar'),
   'Existing level 5 players receive the blue avatar retroactively');
  assert((await maxPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')))).inventory.includes('kenny_skin_blue'),
   'Existing owners of a colored Kenny skin receive the blue skin retroactively');
  await maxPage.locator('.navigation button[aria-label="Begleiter"]').click();
  await maxPage.locator('.companion-season-shortcut').click();
  await maxPage.locator('.kenny-hint').waitFor();
  assert(/1[, .]050 TT/.test(await maxPage.locator('.kenny-hint').innerText()),
   'Seven saved feeds beyond level 5 must show 1,050 TT gross cashback, including old saves');
  await maxPage.locator('.top-profile-link').click();
  await maxPage.locator('.profile-style-link').click();
  await maxPage.locator('.locker-grid').waitFor();
  await maxPage.locator('.locker-grid [data-slot="avatar"]').click();
  const avatarArt=maxPage.locator('.locker-choice[data-category="avatar"] .item-art');
  async function assertAvatarThumbnails(minCount) {
    await avatarArt.nth(minCount-1).waitFor({state:'visible'});
    await maxPage.waitForFunction(min=>{const arts=[...document.querySelectorAll('.locker-choice[data-category="avatar"] .item-art')];const h=arts.map(el=>el.getBoundingClientRect().height);return h.length>=min&&h[0]>0&&h.every(v=>Math.abs(v-h[0])<=1);},minCount);
    const heights=await avatarArt.evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().height));
    assert(heights.length>=minCount&&heights[0]>0&&heights.every(height=>Math.abs(height-heights[0])<=1),'Equal avatar thumbnail sizes: '+JSON.stringify(heights));
  }
  await assertAvatarThumbnails(3);
  await maxPage.locator('.locker-filter-next').click();
  await maxPage.locator('.locker-choice[data-item="kenny_avatar"]').waitFor({state:'visible'});
  await maxPage.locator('.locker-choice[data-item="kenny_avatar_pink"]').waitFor({state:'visible'});
  await assertAvatarThumbnails(2);
  await maxPage.locator('.locker-filter-prev').click();
  await maxPage.locator('.locker-choice[data-item="dsai_panda"]').waitFor({state:'visible'});
  const lockerPanda=maxPage.locator('.locker-choice').filter({hasText:'Panda'});
  const lockerBefore=await maxPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  await lockerPanda.click();
  await lockerPanda.locator('.equipped-status').waitFor({state:'visible'});
  assert.equal(await maxPage.locator('.locker-preview .locker-action.primary').count(),0);
  const lockerAfter=await maxPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert.deepEqual(lockerAfter.inventory,lockerBefore.inventory);assert.equal(lockerAfter.tokens,lockerBefore.tokens);
  assert.notEqual(lockerAfter.equipped.avatar,lockerBefore.equipped.avatar);
  await lockerPanda.click();
  await lockerPanda.locator('.equipped-status').waitFor({state:'hidden'});
  await maxPage.locator('.locker-back').click();
  await maxPage.locator('.locker-grid [data-slot="banner"]').click();
  const lockerThumb=maxPage.locator('.locker-choice[data-category="banner"] app-cosmetic-banner img').first();
  assert(await lockerThumb.evaluate(async el=>{await el.decode();return el.naturalWidth>el.naturalHeight;}),'Real banner asset');
  await maxPage.locator('.locker-choice').filter({hasText:'Molekül-Matrix'}).click();
  await maxPage.locator('.locker-choice.selected').filter({hasText:'Molekül-Matrix'}).waitFor();
  await maxPage.locator('.locker-source').filter({hasText:'Durch Kenny freigeschaltet'}).waitFor();
  assert((await maxPage.locator('.locker-source').innerText()).includes('Durch Kenny freigeschaltet'));
  await maxPage.locator('.locker-back').click();
  await maxPage.locator('.locker-grid .locker-slot').first().waitFor({state:'visible'});
  for(const width of [320,390]) {
    await maxPage.setViewportSize({width,height:475});
    await maxPage.waitForFunction(()=>document.querySelectorAll('.locker-grid .locker-slot').length===8);
    assert.equal(await maxPage.locator('.locker-grid .locker-slot').count(),8);
    await maxPage.locator('.locker-preview').scrollIntoViewIfNeeded();
    assert(await maxPage.locator('.locker-preview').isVisible());
  }
  await maxPage.setViewportSize({width:390,height:800});
  await maxPage.setViewportSize({width:1200,height:850});
  const sidebarAlignment=await maxPage.locator('.navigation button').evaluateAll(buttons=>
   buttons.map(button=>({name:button.getAttribute('aria-label'),left:button.getBoundingClientRect().left})))
  assert(sidebarAlignment.length===5&&sidebarAlignment.some(button=>button.name==='Begleiter')&&!sidebarAlignment.some(button=>button.name==='Aktuelle Season')&&
   sidebarAlignment.every(button=>Math.abs(button.left-sidebarAlignment[0].left)<=1),
   'Five permanent sidebar destinations align; Season remains separate: '+JSON.stringify(sidebarAlignment));
  await maxPage.locator('.navigation button[aria-label="Begleiter"]').click();
  await maxPage.locator('.companion-stage').waitFor({state:'visible'});
  await maxPage.locator('.navigation button[aria-label="Dashboard"]').click();
  await maxPage.locator('.dashboard-grid').waitFor({state:'visible'});
  const themeLooks=await maxPage.evaluate(()=>{
   const root=document.querySelector('.universe');root.dataset.banner='default';
   return ["hologram","frost","blueprint","net_theme","maths_chalk","cosmic","sakura","pizza","matrix","dsai_neural","paper","sharp_cutline","lava","dsai_terminal","neon","sharp_theme"].map(theme=>{
    root.dataset.theme=theme;
    const css=getComputedStyle(root);
    return {theme,bg:css.getPropertyValue('--bg').trim(),accent:css.getPropertyValue('--accent').trim(),
     hero:getComputedStyle(root.querySelector('.hero')).backgroundImage};
   });
  });
  assert(new Set(themeLooks.map(look=>look.bg)).size===16&&
   new Set(themeLooks.map(look=>look.accent)).size===16&&
   new Set(themeLooks.map(look=>look.hero)).size===16,
   'Neural Core, Violet Overclock and Razor Syntax need distinct backgrounds, accents and hero art: '+JSON.stringify(themeLooks));
  await maxContext.close();
  console.log('PASS: retroactive level-5 cashback and matched avatar picker size.');
  // Owning every cosmetic must never prevent another 300 TT feeding. With an
  // exhausted pool, the draw pays tokens and one more 150 TT season cashback.
  const emptyContext=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
  const emptyPage=await emptyContext.newPage();
  await emptyPage.addInitScript(ids=>{
   localStorage.setItem('studyverse_import_prompt_seen_v1','1');
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:6220,nickname:'FullPoolTester',
    inventory:ids,equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
    claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],
    dinoSeasons:{'kenny-2026':{feeds:46,overfeeds:21,overTokenWins:0,skin:'blue',settled:false,settlement:0}}}));
   const original=crypto.getRandomValues.bind(crypto);
   crypto.getRandomValues=array=>{
    if(array instanceof Uint32Array){array[0]=0;return array;}
    return original(array);
   };
  },[...allIds,'kenny_avatar']);
  await emptyPage.goto(base,{waitUntil:'load'});
  await emptyPage.locator('.navigation button[aria-label="Begleiter"]').click();
  await emptyPage.locator('.companion-season-shortcut').click();
  assert(await emptyPage.locator('.kenny-feed-btn').isEnabled(),
   'Kenny must remain feedable after every item has been collected');
  assert((await emptyPage.locator('.kenny-hint').allInnerTexts()).some(text=>/3[, .]150 TT/.test(text)),
   'Twenty-one extra feeds must preserve 3,150 TT cashback');
  await emptyPage.locator('.kenny-feed-btn').click();
  await emptyPage.locator('.kenny-stage.kenny-feeding').waitFor({state:'visible'});
  await emptyPage.locator('.kenny-stage.kenny-feeding').waitFor({state:'hidden'});
  await emptyPage.locator('.kenny-cashback-status b').filter({hasText:/3[, .]300 TT/}).waitFor({state:'visible'});
  const fullPoolSave=await emptyPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert.equal(fullPoolSave.tokens,6020,'Feeding must cost 300 TT and award a 100 TT token drop');
  assert.equal(fullPoolSave.dinoSeasons['kenny-2026'].feeds,47);
  assert.equal(fullPoolSave.dinoSeasons['kenny-2026'].overfeeds,22);
  assert(!fullPoolSave.notifications.some(e=>e.id==='feed:kenny-2026:47:tt'));
  const tokenToast=emptyPage.locator('.notice').filter({hasText:'Kenny hat TT gefunden'});
  await tokenToast.waitFor({state:'visible'});
  assert((await tokenToast.innerText()).includes('+100 TT'));
  assert.equal(await tokenToast.locator('app-cosmetic-icon').count(),1);
  await tokenToast.waitFor({state:'hidden',timeout:6500});
  assert((await emptyPage.locator('.kenny-hint').allInnerTexts()).some(text=>/3[, .]300 TT/.test(text)),
   'Each extra 300 TT feeding must add 150 TT to the season cashback');
  await emptyContext.close();
  console.log('PASS: exhausted item pool permits 300 TT feeds, token prizes, and 150 TT cashback.');

  // Phase 3: separate start equipment, skill tree, achievements and locked routes.
  for(const [stamp,feeds,available] of [['2026-12-08T12:00:00+01:00',0,true],['2027-02-15T12:00:00+01:00',25,true],['2027-02-15T12:00:00+01:00',24,false]]){
    const c=await browser.newContext({viewport:{width:390,height:844}});
    const p=await c.newPage();
    await p.addInitScript(({stamp,feeds})=>{
      Date.now=()=>Date.parse(stamp);
      if(!sessionStorage.getItem('phase3-seeded')){
        sessionStorage.setItem('phase3-seeded','1');
        localStorage.setItem('studyverse_import_prompt_seen_v1','1');
        const pickups={};
        for(let i=0;i<50;i++)pickups['horn_'+i]='triceratops-horns';
        for(let i=0;i<49;i++)pickups['plate_'+i]='stegosaurus-plates';
        localStorage.setItem('studyverse_profile_v1',JSON.stringify({nickname:'HubTester',xp:0,tokens:299,inventory:[],equipped:{},activity:[],claimedLevels:{},shopDropMigrationV1:true,dinoSeasons:{'kenny-2026':{feeds,skin:'blue',settled:true,settlement:0}},companions:{version:1,pickups,equippedSlots:{offense:null,defense:null}}}));
      }
    },{stamp,feeds});
    await p.goto(base+'#/companions/kenny/equipment');
    if(!available){
      await p.waitForURL('**/#/companions');
      await p.locator('.companion-empty').waitFor();
      assert.equal(await p.locator('.companion-choice').count(),0);
      assert.equal(await p.locator('.companion-season-shortcut').count(),0);
    }else{
      await p.locator('.start-loadout').waitFor();
      assert.equal(await p.locator('.loadout-slot').count(),2);
      const horns=p.locator('.loadout-slot [data-item="triceratops-horns"] button');
      const plates=p.locator('.loadout-slot [data-item="stegosaurus-plates"] button');
      assert(await horns.isEnabled());assert(await plates.isDisabled());
      await horns.click();
      await p.waitForFunction(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).companions.equippedSlots.offense==='triceratops-horns');
      await p.locator('.loadout-slot[data-slot="offense"] .loadout-current button').click();
      await p.waitForFunction(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).companions.equippedSlots.offense===null);
      await p.locator('.companion-section-heading button').click();
      await p.waitForURL('**/#/companions/kenny');
      await p.locator('.companion-stage').waitFor();
      assert.equal(await p.locator('.companion-season-shortcut').count(),stamp.startsWith('2026')?1:0);
      await p.locator('.companion-actions button').filter({hasText:'Skillbaum'}).click();
      await p.waitForURL('**/#/companions/kenny/skills');await p.locator('.skill-tree-viewport').waitFor();
      assert.equal(await p.locator('.start-loadout').count(),0);
      await p.goBack();await p.locator('.companion-stage').waitFor();
      await p.locator('.companion-actions button').filter({hasText:'Erfolge'}).click();
      await p.waitForURL('**/#/companions/kenny/achievements');await p.locator('.achievement-cards').waitFor();
      assert.equal(await p.locator('.achievement-cards article').count(),8);
      assert.equal(await p.locator('.skill-tree-viewport').count(),0);
      const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
      assert.equal(saved.tokens,299,'Character management must not charge TT');
      assert.equal(Object.keys(saved.companions.pickups).length,99);
      await p.goBack();await p.locator('.companion-stage').waitFor();
      await p.locator('.companion-actions button').filter({hasText:'anpassen'}).click();
      await p.locator('.dino-designer-card').waitFor();
      assert.equal(await p.locator('.dino-designer-skin-grid button').count(),1);
      await p.locator('.designer-back').click();await p.waitForURL('**/#/companions/kenny');
    }
    await c.close();
  }
  console.log('PASS: companion equipment locks and clearing, independent routes, permanent and retired companion access.');
  // Phase 2: planned/active/ended registry states in real browsers, no Firebase.
  for(const [stamp,active,feeds] of [['2026-11-13T23:59:59+01:00',false,0],['2026-11-14T00:00:00+01:00',true,25],['2027-01-14T00:00:00+01:00',false,27]]){
    const c=await browser.newContext({viewport:{width:390,height:844}});
    const p=await c.newPage();
    await p.addInitScript(({stamp,feeds})=>{
      Date.now=()=>Date.parse(stamp);
      if(!sessionStorage.getItem('phase2-seeded')){
        sessionStorage.setItem('phase2-seeded','1');
        localStorage.setItem('studyverse_import_prompt_seen_v1','1');
        localStorage.setItem('studyverse_profile_v1',JSON.stringify({nickname:'SeasonTester',xp:0,tokens:299,inventory:[],equipped:{},activity:[],claimedLevels:{},shopDropMigrationV1:true,dinoSeasons:{'kenny-2026':{feeds,skin:'blue',settled:false}}}));
      }
    },{stamp,feeds});
    await p.goto(base+'#/season/kenny-2026');
    await p.locator('app-season-page').waitFor({state:'attached'});
    if(active){
      await p.locator('.kenny-feed-btn').waitFor();
      assert(await p.locator('.kenny-feed-btn').isDisabled(),'299 TT cannot feed');
      assert(await p.locator('.top-season-link').isVisible(),'Season remains visible at level 5');
      assert((await p.locator('.kenny-page-heading').innerText()).includes('Season 01'));
      await p.locator('.kenny-style-btn').click();await p.locator('.dino-designer-card').waitFor();
      await p.goBack();await p.locator('.kenny-feed-btn').waitFor();
      assert(p.url().endsWith('#/season/kenny-2026'));
    }else{
      await p.locator('.season-empty').waitFor();
      assert.equal(await p.locator('.kenny-feed-btn').count(),0);
      assert.equal(await p.locator('.season-link').count(),0);
      if(feeds===27){
        await p.waitForFunction(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).dinoSeasons['kenny-2026'].settled===true);
        const first=await p.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
        assert.equal(first.dinoSeasons['kenny-2026'].settlement,300);
        assert(first.inventory.includes('kenny_fossil_frame'));
        await p.reload();await p.locator('.season-empty').waitFor();
        const second=await p.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
        assert.equal(second.tokens,first.tokens,'Settlement is not repeated on reload');
      }
    }
    await c.close();
  }
  console.log('PASS: planned/active/ended season links, max-level shortcut, balance gate, designer history and settlement reload.');
  // A retained Kenny can still play his Verse after the season, while a
  // non-level-five dinosaur is locked even when entering the URL directly.
  const verseContext=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
  const versePage=await verseContext.newPage();
  await versePage.addInitScript(()=>{
   if(window!==window.top)return;
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({
    xp:0,tokens:0,nickname:'VerseTester',
    inventory:['kenny_skin_red','kenny_skin_pink'],equipped:{dinoSkin:'red'},activity:[],
    dinoSeasons:{'kenny-2026':{feeds:25,skin:'red',settled:true,settlement:0}}
   }));
   Date.now=()=>Date.parse('2027-02-15T12:00:00+01:00');
  });
  await versePage.goto(base+'kennyverse/index.html',{waitUntil:'load'});
  await versePage.locator('.hero h1').waitFor({state:'visible'});
  assert.equal(await versePage.locator('.kenny-mobile-nav [data-kenny-nav]').count(),3);
  assert.equal(await versePage.locator('.side [data-kenny-nav]').count(),3);
  assert.equal(await versePage.locator('#homeTab').count(),1,
   'A permanent Startseite tab must exist in the Kennyverse desktop sidebar');
  assert(await versePage.locator('.kenny-mobile-nav [data-kenny-nav="overview"]').isVisible(),
   'The mobile bottom bar must have an always-accessible Home button');
  assert(await versePage.locator('.top .return').innerText()!=='BEGLEITER',
   'Return link must be labelled Zurück zu Begleiter');
  async function assertVerseFits(viewport,screenLabel){
   const fit=await versePage.evaluate(()=>{
    const root=document.querySelector('#root').getBoundingClientRect();
    const screen=document.querySelector('.kenny-screen');
    const children=screen?[...screen.children].map(el=>({name:el.className,bottom:el.getBoundingClientRect().bottom,top:el.getBoundingClientRect().top})):[];
    const question=document.querySelector('.kenny-question-card');
    const choices=[...document.querySelectorAll('.kenny-question-card .choice')].map(el=>el.getBoundingClientRect());
    const next=document.querySelector('.kenny-next-row')?.getBoundingClientRect();
    return {viewport:innerHeight,bodyScroll:document.documentElement.scrollHeight,
      rootBottom:root.bottom,rootTop:root.top,content:children,
      choiceBottom:choices.length?Math.max(...choices.map(c=>c.bottom)):0,
      nextBottom:next?.bottom||0,cardBottom:question?.getBoundingClientRect().bottom||0,
      screen:document.querySelector('#root').dataset.screen};
   });
   assert(fit.bodyScroll<=fit.viewport+3&&
      fit.content.every(x=>x.bottom<=fit.rootBottom+3&&x.top>=fit.rootTop-3)&&
      fit.choiceBottom<=fit.cardBottom+3&&fit.nextBottom<=fit.cardBottom+3,
      'Kennyverse '+screenLabel+' must fit '+viewport+'px without scrolling or clipped buttons: '+JSON.stringify(fit));
  }
  await assertVerseFits(390,'Home');
  assert((await versePage.title()).includes('Kennyverse'));
  assert(await versePage.locator('.hero-icon img').isVisible(),
   'Kenny must be visibly present inside his Daily world');
  const equippedAppearance=await versePage.evaluate(()=>{
   const image=document.querySelector('.hero-icon .kenny-visual img');
   const sidebar=document.querySelector('.kenny-side-art .kenny-visual img');
   const root=getComputedStyle(document.documentElement);
   return {skin:document.documentElement.dataset.kennySkin,
    heroSrc:image.getAttribute('src'),heroLoaded:image.naturalWidth>0,
    sidebarSrc:sidebar.getAttribute('src'),sidebarLoaded:sidebar.naturalWidth>0,
    accent:root.getPropertyValue('--kenny-primary').trim(),
    sun:!!document.querySelector('.hero .kenny-banner-sun'),
    volcano:!!document.querySelector('.hero .kenny-banner-volcano i'),
    fern:document.querySelectorAll('.hero .kenny-banner-fern').length===2,
    ground:!!document.querySelector('.hero .kenny-banner-ground')};
  });
  assert(equippedAppearance.skin==='red'&&
    equippedAppearance.heroSrc?.endsWith('kenny-red-portrait.png')&&equippedAppearance.heroLoaded&&
    equippedAppearance.sidebarSrc?.endsWith('kenny-red-portrait.png')&&equippedAppearance.sidebarLoaded&&
    equippedAppearance.accent==='#ffa397'&&
    equippedAppearance.sun&&equippedAppearance.volcano&&equippedAppearance.fern&&equippedAppearance.ground,
    'Kennyverse must render equipped red Kenny, a matching red UI and the prehistoric banner: '+
     JSON.stringify(equippedAppearance));
  await versePage.locator('.hero button[data-action="quiz"]').click();
  await versePage.locator('.question').waitFor({state:'visible'});
  const firstQuestion=await versePage.locator('.question').innerText();
  await assertVerseFits(390,'Quiz question');
  await versePage.locator('.choice').first().click();
  await versePage.locator('.kenny-next-row button').waitFor({state:'visible'});
  await assertVerseFits(390,'Quiz feedback');
  await versePage.locator('#kennyDesignerOpen').click();
  const designerFrame=versePage.frameLocator('#kennyDesignerHost iframe');
  await designerFrame.locator('.dino-designer-skin-grid button').filter({hasText:'Kenny Pink'}).waitFor();
  await designerFrame.locator('.dino-designer-skin-grid button').filter({hasText:'Kenny Pink'}).click();
  assert.equal(await versePage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).dinoSeasons['kenny-2026'].skin),'red');
  await designerFrame.locator('.designer-back').click();
  await versePage.locator('#kennyDesignerHost').waitFor({state:'hidden'});
  await versePage.locator('.kenny-next-row button').waitFor();
  assert.equal(await versePage.locator('.question').innerText(),firstQuestion,'Leaving preview must retain the quiz');
  await versePage.locator('#kennyDesignerOpen').click();
  await designerFrame.locator('.dino-designer-skin-grid button').filter({hasText:'Kenny Pink'}).click();
  await designerFrame.locator('.designer-equip').click();
  await designerFrame.locator('.designer-equip').filter({hasText:'Ausgerüstet'}).waitFor();
  await designerFrame.locator('.designer-back').click();
  await versePage.locator('#kennyDesignerHost').waitFor({state:'hidden'});
  await versePage.waitForFunction(()=>document.documentElement.dataset.kennySkin==='pink');
  await versePage.locator('.kenny-next-row button').waitFor();
  assert.equal(await versePage.locator('.question').innerText(),firstQuestion,'Skin equip must retain the quiz');
  assert.equal(await versePage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).dinoSeasons['kenny-2026'].skin),'pink');
  assert.equal(await versePage.locator('html').getAttribute('data-kenny-skin'),'pink');
  await versePage.locator('.kenny-mobile-nav [data-kenny-nav="overview"]').click();
  await versePage.locator('.hero h1').waitFor({state:'visible'});
  await assertVerseFits(390,'Home from Quiz');
  await versePage.locator('.kenny-mobile-nav [data-kenny-nav="missions"]').click();
  await versePage.locator('#quizTab').click();
  await versePage.locator('.kenny-next-row button').waitFor({state:'visible'});
  assert.equal(await versePage.locator('.question').innerText(),firstQuestion,
   'Returning to Home must not reset an unfinished quiz or erase the answer');
  await versePage.locator('.kenny-mobile-nav [data-kenny-nav="missions"]').click();
  await versePage.locator('#bossTab').click();
  await versePage.locator('.kenny-question-card').waitFor({state:'visible'});
  await assertVerseFits(390,'Boss question');
  await versePage.locator('#topHome').click();
  await versePage.locator('.hero h1').waitFor({state:'visible'});
  await versePage.locator('.kenny-mobile-nav [data-kenny-nav="missions"]').click();
  await versePage.locator('#quizTab').click();
  await versePage.locator('.kenny-next-row button').waitFor({state:'visible'});
  assert.equal(await versePage.locator('.question').innerText(),firstQuestion,
   'Switching to Boss and back must preserve the quiz question');
  assert.equal(await versePage.locator('.choice').count(),4,
   'Kennyverse must keep four original answer options');
  assert(await versePage.locator('.kenny-play-title .kenny-visual img').isVisible(),
   'Research questions must also show the equipped Kenny companion');
  await versePage.evaluate(()=>{
    const profile=JSON.parse(localStorage.getItem('studyverse_profile_v1'));
    profile.dinoSeasons['kenny-2026'].skin='pink';
    profile.equipped.dinoSkin='pink';
    localStorage.setItem('studyverse_profile_v1',JSON.stringify(profile));
    window.dispatchEvent(new StorageEvent('storage',{key:'studyverse_profile_v1'}));
  });
  // A different PNG takes a network/decode turn after changing src; ensure
  // the new real artwork is loaded before checking its dimensions.
  await versePage.waitForFunction(()=>{
    const image=document.querySelector('.kenny-play-title .kenny-visual img');
    return image?.getAttribute('src')?.endsWith('kenny-pink-portrait.png') &&
      image.complete && image.naturalWidth>0;
  },null,{timeout:10000});
  const updatedAppearance=await versePage.evaluate(()=>({
    skin:document.documentElement.dataset.kennySkin,
    questionSrc:document.querySelector('.kenny-play-title .kenny-visual img').getAttribute('src'),questionLoaded:document.querySelector('.kenny-play-title .kenny-visual img').naturalWidth>0,
    accent:getComputedStyle(document.documentElement).getPropertyValue('--kenny-primary').trim()
  }));
  assert(updatedAppearance.skin==='pink'&&updatedAppearance.questionSrc?.endsWith('kenny-pink-portrait.png')&&updatedAppearance.questionLoaded&&
    updatedAppearance.accent==='#ffa7ed',
    'Kennyverse must recolor the quiz companion and entire UI when equipped skin changes: '+
     JSON.stringify(updatedAppearance));
  for(const width of [320,390,1365]){
   await versePage.setViewportSize({width,height:800});
   await assertVerseFits(width,'Quiz feedback');
   if(width<=610)await versePage.locator('.kenny-mobile-nav [data-kenny-nav="overview"]').click();
   else await versePage.locator('#topHome').click();
   await versePage.locator('.hero h1').waitFor({state:'visible'});
   await assertVerseFits(width,'Home');
   if (width <= 610) {
    const ground = await versePage.locator('.kenny-home-screen .hero').evaluate((hero) => {
      const terrain = hero.querySelector('.kenny-banner-ground').getBoundingClientRect();
      const portrait = hero.querySelector('.hero-icon img').getBoundingClientRect();
      return { groundTop: terrain.top, feet: portrait.bottom - portrait.height * 0.05 };
    });
    assert(ground.feet > ground.groundTop, 'Kenny must stand on the ground in the mobile hero');
   }
   if(width===1365){
    const stage=await versePage.evaluate(()=>{
     const rect=sel=>document.querySelector(sel).getBoundingClientRect();
     const image=rect('.hero-icon .kenny-visual img');
     const frame=rect('.side .kenny-side-art');
     const portrait=rect('.side .kenny-side-art .kenny-visual img');
     const label=rect('.side .kenny-side-art strong');
     return {imageWidth:image.width,imageHeight:image.height,
      frameTop:frame.top,frameBottom:frame.bottom,frameLeft:frame.left,frameRight:frame.right,
      imgTop:portrait.top,imgBottom:portrait.bottom,imgLeft:portrait.left,imgRight:portrait.right,
      labelBottom:label.bottom,labelTop:label.top,portraitBottom:portrait.bottom};
    });
    assert(stage.imageWidth>=190&&stage.imageHeight>=210,
     'Kenny should be a large hero character in the Urzeit landscape: '+JSON.stringify(stage));
    assert(stage.imgTop>=stage.frameTop-2&&stage.imgBottom<=stage.frameBottom+2&&
      stage.imgLeft>=stage.frameLeft-2&&stage.imgRight<=stage.frameRight+2&&
      stage.portraitBottom<=stage.labelTop+2&&stage.labelBottom<=stage.frameBottom+2,
      'Sidebar Kenny must remain fully inside his portrait panel: '+JSON.stringify(stage));
   }
   await versePage.locator((width<=610?'.kenny-mobile-nav':'.side')+' [data-kenny-nav="missions"]').click();
    await versePage.locator('#quizTab').click();
  }
  await versePage.setViewportSize({width:390,height:800});
  for(let i=0;i<20;i++){
   if(await versePage.locator('.kenny-question-card').count()===0)break;
   if(await versePage.locator('.kenny-next-row').count()===0)
    await versePage.locator('.choice').first().click();
   await versePage.locator('.kenny-next-row button').click();
  }
  await versePage.locator('.kenny-result-screen').waitFor({state:'visible'});
  await assertVerseFits(390,'Quiz result');
  await versePage.locator('.kenny-mobile-nav [data-kenny-nav="missions"]').click();
  await versePage.locator('#bossTab').click();
  for(let i=0;i<20;i++){
   await versePage.locator('.choice').first().click();
   await versePage.locator('.kenny-next-row button').click();
  }
  await versePage.locator('.kenny-result-screen').waitFor({state:'visible'});
  await assertVerseFits(390,'Boss result');
  await check(versePage,'Kennyverse 390');
  await verseContext.close();
  const lockedContext=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
  const lockedPage=await lockedContext.newPage();
  await lockedPage.addInitScript(()=>{
   localStorage.setItem('studyverse_profile_v1',JSON.stringify({
    dinoSeasons:{'kenny-2026':{feeds:24}}
   }));
   Date.now=()=>Date.parse('2027-02-15T12:00:00+01:00');
  });
  await lockedPage.goto(base+'kennyverse/index.html',{waitUntil:'load'});
  await lockedPage.locator('.kenny-locked').waitFor({state:'visible'});
  assert(await lockedPage.locator('.kenny-mobile-nav [data-kenny-nav="missions"]').isDisabled(),
   'A retired non-level-five Kenny must not unlock Daily rewards via a direct URL');
  await lockedContext.close();
  console.log('PASS: Kennyverse remains playable after Level 5; expired non-retained companions are locked.');
  for(const [world,url,mainSelector,header] of [
   ['Chemverse','nawi/test-01/','#pages','.studyverse-profile-link'],
   ['Dsaiverse','dsai/test-01/','#main','.studyverse-profile-link'],
   ['Sharpverse','pos/pa-01/','#main','.profile-link']]){
   for(const width of [320,360,390,430,768]){
    const context=await browser.newContext({
     viewport:{width,height:800},deviceScaleFactor:1,isMobile:true,hasTouch:true
    });
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base+url,{waitUntil:'load'});
    await page.locator(mainSelector).waitFor({timeout:12000});
    await check(page,world+' Start '+width);
    await page.locator(header).waitFor();
    assert(await page.locator(header).isVisible(),'Mein Profil should be visible in '+world);
    if(width===390)await page.screenshot({
     path:path.join(screenshots,world.toLowerCase()+'-390.png'),fullPage:true
    });
    if(width<=430){
     if(world==='Chemverse'){
      assert.equal(await page.locator('#menuBtn').count(),0,'Chemverse no longer uses a burger button');
      const nav=page.locator('#nav');
      assert(await nav.isVisible(),'Chemverse mobile learning tabs must remain accessible');
      await nav.locator('[data-nav="academy"]').click();
      await check(page,'Chemverse Academy '+width);
     }else{
      const menu=page.locator(world==='Dsaiverse'?'#mobileMenu':'.mobile-menu');
      await menu.click();
      const drawer=page.locator(world==='Sharpverse'?'.sidebar':'#sidebar');
      await page.waitForTimeout(120);
      assert(await drawer.evaluate(e=>e.classList.contains('open')),
       'Mobile navigation drawer must open in '+world);
      await page.locator(world==='Dsaiverse'?'#nav button[data-nav="academy"]':'.nav-link[data-action="view:academy"]').click();
      await page.waitForTimeout(120);
      assert(!await drawer.evaluate(e=>e.classList.contains('open')),
       world+' drawer must close after navigating');
      await check(page,world+' Academy '+width);
     }
    }
    assert(!errors.length,world+' script errors at '+width+': '+errors.join('; '));
    await context.close();
   }
  }
  // A pre-upgrade save gets historical entries once, without another payout.
  const legacyContext=await browser.newContext({viewport:{width:1366,height:768}});
  const legacyPage=await legacyContext.newPage();
  await legacyPage.addInitScript(()=>{
    if(localStorage.getItem('studyverse_profile_v1'))return;
    localStorage.setItem('studyverse_import_prompt_seen_v1','1');
    localStorage.setItem('studyverse_profile_v1',JSON.stringify({
      xp:110,tokens:777,nickname:'LegacyHistory',inventory:['dsai_panda'],
      equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
      claimedLevels:{'2':true},activity:[],shopDropMigrationV1:true
    }));
  });
  await legacyPage.goto(base,{waitUntil:'load'});
  await legacyPage.waitForFunction(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).noticeBackfillV1===true);
  const oldHistory=await legacyPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert.equal(oldHistory.tokens,777);assert.equal(oldHistory.xp,110);assert.deepEqual(oldHistory.inventory,['dsai_panda']);
  assert(oldHistory.notifications.some(e=>e.id==='level:2'&&e.detail.startsWith('Nachgetragen')&&!e.read));
  assert(oldHistory.notifications.some(e=>e.id==='item:dsai_panda'&&!e.read));
  assert.equal(await legacyPage.locator('.notification-celebration').count(),0);
  await legacyPage.locator('.notification-bell').click();
  await legacyPage.getByRole('button',{name:'Alle als gelesen',exact:true}).click();
  await legacyPage.waitForFunction(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).notifications.every(e=>e.read));
  await legacyPage.reload({waitUntil:'load'});
  await legacyPage.locator('.dashboard-grid').waitFor();
  const migratedAgain=await legacyPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert.equal(migratedAgain.tokens,777);assert.equal(migratedAgain.notifications.filter(e=>!e.id.startsWith('patch:')).length,oldHistory.notifications.filter(e=>!e.id.startsWith('patch:')).length);
  assert(migratedAgain.notifications.every(e=>e.read));
  await legacyContext.close();
  // A full history has readable rows and only its list scrolls. Bell toggles without marking.
  const historyContext=await browser.newContext({viewport:{width:1366,height:768}});
  const historyPage=await historyContext.newPage();
  await historyPage.addInitScript(()=>{
    if(localStorage.getItem('studyverse_profile_v1'))return;
    localStorage.setItem('studyverse_import_prompt_seen_v1','1');
    localStorage.setItem('studyverse_profile_v1',JSON.stringify({
      xp:0,tokens:0,nickname:'HistoryLayout',inventory:[],claimedLevels:{},activity:[],shopDropMigrationV1:true,noticeBackfillV1:true,
      notifications:Array.from({length:35},(_,i)=>({id:'history:'+i,date:new Date(1800000000000-i*1000).toISOString(),title:'Achievement freigeschaltet',detail:'Ein längerer Achievement-Name für die Layoutprüfung',importance:'normal',target:'profile',icon:'🏆',read:i!==0}))
    }));
  });
  async function checkHistoryLayout(p){
    const bell=p.locator('.notification-bell');
    await bell.click();await p.locator('.notification-panel').waitFor();
    await p.locator('.notification-entry').first().waitFor();
    assert.equal(await bell.getAttribute('aria-expanded'),'true');
    const size=await p.locator('.notification-list').evaluate(list=>({
      height:list.clientHeight,scroll:list.scrollHeight,rows:[...list.querySelectorAll('.notification-entry')].map(row=>({height:row.getBoundingClientRect().height,scroll:row.scrollHeight,client:row.clientHeight})),
      bottom:list.closest('.notification-panel').getBoundingClientRect().bottom
    }));
    assert(size.scroll>size.height&&size.rows.length===20&&size.rows.every(row=>row.height>=65&&row.scroll<=row.client+2),'Notification cards must retain natural height: '+JSON.stringify(size));
    assert(size.bottom<=await p.evaluate(()=>innerHeight)+2,'Notification panel stays inside viewport');
    await p.getByRole('button',{name:'Ältere laden',exact:true}).click();
    await p.waitForFunction(()=>document.querySelectorAll('.notification-entry').length===35);
    // Inside actions keep the panel open. A genuine outside click closes it,
    // without stealing focus or cancelling the clicked control.
    await p.locator('.notification-tabs button').nth(1).click();
    await p.locator('.patch-list').waitFor();
    assert.equal(await bell.getAttribute('aria-expanded'),'true');
    await p.locator('.notification-tabs button').first().click();
    await p.locator('.notification-panel').waitFor();
    const outside=await p.evaluate(()=>{
      const panel=document.querySelector('.notification-panel').getBoundingClientRect();
      const bell=document.querySelector('.notification-bell').getBoundingClientRect();
      const inside=(r,x,y)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
      for(let y=8;y<innerHeight-8;y+=24)for(let x=8;x<innerWidth-8;x+=24){
       const el=document.elementFromPoint(x,y);
       if(el&&!inside(panel,x,y)&&!inside(bell,x,y)&&!el.closest('button,a,input,select,textarea,[role="button"],.notification-anchor'))return {x,y};
      }
      throw Error('No outside click target');
    });
    await p.mouse.click(outside.x,outside.y);
    await p.locator('.notification-panel').waitFor({state:'hidden'});
    assert.equal(await bell.getAttribute('aria-expanded'),'false');
    await bell.click();await p.locator('.notification-panel').waitFor();
    await bell.click();await p.locator('.notification-panel').waitFor({state:'hidden'});
    assert(await bell.getAttribute('aria-label').then(label=>/\d+ ungelesen/.test(label)));
  }
  await historyPage.goto(base,{waitUntil:'load'});
  await checkHistoryLayout(historyPage);
  await historyPage.setViewportSize({width:390,height:800});
  await checkHistoryLayout(historyPage);
  // Webverse no longer owns an inbox. A round trip must preserve the central history.
  const beforeHistory=await historyPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).notifications);
  await historyPage.goto(base+'wmc/pa-01/',{waitUntil:'load'});
  await historyPage.locator('#main .hero').waitFor();
  assert.equal(await historyPage.locator('.notification-bell,.notification-panel,.verse-equipped-title').count(),0,'Webverse has no duplicate account controls');
  assert(await historyPage.evaluate(()=>typeof window.STUDYVERSE_NOTIFICATIONS?.merge==='function'),'Standalone history model still available');
  await historyPage.goto(base,{waitUntil:'load'});
  await checkHistoryLayout(historyPage);
  const afterHistory=await historyPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).notifications);
  for(const event of beforeHistory){const actual=afterHistory.find(e=>e.id===event.id);assert(actual&&actual.read===event.read,'Round trip preserves receipt '+event.id);}
  await historyContext.close();
  // Fixed branding must not use a player's equipped Kenny avatar.
  const brandingContext=await browser.newContext({viewport:{width:1366,height:768}});
  await brandingContext.addInitScript(()=>localStorage.setItem('studyverse_profile_v1',JSON.stringify({equipped:{avatar:'kenny_avatar_zebra'}})));
  const brandingPage=await brandingContext.newPage();
  for(const [url,file] of [['nawi/test-01/','chem_flask_avatar.png'],['nawi/test-02/','chem_flask_avatar.png'],['dsai/test-01/','dsai_bot_avatar.png'],['pos/pa-01/','sharp_sheep_avatar.png'],['maths/sa-01/','maths_pi_fox.svg'],['wmc/pa-01/','web_debug_bug.svg']]){
    await brandingPage.goto(base+url,{waitUntil:'load'});
    const logo=brandingPage.locator('.brand .studyverse-verse-brand');
    await logo.waitFor({state:'visible'});
    assert(await logo.evaluate(async (img,file)=>{await img.decode();return img.naturalWidth>0&&img.src.endsWith('/'+file)},file),'Dedicated world logo '+url);
    assert.equal(await brandingPage.locator('.brand .studyverse-verse-avatar').count(),0);
  }
  await brandingContext.close();
  // Real Dsaiverse return regression: six lessons must reveal ALL four
  // rewards in one 1-of-4 sequence, not across separate page visits.
  const rewardContext=await browser.newContext({viewport:{width:430,height:800},deviceScaleFactor:1});
  const rewardPage=await rewardContext.newPage();
  await rewardPage.addInitScript(()=>{
    localStorage.setItem('studyverse_import_prompt_seen_v1','1');
    localStorage.setItem('studyverse_profile_v1',JSON.stringify({
      xp:0,tokens:1000,nickname:'RewardTester',inventory:[],noticeBackfillV1:true,
      equipped:{theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},
      claimedLevels:{},activity:[],shopDropMigrationV1:true,
      rewardSeen:{},rewardQueue:[],rewardBatchTotal:0,rewardBatchPosition:0
    }));
    localStorage.setItem('dsai_studyverse_v1',JSON.stringify({
      xp:180,coins:1000,courseDone:{a:true,b:true,c:true,d:true,e:true,f:true},
      purchased:{},solved:{},earned:{}
    }));
    localStorage.setItem('studyverse_trainer_launch_v2',JSON.stringify({
      id:'dsai-test-01',saveKey:'dsai_studyverse_v1',xp:0
    }));
  });
  await rewardPage.goto(base,{waitUntil:'load'});
  const rewardModal=rewardPage.locator('.notification-celebration');
  await rewardModal.waitFor({timeout:10000});
  const before=await rewardPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert(before.notifications.some(e=>e.importance==='special'));
  const unlocked=before.notifications.filter(e=>e.target==='shop');
  assert(unlocked.length>=4,'All academy milestones recorded');
  assert.equal(new Set(unlocked.map(e=>e.group)).size,1,'One training operation');
  await rewardModal.locator('.notification-finish').click();
  await rewardPage.locator('.notification-bell').click();
  await rewardPage.locator('.notification-panel').waitFor();
  assert(await rewardPage.locator('.notification-entry.unread').count()>0,'Dismissed popup remains unread');
  const first=rewardPage.locator('.notification-entry.unread').first();
  const firstId=await first.getAttribute('data-event');
  await first.getByRole('button',{name:'Als gelesen markieren',exact:true}).click();
  await rewardPage.waitForFunction(id=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).notifications.find(e=>e.id===id).read,firstId);
  await rewardPage.getByRole('button',{name:'Alle als gelesen',exact:true}).click();
  await rewardPage.waitForFunction(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).notifications.every(e=>e.read));
  const after=await rewardPage.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')));
  assert.equal(after.tokens,before.tokens);assert.deepEqual(after.inventory,before.inventory);
  await rewardPage.screenshot({path:path.join(screenshots,'notification-inbox-430.png')});
  await rewardPage.locator('.notification-close').click();
  await rewardPage.locator('.notification-bell span').waitFor({state:'detached'});
  assert.equal(await rewardPage.locator('.notification-bell span').count(),0);
  // A new document must not rerun the test's initial seed.
  const second=await rewardContext.newPage();
  await second.goto(base,{waitUntil:'load'});
  await second.locator('.notification-bell').click();
  await second.locator('.notification-panel').waitFor();
  assert.equal(await second.locator('.notification-entry.unread').count(),0);
  assert(await second.locator('.notification-entry').count()>0);
  await second.locator('.notification-close').click();
  // Old shop entries must still lead to the shop, even when the item no longer exists.
  await second.evaluate(()=>{const p=JSON.parse(localStorage.getItem('studyverse_profile_v1'));p.notifications.unshift({id:'unlock:retired-test-item',date:new Date().toISOString(),title:'Altes Angebot',detail:'Nicht mehr verfügbar',importance:'normal',target:'shop',item:'retired-test-item',read:false});localStorage.setItem('studyverse_profile_v1',JSON.stringify(p));});
  await second.reload({waitUntil:'load'});
  await second.locator('.notification-bell').click();
  await second.locator('.notification-entry[data-event="unlock:retired-test-item"] .notification-action').click();
  await second.locator('.store-grid').waitFor();
  await second.getByRole('tab',{name:'Entdecken',exact:true,selected:true}).waitFor();
  assert.equal(await second.getByRole('tab',{name:'Entdecken',exact:true}).getAttribute('aria-selected'),'true');
  // The central inbox persists across standalone learning sessions without being mounted there.
  const beforeWorlds=await second.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).notifications);
  const trainers=require('../src/app/trainer-registry.ts').TRAINERS;
  for(const world of [...trainers.filter(t=>t.path).map(t=>t.path.replace(/index\.html$/,'')),'kennyverse/']){
    await second.goto(base+world,{waitUntil:'load'});
    await second.evaluate(()=>{window.dispatchEvent(new Event('pageshow'));window.dispatchEvent(new StorageEvent('storage',{key:'studyverse_profile_v1'}));});
    await second.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert.equal(await second.locator('.notification-bell,.notification-panel,.verse-equipped-title').count(),0,'No duplicate account controls in '+world);
    assert(await second.evaluate(()=>typeof window.STUDYVERSE_NOTIFICATIONS?.merge==='function'),'Event model remains available in '+world);
    await check(second,'Focused standalone header '+world);
  }
  await second.goto(base,{waitUntil:'load'});
  await second.locator('.notification-bell').click();
  await second.locator('.notification-panel').waitFor();
  const afterWorlds=await second.evaluate(()=>JSON.parse(localStorage.getItem('studyverse_profile_v1')).notifications);
  for(const event of beforeWorlds){const actual=afterWorlds.find(e=>e.id===event.id);assert(actual&&(!event.read||actual.read),'Central inbox preserves history and read state: '+event.id);}
  await second.locator('.notification-close').click();
  await rewardContext.close();
  console.log('PASS: training events grouped, unread history retained, read state persisted, no reward side effects.');
  // MathsVerse is now a playable SA1 trainer with a green learning world.
  const subjectPage=await browser.newPage();
  // Same initialized test profile as the main mobile sweep. Otherwise the
  // first-run import welcome dialog correctly blocks navigation clicks.
  await subjectPage.addInitScript(()=>
   localStorage.setItem('studyverse_import_prompt_seen_v1','1'));
  await subjectPage.goto(base,{waitUntil:'load'});
  await subjectPage.locator('.navigation button[aria-label="Lernwelten"]').first().click();
  const matTile=subjectPage.locator('button.subject-card.detailed[aria-label^="Mathematik"]').first();
  await matTile.waitFor({state:'visible',timeout:6000});
  assert(!(await matTile.isDisabled()),'MathsVerse should be playable when its trainer is deployed');
  await subjectPage.close();
  // Every active subject shares the compact, viewport-bound test directory.
  for(const [width,height,theme] of [[320,568,'base'],[390,740,'base'],[390,800,'base'],[1365,768,'base'],[1600,900,'base'],[320,568,'christmas_candy'],[1600,900,'christmas_candy']]){
   const ctx=await browser.newContext({viewport:{width,height}});
   const p=await ctx.newPage();
   await p.addInitScript(theme=>{
     localStorage.setItem('studyverse_import_prompt_seen_v1','1');
     if(theme==='christmas_candy')localStorage.setItem('studyverse_profile_v1',JSON.stringify({xp:0,tokens:0,nickname:'LayoutTester',inventory:['christmas_candy','christmas_icicles'],equipped:{theme,frame:'christmas_icicles',atm:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'},claimedLevels:{},activity:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[]}));
   },theme);
   await p.goto(base,{waitUntil:'load'});
   await p.locator('.navigation button[aria-label="Lernwelten"]').first().click();
   // Angular can commit the route on a later render frame (particularly with
   // cosmetic layers enabled). Wait for the actual directory, not click completion.
   await p.locator('.navigation button[aria-label="Lernwelten"][aria-current="page"]').waitFor();
   const tiles=p.locator('button.subject-card.detailed:not([disabled])');
   const expectedSubjects=['Chemie öffnen','Data Science & AI öffnen','C# Programmieren öffnen','Mathematik öffnen','Website Design & Mobile Computing öffnen'];
   for(const name of expectedSubjects)await p.getByRole('button',{name,exact:true}).waitFor({state:'visible'});
   const labels=await tiles.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')));
   assert(expectedSubjects.every(name=>labels.includes(name)),'All active learning worlds must be tested: '+JSON.stringify(labels));
   for(const label of labels){
    await p.getByRole('button',{name:label,exact:true}).click();
    const list=p.locator('.subject-test-list');
    await list.waitFor({state:'visible'});
    assert.equal(await p.locator('.workspace>footer').count(),0,'No footer may exist on a selected subject page');
    const metrics=await list.evaluate(el=>{
     const r=el.getBoundingClientRect(),h=document.querySelector('.subject-heading').getBoundingClientRect(),root=document.scrollingElement;
     const icon=document.querySelector('.subject-heading-icon').getBoundingClientRect();
     const copy=document.querySelector('.subject-heading-copy').getBoundingClientRect();
     return {height:r.height,bottom:r.bottom,viewport:innerHeight,overflow:getComputedStyle(el).overflowY,header:h.height,outer:root.scrollHeight,scrollWidth:root.scrollWidth,vw:innerWidth,iconGap:copy.left-icon.right,iconWidth:icon.width,iconInside:icon.left>=h.left&&icon.right<=h.right&&icon.top>=h.top&&icon.bottom<=h.bottom};
    });
    assert(metrics.height>50&&metrics.bottom<=metrics.viewport+1&&metrics.outer<=metrics.viewport+1&&metrics.overflow==='auto'&&metrics.header<115&&metrics.scrollWidth<=metrics.vw+1,label+' must use a compact header and internal scrolling: '+JSON.stringify(metrics));
    assert(metrics.iconGap>=5&&metrics.iconWidth<=50&&metrics.iconInside,label+' heading icon must not overlap its text: '+JSON.stringify(metrics));
    assert(await list.locator('.test-row').count()>0);
     assert.equal(await list.locator('.learning-package-progress [role="progressbar"]').count(),await list.locator('.test-row').count(),'Every registered exam has a progress bar');
    if(label.includes('Chemie')){
     assert.equal(await list.locator('.test-row').count(),2);
     await list.evaluate(el=>{el.scrollTop=el.scrollHeight;window.scrollTo(0,1000)});
     assert.equal(await p.evaluate(()=>window.scrollY),0,'Page cannot scroll even after scrolling the list');
     assert(await list.locator('.test-row').last().isVisible());
    }
    await list.evaluate(el=>{el.scrollTop=el.scrollHeight;window.scrollTo(0,1000);document.body.scrollTop=1000;});
    assert.equal(await p.evaluate(()=>window.scrollY),0,'Page scroll must stay at zero for every subject');
    await p.screenshot({path:path.join(screenshots,'subject-detail-'+theme+'-'+width+'-'+labels.indexOf(label)+'.png')});
    console.log('PASS subject detail '+width+'x'+height+' '+theme+' '+label+' '+JSON.stringify(metrics));
    await p.locator('button.back').click();
   }
   await ctx.close();
  }
  // Global equipment must actually render inside EACH standalone trainer, not
  // merely appear on the Studyverse dashboard where it was equipped.
  for(const [world,url] of [
   ['Chemverse','nawi/test-01/'],
   ['Dsaiverse','dsai/test-01/'],
   ['Sharpverse','pos/pa-01/'],
   ['MathsVerse','maths/sa-01/']]){
   const equipped=await browser.newContext({viewport:{width:390,height:800},deviceScaleFactor:1});
   const cosmeticPage=await equipped.newPage();
   await cosmeticPage.addInitScript(()=>{
    localStorage.setItem('studyverse_profile_v1',JSON.stringify({
     equipped:{theme:'sharp_cutline',atm:'dots',frame:'legend',font:'serif',
      banner:'pink_paradise',fx:'thread_sparks',avatar:'kenny_avatar_zebra',title:'sharp_title_spermann'}
    }));
   });
   const issues=[];cosmeticPage.on('pageerror',e=>issues.push(e.message));
   await cosmeticPage.goto(base+url,{waitUntil:'load'});
   const headerAvatar = cosmeticPage.locator('.topbar .studyverse-verse-avatar').first();
   await headerAvatar.waitFor({ state: 'visible' });
   assert(await headerAvatar.evaluate(async (image) => {
     await image.decode();
     return image.naturalWidth > 0 && image.src.endsWith('/kenny_zebra_avatar.png') &&
       image.parentElement.textContent.trim() === '';
   }), world + ' must show the Zebra artwork without its raw ID');

   await cosmeticPage.locator('.verse-banner span').first().waitFor({timeout:10000});
   const appearance=await cosmeticPage.evaluate(()=>{
    const body=document.body;
    const backdrop=document.querySelector('.verse-atmosphere');
    const card=document.querySelector('.panel,.stat,.mode-card,.lesson-card,.challenge-card');
    return {
     theme:body.dataset.theme,atm:body.dataset.atm,frame:body.dataset.frame,
     font:body.dataset.font,banner:body.dataset.banner,fx:body.dataset.fx,
     backdropOpacity:Number(getComputedStyle(backdrop).opacity),
     background:getComputedStyle(backdrop).backgroundImage,
     cards:document.querySelectorAll('.verse-banner span').length,
     effectCount:document.querySelectorAll('.verse-fx i').length,
     cardBorder:card?getComputedStyle(card).borderTopColor:'',
     title:document.querySelector('.verse-equipped-title')?.textContent||''
    };
   });
   for(const [key,val] of Object.entries({theme:'sharp_cutline',atm:'dots',frame:'legend',
     font:'serif',banner:'pink_paradise',fx:'thread_sparks'})){
    assert.equal(appearance[key],val,world+' must apply the globally equipped '+key);
   }
   assert(appearance.backdropOpacity>=.5&&appearance.background.includes('radial-gradient'),
    world+' must show the equipped Dots & Lines atmosphere');
   assert(appearance.cards>=3&&appearance.effectCount===0,
    world+' must render the equipped banner but keep particles absent until a correct answer');
   assert.equal(appearance.title,'',world+' must not duplicate the equipped title in the topbar');
   assert.equal(await cosmeticPage.locator('.verse-equipped-title,.notification-bell').count(),0,world+' keeps account controls in Studyverse');
   assert(!issues.length,world+' cosmetics caused JS errors: '+issues.join('; '));
   if(world==='Sharpverse')assert(await cosmeticPage.locator('.studyverse-back').isVisible(),
    'Sharpverse must have a top-right back button just like Chemverse and Dsaiverse');
   await check(cosmeticPage,world+' global equipment');
   await cosmeticPage.screenshot({path:path.join(screenshots,world.toLowerCase()+'-global-cosmetics-390.png'),fullPage:true});
   // Switching equipment must replace old textures, including a restored background tab.
   for(const atm of ['snow','bubbles','none']){
    await cosmeticPage.evaluate(atm=>{
     const profile=JSON.parse(localStorage.getItem('studyverse_profile_v1'));
     profile.equipped.atm=atm;profile.equipped.fx='none';
     localStorage.setItem('studyverse_profile_v1',JSON.stringify(profile));
     window.dispatchEvent(new Event('pageshow'));
    },atm);
    await cosmeticPage.waitForFunction(atm=>document.body.dataset.atm===atm&&document.body.dataset.fx==='none',atm);
    await cosmeticPage.waitForTimeout(300);
    const layers=await cosmeticPage.evaluate(()=>({
     count:document.querySelectorAll('.verse-atmosphere').length,
     before:getComputedStyle(document.body,'::before').content,
     after:getComputedStyle(document.body,'::after').content,
     opacity:Number(getComputedStyle(document.querySelector('.verse-atmosphere')).opacity),
     particles:document.querySelectorAll('.verse-fx i').length,
     z:Number(getComputedStyle(document.querySelector('.verse-atmosphere')).zIndex),
     appZ:Number(getComputedStyle(document.querySelector('#app,.app')).zIndex)
    }));
    assert.equal(layers.count,1,world+' should have exactly one atmosphere layer');
    assert.equal(layers.before,'none',world+' should disable legacy background');
    assert.equal(layers.after,'none',world+' should disable legacy atmosphere');
    assert.equal(layers.particles,0,world+' must clear unequipped effects');
    assert(layers.z<layers.appZ,world+' atmosphere must stay behind content');
    assert(atm==='none'?layers.opacity===0:layers.opacity>0,world+' should apply '+atm);
   }
   // Sources are reachable through each trainer navigation and contain no old settings.
   if(world!=='Chemverse'){
    const menu=cosmeticPage.locator(world==='Dsaiverse'?'#mobileMenu':'.mobile-menu');
    await menu.click();
   }else{
    assert.equal(await cosmeticPage.locator('#menuBtn').count(),0,'Chemverse has no burger');
   }
   const sourceNav=cosmeticPage.locator(world==='Sharpverse'?'[data-action="view:sources"]':world==='MathsVerse'?'.verse-endgame [data-nav="sources"]':'[data-nav="sources"]');
   await sourceNav.click();
   await cosmeticPage.locator('.sources-list').waitFor();
   assert((await cosmeticPage.locator('.sources-list').innerText()).length>150,world+' must list real teaching sources');
   assert.equal(await cosmeticPage.locator('.sources-list input,.sources-list select,#resetBtn,#exportBtn,#focusToggle,#soundToggle,#testDate').count(),0,
    world+' sources page must not contain settings');
   await cosmeticPage.evaluate(() => {
     const profile = JSON.parse(localStorage.getItem('studyverse_profile_v1'));
     profile.equipped.font = 'velvet_voltage';
     localStorage.setItem('studyverse_profile_v1', JSON.stringify(profile));
     window.dispatchEvent(new Event('pageshow'));
   });
   await cosmeticPage.waitForFunction(() => {
     return getComputedStyle(document.body).fontFamily.includes('Unbounded') &&
       Array.from(document.fonts).some((font) => font.family.includes('Unbounded') && font.status === 'loaded');
   });
   await check(cosmeticPage,world+' sources');
   await cosmeticPage.screenshot({path:path.join(screenshots,world.toLowerCase()+'-sources-390.png'),fullPage:true});
   if (world==='MathsVerse') {
     // Check the global Galaxy theme as well as the forest-green default.
     await cosmeticPage.evaluate(() => {
       const profile=JSON.parse(localStorage.getItem('studyverse_profile_v1'));
       profile.equipped.theme='cosmic';
       localStorage.setItem('studyverse_profile_v1',JSON.stringify(profile));
       window.dispatchEvent(new Event('pageshow'));
     });
     await cosmeticPage.waitForFunction(()=>document.body.dataset.theme==='cosmic');
     const cosmic=await cosmeticPage.evaluate(() => {
       const lum=s=>{
         const v=(s.match(/\d+/g)||[]).slice(0,3).map(Number).map(n=>n/255);
         return v.map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4)
           .reduce((sum,n,i)=>sum+n*[0.2126,0.7152,0.0722][i],0);
       };
       const foreground=getComputedStyle(document.querySelector('#nav button')).color;
       const background=getComputedStyle(document.querySelector('.sidebar')).backgroundColor;
       const light=lum(foreground),dark=lum(background);
       return {foreground,background,ratio:(Math.max(light,dark)+.05)/(Math.min(light,dark)+.05)};
     });
     assert(cosmic.ratio>=4.5,'MathsVerse Galaxy sidebar must remain readable: '+JSON.stringify(cosmic));
     await cosmeticPage.screenshot({path:path.join(screenshots,'mathsverse-galaxy-contrast-390.png'),fullPage:true});
     await cosmeticPage.evaluate(() => {
       const profile=JSON.parse(localStorage.getItem('studyverse_profile_v1'));
       Object.assign(profile.equipped,{theme:'base',atm:'none',frame:'none',banner:'default',fx:'none'});
       localStorage.setItem('studyverse_profile_v1',JSON.stringify(profile));
       window.dispatchEvent(new Event('pageshow'));
     });
     await cosmeticPage.waitForFunction(()=>document.body.dataset.theme==='base'&&document.body.dataset.banner==='default');
     const shades=await cosmeticPage.evaluate(()=>({
       background:getComputedStyle(document.body).backgroundColor,
       card:getComputedStyle(document.querySelector('.panel')).backgroundColor
     }));
     const darkColor=s=>{const v=(s.match(/\d+/g)||[]).slice(0,3).map(Number);return v.length===3&&Math.max(...v)<110};
     assert(darkColor(shades.background)&&darkColor(shades.card),
       'Default MathsVerse background and cards should be emerald, not white: '+JSON.stringify(shades));
     await cosmeticPage.screenshot({path:path.join(screenshots,'mathsverse-emerald-default-390.png'),fullPage:true});
     // Verify the actual boss screen, not just its breadcrumb.
     await cosmeticPage.evaluate(()=>document.querySelector('.verse-endgame [data-nav="boss"]').click());
     await cosmeticPage.locator('[data-action="source:exam-start"]').waitFor({timeout:5000});
     assert.equal((await cosmeticPage.locator('#main h1').innerText()).trim(),'Schularbeitssimulation.','Boss must show source-first exam intro');
     assert((await cosmeticPage.locator('#main').innerText()).includes('10 Buch + 10 Deskriptor-Training'),'Exam must draw from both genuine source banks');
     await cosmeticPage.locator('[data-action="source:exam-start"]').click();
     await cosmeticPage.locator('.source-exam-input').waitFor();
     const examField=cosmeticPage.locator('.source-exam-input');
     await examField.fill('0');
     await cosmeticPage.locator('[data-action="source:exam-submit"]').click();
     if(await cosmeticPage.locator('[data-action="source:exam-self-wrong"]').count()){
       await cosmeticPage.locator('[data-action="source:exam-self-wrong"]').click();
     }else{
       await cosmeticPage.locator('[data-action="source:exam-next"]').click();
     }
     assert((await cosmeticPage.locator('#main').innerText()).includes('FRAGE 2 / 20'),'Exam must progress to a second sourced problem');
     await cosmeticPage.evaluate(()=>document.querySelector('#nav [data-nav="book"]').click());
     // Book math is readable text, not cropped images; only printed graphs keep scans.
     await cosmeticPage.locator('[data-action="source:open:group-1-1"]').click();
     assert.equal(await cosmeticPage.locator('.book-original-crop svg').count(),0,
       '1.1a must not contain clipped textbook formula screenshots');
     assert((await cosmeticPage.locator('.book-active-step').innerText()).includes('x⁵ + 3x² + 4'),
       'Selected 1.1a formula must be readable text');
     await cosmeticPage.screenshot({path:path.join(screenshots,'mathsverse-book-1-1a-text-390.png'),fullPage:true});
     await cosmeticPage.locator('[data-action="source:step:book-1-1b"]').click();
     assert.equal(await cosmeticPage.locator('.book-original-crop svg').count(),0,
       '1.1b must not contain clipped formula screenshots');
     assert((await cosmeticPage.locator('.book-active-step').innerText()).includes('√(t³)'),
       'Selected 1.1b must have its own readable mathematical formula');
     await cosmeticPage.screenshot({path:path.join(screenshots,'mathsverse-book-1-1b-text-390.png'),fullPage:true});
     await cosmeticPage.locator('[data-action="source:open:group-1-19"]').click();
     await cosmeticPage.locator('.handwrite-note').waitFor({timeout:5000});
     assert((await cosmeticPage.locator('.handwrite-note').innerText()).includes('Stift und Papier'),'Real textbook tasks must prompt for paper');
     assert.equal(await cosmeticPage.locator('#sourceAnswer').count(),1,'Textbook tasks must allow an answer');
     const retainedListScroll=await cosmeticPage.evaluate(()=>{
       const list=document.querySelector('.source-list');
       list.scrollTop=Math.min(460,list.scrollHeight-list.clientHeight);
       const previous=list.scrollTop;
       const buttons=list.querySelectorAll('.source-task');
       buttons[Math.min(31,buttons.length-1)].click();
       return previous;
     });
     assert(retainedListScroll>0,'Nested catalog needs a real independent scrollbar');
     const restoredScroll=await cosmeticPage.locator('.source-list').evaluate(el=>el.scrollTop);
     assert(Math.abs(restoredScroll-retainedListScroll)<=2,
       'Selecting a numbered book example must not return catalog to the first entry');
     assert(await cosmeticPage.evaluate(()=>document.body.classList.contains('source-screen')),'Book workspace must be fixed');
     assert(await cosmeticPage.evaluate(()=>document.documentElement.scrollHeight-document.documentElement.clientHeight)<=3,'Book page itself must not scroll');
     await cosmeticPage.locator('[data-action="source:reveal"]').first().click();
     assert.equal(await cosmeticPage.locator('.source-reading .source-solution').count(),1,
       'Solution must appear inside the document reader, not expand the overall page');
     assert(await cosmeticPage.evaluate(()=>document.documentElement.scrollHeight-document.documentElement.clientHeight)<=3,
       'Showing solution must never make the page scrollable');
     const dockAfterReveal=await cosmeticPage.locator('.source-answer-dock').evaluate(el=>({
       bottom:el.getBoundingClientRect().bottom,viewport:window.innerHeight,
       visible:el.getBoundingClientRect().height>60
     }));
     assert(dockAfterReveal.visible && dockAfterReveal.bottom<=dockAfterReveal.viewport+3,
       'Answer dock must remain at the bottom, even when solution is open: '+JSON.stringify(dockAfterReveal));
     await cosmeticPage.locator('[data-action="source:next"]').click();
     assert.equal(await cosmeticPage.locator('.source-reading .source-solution').count(),0,
       'Selecting next exercise must close the solution inside the reader');
     assert(await cosmeticPage.evaluate(()=>document.documentElement.scrollHeight-document.documentElement.clientHeight)<=3,'Page must be fixed again after next exercise');
     assert.equal(await cosmeticPage.locator('#nav [data-nav="graphs"]').count(),0,'Graphenlabor removed from MathsVerse');
     await cosmeticPage.locator('[data-action="source:open:group-1-80"]').evaluate(el=>el.click());
     // 1.80 shows the original graphic but no photographed statement or solution.
     const scanned=await cosmeticPage.locator('.book-original-crop svg').evaluateAll(nodes=>nodes.map(el=>({
       crop:el.getAttribute('viewBox'),
       image:el.querySelector('image')?.getAttribute('href')
     })));
     assert.equal(scanned.length,1,'Book 1.80 must show just its original diagram');
     assert.equal(scanned[0].image,'original-figures/book-page-11.webp','Use original diagram pixels');
     assert.equal(scanned[0].crop,'292 238 181 118','Show only the diagram of book 1.80');
     assert.equal(await cosmeticPage.locator('.book-step-pick').count(),2,'Book 1.80 must have exactly two independently selectable subtasks');
     await cosmeticPage.locator('[data-action="source:step:book-1-80b"]').click();
     assert((await cosmeticPage.locator('.book-active-step h3').innerText()).includes('Schritt 2'),'Clicking second step must show the second part');
     assert(await cosmeticPage.evaluate(()=>document.documentElement.scrollHeight-document.documentElement.clientHeight)<=3,
       'Group step changes must preserve fixed viewport');
     await cosmeticPage.locator('[data-action="source:open:group-1-100"]').evaluate(el=>el.click());
     assert.equal(await cosmeticPage.locator('.book-step-pick').count(),4,'Drone example 1.100 must contain all four ordered subtasks');
     await cosmeticPage.screenshot({path:path.join(screenshots,'mathsverse-book-original-390.png'),fullPage:true});
     await cosmeticPage.evaluate(()=>document.querySelector('#nav [data-nav="pool"]').click());
     await cosmeticPage.locator('.source-detail').waitFor({timeout:5000});
     assert((await cosmeticPage.locator('.source-list .source-task').count())>=30,'Official SA1 cluster must include many original PDF tasks');
     await cosmeticPage.locator('.source-list .source-task').first().evaluate(el=>el.click());
     await cosmeticPage.locator('.source-pdf-sheet iframe').waitFor({timeout:5000});
     const sourceUrl=await cosmeticPage.locator('.source-pdf-sheet iframe').getAttribute('src');
     assert(sourceUrl.startsWith('official-pdfs/'),
       'Only locally included original official PDF files are rendered');
     await cosmeticPage.locator('[data-action="source:pool-check"]').click();
     assert((await cosmeticPage.locator('.source-reading .source-solution').innerText()).includes('möglichen Lösungswege'),
       'Checking descriptor solutions must point to the official answer pages inside the PDF');
     assert(await cosmeticPage.evaluate(()=>document.documentElement.scrollHeight-document.documentElement.clientHeight)<=3,
       'Descriptor original statement must not re-enable outer page scrolling');
     const layout=await cosmeticPage.locator('.source-detail').evaluate(el=>{
       const reader=el.querySelector('.source-reading'),dock=el.querySelector('.source-answer-dock');
       const readerRect=reader.getBoundingClientRect(),dockRect=dock.getBoundingClientRect();
       return {readerBottom:readerRect.bottom,dockTop:dockRect.top,dockBottom:dockRect.bottom,
         viewport:window.innerHeight,readerScrollable:getComputedStyle(reader).overflowY==='auto',
         fullWidth:readerRect.width>=el.getBoundingClientRect().width-40};
     });
     assert(layout.readerScrollable&&layout.fullWidth,'The entire original descriptor must use the large readable scroll pane: '+JSON.stringify(layout));
     assert(layout.readerBottom<=layout.dockTop+2&&layout.dockBottom<=layout.viewport+3,
       'The input dock must stay below the reader and inside the viewport: '+JSON.stringify(layout));
     const labels=await cosmeticPage.locator('.source-list .source-task').evaluateAll(buttons=>
       buttons.slice(0,15).map(el=>{
         const number=el.querySelector('.source-task-number').getBoundingClientRect(),
               title=el.querySelector('.source-task-title').getBoundingClientRect(),
               button=el.getBoundingClientRect();
         return {numberBottom:number.bottom,titleTop:title.top,titleBottom:title.bottom,buttonBottom:button.bottom}
       }));
     assert(labels.every(x=>x.numberBottom<=x.titleTop+1&&x.titleBottom<=x.buttonBottom+2),
       'Task number and title must never overlap inside their button: '+JSON.stringify(labels));
     await cosmeticPage.screenshot({path:path.join(screenshots,'mathsverse-sa1-cluster-390.png'),fullPage:true});
   }
   await equipped.close();
  }
  // Desktop regression: original PDF occupies the entire reader width, not a thumbnail.
  const mathDesktop=await browser.newContext({viewport:{width:1600,height:900},deviceScaleFactor:1});
  const mathPage=await mathDesktop.newPage();
  await mathPage.goto(base+'maths/sa-01/',{waitUntil:'load'});
  await mathPage.locator('#nav [data-nav="pool"]').click();
  await mathPage.locator('.source-list .source-task').first().evaluate(el=>el.click());
  await mathPage.locator('.source-pdf-sheet iframe').waitFor();
  const pdfGeometry=await mathPage.locator('.source-detail').evaluate(detail=>{
    const iframe=detail.querySelector('.source-pdf-sheet iframe');
    const reader=detail.querySelector('.source-reading');
    const dock=detail.querySelector('.source-answer-dock');
    const pdf=iframe.getBoundingClientRect(),rr=reader.getBoundingClientRect(),dr=dock.getBoundingClientRect();
    return {pdfWidth:pdf.width,readerWidth:rr.width,iframeHeight:pdf.height,
      readerBottom:rr.bottom,dockTop:dr.top,dockBottom:dr.bottom,viewport:innerHeight,
      documentOverflow:document.documentElement.scrollHeight-document.documentElement.clientHeight,
      pdfSrc:iframe.src,readerOverflow:getComputedStyle(reader).overflowY};
  });
  assert(pdfGeometry.pdfWidth>780&&pdfGeometry.pdfWidth>=pdfGeometry.readerWidth-45,
    'Original SRDP document must fill the right hand pane: '+JSON.stringify(pdfGeometry));
  assert(pdfGeometry.iframeHeight>=900&&pdfGeometry.pdfSrc.includes('view=FitH'),
    'PDF must render full-width and allow vertical scrolling inside reading area: '+JSON.stringify(pdfGeometry));
  assert(pdfGeometry.documentOverflow<=3&&pdfGeometry.readerOverflow==='auto',
    'Page remains fixed while original PDF is scrollable: '+JSON.stringify(pdfGeometry));
  assert(pdfGeometry.readerBottom<=pdfGeometry.dockTop+2&&pdfGeometry.dockBottom<=pdfGeometry.viewport+3,
    'Answer dock must remain fixed below the PDF on desktop: '+JSON.stringify(pdfGeometry));
  await mathPage.screenshot({path:path.join(screenshots,'mathsverse-pdf-reader-desktop.png'),fullPage:false});
  await mathDesktop.close();
  // 1440 × 900 desktop: profile settings should fit without scrolling.
  const desktop=await browser.newContext({viewport:{width:1440,height:900}});
  const desktopPage=await desktop.newPage();
  // Dismiss the one-time legacy import welcome veil, as in the phone checks.
  await desktopPage.addInitScript(()=>localStorage.setItem('studyverse_import_prompt_seen_v1','1'));
  await desktopPage.goto(base,{waitUntil:'load'});
  await desktopPage.locator('.top-profile-link').click();
  await desktopPage.locator('.profile-view').waitFor();
  const profileHeight=await desktopPage.evaluate(()=>({
   scroll:document.documentElement.scrollHeight,
   viewport:document.documentElement.clientHeight,
   controls:document.querySelectorAll('.profile-view input,.profile-view button,.profile-view select').length
  }));
  assert(profileHeight.controls>=3,'Profile must expose styling, achievements and settings');
  await desktopPage.locator('.profile-settings-link').click();
  await desktopPage.locator('#profile-name-input').waitFor();
  assert.equal(await desktopPage.locator('#profile-title-select').count(),0);
  assert(await desktopPage.locator('.profile-advanced-tools').isVisible());
  await desktopPage.locator('.profile-local-heading button').first().click();
  await desktopPage.locator('.own-player-card').waitFor();
  assert(profileHeight.scroll-profileHeight.viewport<=12,
   'Desktop profile should not require scrolling: '+JSON.stringify(profileHeight));
  const sidebar=await desktopPage.locator('.sidebar').evaluate(el=>({height:el.clientHeight,content:el.scrollHeight}));
  assert(sidebar.content<=sidebar.height+2,'Desktop sidebar should show every destination without scrolling: '+JSON.stringify(sidebar));
  await desktopPage.screenshot({path:path.join(screenshots,'studyverse-profil-desktop.png'),fullPage:true});
  await desktopPage.locator('.navigation button[aria-label="Item-Shop"]').click();
  await desktopPage.locator('.store-grid').waitFor();
  assert.equal(await desktopPage.locator('.store-item.locked').count(),0);
  await desktopPage.getByRole('tab',{name:'Entdecken',exact:true}).click();
  await desktopPage.locator('.store-item.locked').first().waitFor({state:'visible'});
  assert(await desktopPage.locator('.store-item.locked').count()>0);
  const desktopItem=desktopPage.locator('.store-item').first();
  const desktopItemId=await desktopItem.getAttribute('data-item');
  assert(desktopItemId,'Desktop shop item must have an ID');
  const beforeShopSize=await desktopItem.boundingBox();
  await desktopItem.click();
  await desktopPage.locator('.store-item.selected').waitFor({state:'visible'});
  await desktopPage.locator('.store-detail').waitFor({state:'visible'});
  assert.equal(await desktopPage.locator('.store-item.selected').getAttribute('data-item'),desktopItemId,'The clicked desktop shop item must be selected');
  assert(await desktopPage.locator('.store-detail').isVisible());
  const afterShopSize=await desktopPage.locator('.store-item.selected').boundingBox();
  assert(beforeShopSize&&afterShopSize&&['x','y','width','height'].every(k=>Math.abs(beforeShopSize[k]-afterShopSize[k])<=1),'Shop grid stays unchanged when selection opens');
  const shopDetailSize=await desktopPage.locator('.store-detail').evaluate(el=>({height:el.clientHeight,scroll:el.scrollHeight}));
  assert(shopDetailSize.scroll<=shopDetailSize.height+2,'Normal desktop shop detail must fit without scrolling: '+JSON.stringify(shopDetailSize));
  const detailGeometry=()=>desktopPage.locator('.store-detail').evaluate(el=>{const box=s=>{const r=el.querySelector(s).getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]};return {preview:box('.preview-comparison'),copy:box('.store-detail-copy'),buy:box('.btn.primary.full'),detail:box('.store-detail-actions')}});
  const fixedDetail=await detailGeometry();
  const candidates=await desktopPage.locator('.store-item').evaluateAll(nodes=>{const seen=new Set();return nodes.filter(n=>{const g=n.dataset.category||n.dataset.group||n.dataset.item;if(seen.has(g))return false;seen.add(g);return true;}).slice(0,8).map(n=>n.dataset.item)});
  for(const id of candidates){await desktopPage.locator('.store-item[data-item="'+id+'"]').click();await desktopPage.locator('.store-item.selected[data-item="'+id+'"]').waitFor();assert.deepEqual(await detailGeometry(),fixedDetail,'Shop preview and buy button stay fixed for '+id);}
  await desktopPage.screenshot({path:path.join(screenshots,'studyverse-shop-desktop.png')});
  await desktopPage.locator('.season-link:visible').click();
  await desktopPage.getByRole('button',{name:/Season-Regeln/}).click();
  const helpDialog=desktopPage.getByRole('dialog',{name:'Season-Regeln'});
  await helpDialog.waitFor({state:'visible'});
  assert((await helpDialog.innerText()).includes('300 TT'));
  await helpDialog.getByRole('button',{name:'Schließen',exact:true}).click();
  await helpDialog.waitFor({state:'hidden'});
  await desktop.close();
 }finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
 if(problems.length){
  console.error('Mobile overflow detected:\n'+JSON.stringify(problems,null,2));
  process.exitCode=1;
 }else console.log('PASS: Chromium mobile layout and navigation across all four Verses, 320–768px.');
}
main().catch(error=>{console.error(error);process.exitCode=1;server.close()});
