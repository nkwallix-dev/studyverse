// Verify that the live-preview is a real, isolated mini-dashboard for every cosmetic
// except avatar/title; placeholder subjects are locked using actual trainer availability.
const fs=require('node:fs'), assert=require('node:assert/strict'),ts=require('typescript');
const h=fs.readFileSync('src/app/app.html','utf8');
const t=fs.readFileSync('src/app/app.ts','utf8');
const c=fs.readFileSync('src/styles.scss','utf8');
const registry=fs.readFileSync('src/app/trainer-registry.ts','utf8');
const learningDirectory=fs.readFileSync('src/app/features/learning/learning-worlds.component.html','utf8'),learningDetail=fs.readFileSync('src/app/features/learning/learning-world-detail.component.html','utf8');
const items=fs.readFileSync('src/app/shop-items.ts','utf8');
const preview=h.slice(h.indexOf('class="store-detail shop-preview-modal"'),h.indexOf("*ngSwitchCase=\"'locker'\""));

assert(t.includes("get shopUnowned()")&&t.includes("i.cost>0")&&t.includes("!this.owns(i)"),'Only unowned regular paid catalog items');
assert(t.includes("shopMode==='discover'||this.isUnlocked(i)"),'Buyable and Discover differ by unlock, not funds');
assert(h.includes('class="store-filters"')&&h.includes('resetShopFilters()'),'Optional resettable filters');
assert(t.includes('this.profile.tokens>=item.cost')&&t.includes('const offer=this.shopUnowned.find(i=>i.id===item.id)')&&t.includes('if(!offer||!this.canShopBuy(offer))return;')&&t.includes('this.purchaseCosmetic(offer)'),'Purchase rechecks affordability and ownership');


// Kawaii has a vivid pink palette in the dashboard and all three trainer worlds.
// The optional banner must keep its own scenery rather than be replaced by the theme.
const mainPalette=fs.readFileSync('src/app/app.scss','utf8');
const versePalette=fs.readFileSync('public/shared/verse-cosmetics.css','utf8');
const chemPalette=fs.readFileSync('public/nawi/test-01/index.html','utf8');
const dsaiPalette=fs.readFileSync('public/dsai/test-01/style.css','utf8');
assert(mainPalette.includes('.universe[data-theme="sakura"]{--bg:#2b0e28;'),
 'Kawaii dashboard must use the strawberry-pink background');
assert(mainPalette.includes('.planet{background:radial-gradient(circle at 26% 23%,#ffe1f1'),
 'Kawaii planet should use pinks instead of the original purple');
assert(versePalette.includes('body[data-theme="sakura"]{--bg:#2b0e28;'),
 'Kawaii trainer worlds should share the dashboard pink background');
assert(chemPalette.includes('body[data-theme="sakura"]{--bg:#2b0e28;')&&
 dsaiPalette.includes('body[data-theme="sakura"]{--bg:#2b0e28;'),
 'Chemverse and Dsaiverse should initialize the Kawaii palette consistently');
assert(items.includes("name:'Kawaii'")&&items.includes('linear-gradient(125deg,#541336,#ed54ab 52%,#ffd0ea)'),
 'Kawaii store swatch must preview the new vibrant pink colors');
assert(versePalette.includes('body[data-theme="sakura"]:is([data-banner="none"],[data-banner="default"]) .hero'),
 'Kawaii should not overwrite an equipped banner');

assert(preview.includes('class="universe shop-live-stage"'),'A live mini-universe must be in the popup');
assert(preview.includes('preview-title') && preview.includes('after ? item.id : currentAvatar'),
 'Title and avatar previews must compare the candidate with the equipped cosmetic');
for(const group of ['theme','atm','frame','font','banner','fx']){
 assert(preview.includes("[attr.data-"+group+"]=\"previewValue('"+group+"', item, after)\""),
  group+' is missing from the active sample');
}
assert(preview.includes('class="hero')||preview.includes('class="shop-live-hero hero"'),'A banner sample must be displayed');
assert(preview.includes('class="profile-panel shop-frame-card"'),'A real previewable frame card is required');
assert(preview.includes('class="stat shop-frame-card"'),'Second frame comparison tile is required');
assert(preview.includes('previewEffect(item, after)'),'Effect visuals must be animated in the mini scene');
assert(preview.includes('previewParticleSlots'),'Particle rendering must be wired in the Angular template');
assert(c.includes('@keyframes shop-fx-fall')&&c.includes('@keyframes shop-atm-fall'), 'Particle and background animation must exist');
assert(c.includes('.shop-live-stage.universe[data-frame="dataframe"] .shop-frame-card'),'DataFrame item needs an actual table-like frame');
assert(c.includes('.universe[data-frame="dataframe"] :is('),'DataFrame frame must ALSO work in real app');
assert(c.includes('.shop-live-stage.universe[data-frame="gold"] .shop-frame-card')&&c.includes('.shop-live-stage.universe[data-frame="legend"] .shop-frame-card'), 'Gold and legendary borders need distinct appearances');
assert(t.includes('get previewTheme(){return this.currentTheme;}'),'Preview must NOT change main homepage design');
assert(t.includes('previewSlot(k:string){return this.profile.equipped[k]'),'Preview must NOT equip the candidate elsewhere');
assert(t.includes('previewValue(slot: string, item: ShopItem, after = true)'),'Preview method must choose candidate only for the popup');
assert(t.includes('this.previewed = item;'),'Preview must not purchase an item');
assert(!preview.includes('Vorschau ohne Kauf')&&!preview.includes('Lernziel in Arbeit'),
 'Preview should not repeat the lock status or add a footer disclaimer');
for(const category of ['theme','atm','frame','font','banner','fx']){
 assert(items.includes("group:'"+category+"'"),'Shop must contain '+category+' products');
}
assert(learningDirectory.includes('[disabled]="!subjectHasTrainer(s.id)"'),'Unavailable subject tiles must be actually disabled');
assert(learningDirectory.includes('class="subject-lock-overlay"'),'Unavailable subjects need a visible LOCKED overlay');
assert(learningDirectory.includes('COMING SOON'),'Unavailable subject label should be obvious');
assert(learningDirectory.includes('{{subjectCountLabel(s.id)}}'),'Available labels derive from registry, not hardcoded subject ids');
assert(t.includes("choose(id:string){if(!this.subjectHasTrainer(id))return;"),'Direct navigation to a locked subject must be guarded');
assert(t.includes('subjectHasTrainer(id:string):boolean{return TRAINERS.some'),'Subjects must unlock based on a trainer registry entry');
for(const [subject,path] of [['nawi','public/nawi/test-01/index.html'],['dsai','public/dsai/test-01/index.html'],['pos','public/pos/pa-01/index.html'],['wmc','public/wmc/pa-01/index.html']]){
 assert(registry.includes("subjectId:'"+subject+"'"),'Live subject not in trainer registry: '+subject);
 assert(fs.existsSync(path),'Registered trainer is not deployable: '+path);
}
assert(t.includes("if (after && item.group === slot) return this.avatarEquipValue(item);"),
 'Candidate item must only alter its own sample slot on the After side');
console.log('PASS: scoped live previews and locked unavailable learning worlds.');

const catalog=h.slice(h.indexOf('<div class="store-grid"'),h.indexOf('<aside class="store-detail'));
const inventoryTemplate=fs.readFileSync('src/app/features/inventory/inventory.component.html','utf8');
const inventory=inventoryTemplate;
assert(catalog.includes('class="item-title-row"'),'Shop badges must be adjacent to product title');
assert(inventory.includes('class="locker-item-detail"')&&inventory.includes('class="item-name"'),'Spind equipped badge remains next to item title');
assert(catalog.includes('class="item-inline-status unlocked-status"')&&catalog.includes('class="item-inline-status locked-status"'),'Catalog must label unlocked and locked, never owned');
assert(!catalog.includes('✓ OWNED'),'Shop must not show owned cosmetics');
assert(!catalog.includes('item-top-badge'),'No status overlays on catalog item art');
assert(!inventory.includes('inventory-equipped-badge'),'No status overlays on inventory art');
assert(inventory.includes('class="equipped-status"'),'Equipped state should be a small label beside the title');
assert(!inventory.includes('✓ OWNED')&&!inventory.includes('IM INVENTAR'),'Inventory already means owned: no redundant ownership badges');
assert(/<app-cosmetic-art\s+\[item\]="item"/.test(catalog)&&/<app-cosmetic-art\s+\[item\]="card\.item"/.test(inventory),
 'Catalog and inventory must use the same thumbnail renderer');
const cosmeticArt=fs.readFileSync('src/app/cosmetic-art.component.ts','utf8');
const cosmeticAssets=fs.readFileSync('src/app/cosmetic-assets.ts','utf8');
assert(/\[class\.panda-art\]="item\.id\s*===\s*'dsai_panda'"/.test(cosmeticArt)&&
 cosmeticAssets.includes('"dsai_panda": "cosmetics/avatars/dsai_panda_avatar.png"'),
 'Panda must resolve to its real image in both views');
console.log('PASS: clean item art; statuses next to titles; inventory-only ownership.');

const newShop=fs.readFileSync('src/app/shop-items.ts','utf8');
assert(!h.includes('class="sidebar-live-courses"')&&!h.includes('sidebar-live-label'),
 'Home sidebar must not duplicate the Lernwelten navigation with LIVE shortcuts');
assert(learningDirectory.includes('(click)="choose(s.id)" [style.--tilecolor]="s.color"'),
 'Subject tiles must open their subject directory');
assert(learningDetail.includes('(click)="trainerRequested.emit(card.trainer.id)">Spielen')&&h.includes('(trainerRequested)="openTrainer($event)"'),
 'Selected subject detail keeps its Spielen button');
const dashViews=fs.readFileSync('src/app/features/dashboard/dashboard-views.ts','utf8'),dashHero=fs.readFileSync('src/app/features/dashboard/dashboard-hero.component.html','utf8');
assert(h.includes('(trainerRequested)="openTrainer($event)"')&&dashViews.includes('trainerRequested.emit(entry.trainer.id)')&&t.includes('resumeEntries(TRAINERS'), 'Only the resume section directly opens saved learning activities');
const bannerCount=((h+dashHero).match(/class="banner-scenery"/g)||[]).length;
assert.equal(bannerCount,3,'Home, shop preview, and public player showcase need full scene-based banners');
for(const banner of ['gold','warning','galaxy','molecule','flow','curve','cloud','solitaire','pink_paradise','parallel_pulse']){
 assert(c.includes('.universe[data-banner="'+banner+'"] .hero:has(.banner-scenery)'),banner+' needs its own full hero design');
 const scene=({pink_paradise:'pink',parallel_pulse:'parallel'})[banner]||banner;
 assert(h.includes('scene-'+scene),banner+' needs actual thematic scenery');
}
const bannerPreviews = [
  'default', 'gold', 'warning', 'galaxy', 'molecule', 'flow', 'curve',
  'cloud', 'solitaire', 'pink_paradise', 'parallel_pulse', 'kenny_volcano',
];
assert(cosmeticArt.includes('<app-cosmetic-banner'), 'Banner cards must use the shared image renderer');
for (const banner of bannerPreviews) {
  assert(fs.existsSync('public/cosmetics/banners/' + banner + '.webp'), banner + ' preview image is missing');
}
assert(catalog.includes('class="store-price"'),'Every offer shows its actual price');
assert(!preview.includes('class="preview-cost"'),'Live preview must not show a duplicate or locked price');
assert(preview.includes('Für {{item.cost | number}} TT kaufen')&&catalog.includes('id="tasty_token"'),
 'Unlocked shop items show the same price with the TastyToken image');
const weber=newShop.split('\n').find(x=>x.includes("id:'dsai_title_weber'"));
const fischer=newShop.split('\n').find(x=>x.includes("id:'title_chaos'"));
const removedCosmetics=['chem_radical','title','chem_reactor','ocean','avatar_atom','avatar_dragon'];
assert(weber.includes("requirement:{metric:'boss',value:100}"),'Professorin Weber requires a perfect DSAI boss');
assert(fischer.includes("requirement:{metric:'boss',value:100}"),'Professor Fischer requires a perfect Chemistry boss');
for(const id of removedCosmetics)assert(!newShop.includes("id:'"+id+"'"),'Removed cosmetic must not exist: '+id);
console.log('Full-scene banner previews, prestige teachers, hidden owned prices and top-left courses verified.');


// Dashboard and learning-world ordering regression checks.
assert(t.includes("get activeSubjects(){return this.orderedSubjects.filter(s=>this.subjectHasTrainer(s.id));}"),
 'Dashboard must derive playable worlds dynamically from registered trainers');
assert(t.includes("const pinned:Record<string,number>={nawi:0,dsai:1,pos:2,mat:3,wmc:4};"),
 'Pinned world priority: Chemverse, Dsaiverse, Sharpverse, then MathsVerse and Webverse');
assert(t.includes('Number(this.subjectHasTrainer(b.id))-Number(this.subjectHasTrainer(a.id))'),
 'Playable worlds must appear ahead of all locked worlds');
assert(!h.includes('*ngFor="let s of activeSubjects"')&&h.includes("(learningRequested)=\"go('subjects')\"")&&dashHero.includes('Lernwelten entdecken'), 'Dashboard links to Lernwelten without repeating its tiles');
assert(learningDirectory.includes('*ngFor="let s of filteredSubjects"'),
 'Full Lernwelten page must preserve locked subjects');
assert(!h.includes('Dein nächster Boss'),
 'Fixed next boss teaser should not appear in the dashboard');
assert(h.includes('[(ngModel)]="achievementSort"') &&
 t.includes("achievementSort:'open'|'done'|'progress'|'reward'|'title'='open'"),
 'Achievements need working configurable sorting');
const chemversePage=fs.readFileSync('public/nawi/test-01/index.html','utf8');
assert(chemversePage.includes('<strong>Chemverse</strong>'),'Chemverse header should use standard casing');
assert(!chemversePage.includes("toast('Achievement:"),'Chemverse should never spam achievement notifications');
for(const path of ['src/app/app.html','src/app/trainer-registry.ts','src/app/shop-items.ts',
 'public/dsai/test-01/index.html','public/dsai/test-01/app.js','public/daily/index.html','public/daily/app.js']){
 assert(!fs.readFileSync(path,'utf8').includes('DSAIVERSE'),
  path+' must display Dsaiverse in consistent title case');
}
console.log('PASS: active dashboard worlds, C# third, achievements sorting, verse names and quiet Chemverse.');

const sharpTeacher=newShop.split('\n').find(x=>x.includes("id:'sharp_title_spermann'"));
const pinkBanner=newShop.split('\n').find(x=>x.includes("id:'sharp_pink'"));
const solitaireBanner=newShop.split('\n').find(x=>x.includes("id:'sharp_solitaire'"));
assert(sharpTeacher?.includes("name:'Professor Spermann'")&&sharpTeacher?.includes("metric:'boss',value:100"),
 'Professor Spermann requires a perfect 1. PA boss run');
assert(pinkBanner?.includes("equip:'pink_paradise'"),'Pink Paradise must be a real purchasable banner');
assert(solitaireBanner?.includes("equip:'solitaire'"),'Solitaire Cascade must be a real purchasable banner');
assert(h.includes('scene-solitaire')&&h.includes('scene-pink'),'Both banners must render in main and live preview');
assert(newShop.includes("id:'g_thread_sparks'")&&newShop.includes("id:'g_pulse_rings'"),
 'Two new VFX must remain available, even though Thread Sparks moves to Sharpverse');

const styles=fs.readFileSync('src/styles.scss','utf8');
assert(styles.includes('.shop-live-stage.universe[data-atm="dots"]::after') &&
 styles.includes('.universe[data-atm="dots"]::after'),
 'Dots & Lines should show a visible layered network on both the account and the live item preview');
assert(newShop.includes("id:'g_dotted_atm'")&&newShop.includes("equip:'dots'"),
 'Dots & Lines must still equip the dots background');
assert(newShop.includes("id:'g_cloud_banner'")&&newShop.includes("level:5"),
 'Cloudy Sky must be moved under Level 10');
