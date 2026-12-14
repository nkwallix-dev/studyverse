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


// The approved palettes are identical in the app and the standalone verses.
const mainPalette=fs.readFileSync('src/app/app.scss','utf8');
const versePalette=fs.readFileSync('public/shared/verse-cosmetics.css','utf8');
const approved={"hologram":{"bg":"152421","sidebar":"20332E","card":"2D4540","card2":"243B35","border":"527D72","text":"E9FFF7","muted":"B5D9CC","accent":"8CF8D2","accent2":"D1FFF3","glow":"73BEA8"},"frost":{"bg":"080F20","card":"172B43","card2":"101D32","border":"3A5D7E","text":"EDF8FF","muted":"A5C4DA","accent":"A5E8FF","accent2":"E5F7FF","glow":"6E9CB1","sidebar":"101D30"},"blueprint":{"bg":"173B62","card":"2B5B8A","card2":"214B76","border":"6796BF","text":"F1F8FF","muted":"C0D8EF","accent":"8CD5FF","accent2":"FFFFFF","glow":"639FC8","sidebar":"214B77"},"net_theme":{"bg":"10262D","card":"20464F","card2":"18363E","border":"397482","text":"E8FAFC","muted":"A3C9D0","accent":"55DFE5","accent2":"91B8D7","glow":"3D9EA5","sidebar":"183940"},"maths_chalk":{"bg":"11271E","card":"234B36","card2":"1A392A","border":"557B54","text":"F1F5DF","muted":"BACFB5","accent":"B9E77D","accent2":"F0E9B5","glow":"7EA45C","sidebar":"1A3829"},"cosmic":{"bg":"0A0F26","sidebar":"121A3D","card":"1D2755","card2":"151D44","border":"4F63B6","text":"F1F1FF","muted":"A9B6DD","accent":"8D7CFF","accent2":"FF7FD5","glow":"4FCBFF"},"sakura":{"bg":"FCE7F1","card":"FFF3F8","card2":"FEEDF5","border":"E5A9C6","text":"73354F","muted":"7C405D","accent":"C84282","accent2":"EFA0C8","glow":"DA7CA9","sidebar":"F4C9DE"},"pizza":{"bg":"301C13","card":"5B3520","card2":"46291A","border":"95623D","text":"FFF0D5","muted":"E0B999","accent":"FFBD54","accent2":"E86B4B","glow":"B7853D","sidebar":"43271A"},"matrix":{"bg":"031508","card":"103A1C","card2":"0A2812","border":"236B32","text":"E4FFE8","muted":"A2CFA8","accent":"46FF68","accent2":"B6F56A","glow":"2FAD46","sidebar":"082711"},"dsai_neural":{"bg":"19191E","sidebar":"25262E","card":"30323C","card2":"242630","border":"666B83","text":"F4F2FF","muted":"C8C5D8","accent":"C4B5FD","accent2":"F7BF75","glow":"9379CF"},"paper":{"bg":"EFE0C1","card":"FAEED6","card2":"F5E7CC","border":"B79A6D","text":"513A28","muted":"61462F","accent":"934F32","accent2":"B28A4D","glow":"B38264","sidebar":"D9BF94"},"sharp_cutline":{"bg":"111114","card":"292B31","card2":"1D1E23","border":"50515A","text":"F3F4F7","muted":"B4B6C0","accent":"FF4D58","accent2":"C2C7D0","glow":"AC3840","sidebar":"1C1D22"},"lava":{"bg":"210D09","card":"502116","card2":"391710","border":"913D20","text":"FFF1DF","muted":"E4B79B","accent":"FF7730","accent2":"FFD05A","glow":"B15222","sidebar":"39170E"},"dsai_terminal":{"bg":"090B0A","card":"1C211E","card2":"131614","border":"38483E","text":"E0EAE2","muted":"9CAEA1","accent":"79C98C","accent2":"B7D7BF","glow":"52875F","sidebar":"131715"},"neon":{"bg":"170D20","card":"382047","card2":"281734","border":"604173","text":"F3EBFF","muted":"C8B2D7","accent":"B0F744","accent2":"C16AFF","glow":"7AA537","sidebar":"261332"},"sharp_theme":{"bg":"160A28","sidebar":"24103F","card":"34185C","card2":"281246","border":"6F42C7","text":"F7ECFF","muted":"CDB1E8","accent":"B55CFF","accent2":"E08BFF","glow":"9A47F2"}};
for(const [id,p] of Object.entries(approved)){
 const a=c.match(new RegExp('\\.universe\\.universe\\[data-theme="'+id+'"\\]\\{([^}]*)\\}'));
 const v=versePalette.match(new RegExp('body\\.studyverse-cosmetics\\[data-theme="'+id+'"\\]\\{([^}]*)\\}'));
 assert(a&&v,'Missing approved theme '+id);
 for(const [key,value] of Object.entries(p)){
  assert(a[1].includes('--'+key+':#'+value+';'),'App '+id+' '+key);
  assert(v[1].includes('--'+(key==='sidebar'?'side':key)+':#'+value+';'),'Verse '+id+' '+key);
 }
 assert(!v[1].includes('--sidebar:'),'Do not overwrite ChemVerse sidebar width');
}
assert.equal(Object.keys(approved).length,16);
assert(new Set(Object.values(approved).map(p=>p.bg)).size===16);
assert(!mainPalette.includes('.planet-stage')&&!mainPalette.includes('.planet-glow'),'Retired planet styles must not inflate the initial bundle');
assert(c.includes('scene-studyverse-default'),'The standard logo artwork replaces the old planet in every theme');
assert(c.includes(':is([data-banner="none"],[data-banner="default"])'),'Equipped banners remain separate');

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
assert(t.includes('subjectHasTrainer(id:string):boolean{return hasLearningWorld(TRAINERS,id);}')&&t.includes('return orderLearningWorlds(this.subjectsAll,TRAINERS)'), 'Subjects must use the shared registry rule and ordering');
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
assert(!t.includes('get activeSubjects()'),'Obsolete dashboard-only directory getter must be removed');
// Ordering and availability are exercised against the real catalog in test-learning-worlds.cjs.
assert(!h.includes('*ngFor="let s of activeSubjects"')&&h.includes("(learningRequested)=\"go('subjects')\"")&&dashHero.includes('Lernwelten entdecken'), 'Dashboard links to Lernwelten without repeating its tiles');
assert(learningDirectory.includes('*ngFor="let s of filteredSubjects"'),
 'Full Lernwelten page must preserve locked subjects');
assert(!h.includes('Dein nächster Boss'),
 'Fixed next boss teaser should not appear in the dashboard');
assert(h.includes('[(ngModel)]="achievementSort"') &&
 t.includes("achievementSort:'open'|'done'|'progress'|'reward'|'title'='open'"),
 'Achievements need working configurable sorting');
const chemversePage=fs.readFileSync('public/nawi/test-01/index.html','utf8');
assert(chemversePage.includes('<strong>ChemVerse</strong>'),'ChemVerse header should use standard casing');
assert(!chemversePage.includes("toast('Achievement:"),'ChemVerse should never spam achievement notifications');
for(const path of ['src/app/app.html','src/app/trainer-registry.ts','src/app/shop-items.ts',
 'public/dsai/test-01/index.html','public/dsai/test-01/app.js','public/daily/index.html','public/daily/app.js']){
 assert(!fs.readFileSync(path,'utf8').includes('DSAIVERSE'),
  path+' must display DsaiVerse in consistent title case');
}
console.log('PASS: active dashboard worlds, C# third, achievements sorting, verse names and quiet ChemVerse.');

const sharpTeacher=newShop.split('\n').find(x=>x.includes("id:'sharp_title_spermann'"));
const pinkBanner=newShop.split('\n').find(x=>x.includes("id:'sharp_pink'"));
const solitaireBanner=newShop.split('\n').find(x=>x.includes("id:'sharp_solitaire'"));
assert(sharpTeacher?.includes("name:'Professor Spermann'")&&sharpTeacher?.includes("metric:'boss',value:100"),
 'Professor Spermann requires a perfect 1. PA boss run');
assert(pinkBanner?.includes("equip:'pink_paradise'"),'Pink Paradise must be a real purchasable banner');
assert(solitaireBanner?.includes("equip:'solitaire'"),'Solitaire Cascade must be a real purchasable banner');
assert(h.includes('scene-solitaire')&&h.includes('scene-pink'),'Both banners must render in main and live preview');
assert(newShop.includes("id:'g_thread_sparks'")&&newShop.includes("id:'g_pulse_rings'"),
 'Two new VFX must remain available, even though Thread Sparks moves to SharpVerse');

const styles=fs.readFileSync('src/styles.scss','utf8');
assert(styles.includes('.shop-live-stage.universe[data-atm="dots"]::after') &&
 styles.includes('.universe[data-atm="dots"]::after'),
 'Dots & Lines should show a visible layered network on both the account and the live item preview');
assert(newShop.includes("id:'g_dotted_atm'")&&newShop.includes("equip:'dots'"),
 'Dots & Lines must still equip the dots background');
assert(newShop.includes("id:'g_cloud_banner'")&&newShop.includes("level:5"),
 'Cloudy Sky must be moved under Level 10');
