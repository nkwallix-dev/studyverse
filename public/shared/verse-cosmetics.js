/* Shared Studyverse account COSMETICS across all three standalone trainers.
   No rewards or state writes; the equipment lives in studyverse_profile_v1. */
(function(){
'use strict';
const PROFILE_KEY='studyverse_profile_v1';
// Same opt-in engine as Angular. Unmarked trainer surfaces retain their existing CSS.
const surfaceScript=new URL('./theme-surfaces.js',document.currentScript.src);
if(document.head&&!document.querySelector('script[data-sv-engine]')){
 const script=document.createElement('script');script.dataset.svEngine='';script.src=surfaceScript.href;script.defer=true;document.head.appendChild(script);
}
const DEFAULTS={theme:'base',atm:'none',frame:'none',font:'standard',banner:'default',fx:'none'};
const SLOTS=Object.keys(DEFAULTS);
const AVATAR_ROOT = new URL('../cosmetics/avatars/', document.currentScript.src);
const AVATAR_FILES = new Map(Object.entries({
  default: 'default_avatar.png',
  net_professor: 'net_professor_fuxreiter.png',
  web_avatar_bug: 'web_debug_bug.svg',
  maths_avatar_pi: 'maths_pi_fox.svg',
  maths_owl: 'maths_euler_owl.svg',
  avatar_pizza: 'pizza_avatar.png',
  avatar_alien: 'alien_avatar.png',
  avatar_frog: 'laborfish_avatar.png',
  avatar_brain: 'galaxy_brain_avatar.png',
  avatar_crown: 'gold_crown_avatar.png',
  chem_flask: 'chem_flask_avatar.png',
  dsai_bot: 'dsai_bot_avatar.png',
  dsai_panda: 'dsai_panda_avatar.png',
  dsai_spider: 'dsai_spider_avatar.png',
  dsai_python: 'dsai_python_avatar.png',
  sharp_sheep: 'sharp_sheep_avatar.png',
  sharp_scissors: 'sharp_scissors_avatar.png',
  sharp_ram: 'sharp_ram_avatar.png',
  kenny_avatar: 'kenny_blue_avatar.png',
  kenny_avatar_pink: 'kenny_pink_avatar.png',
  kenny_avatar_green: 'kenny_green_avatar.png',
  kenny_avatar_red: 'kenny_red_avatar.png',
  kenny_avatar_zebra: 'kenny_zebra_avatar.png',
  kenny_avatar_reindeer: 'kenny_reindeer_avatar.png',
}));
// Fixed world branding; the account avatar belongs in the profile/topbar only.
const WORLD_BRANDS={
 nawi:'chem_flask',dsai:'dsai_bot',pos:'sharp_sheep',maths:'maths_avatar_pi',wmc:'web_avatar_bug',nscs:'net_professor'
};
const worldPath=new URL('../',document.currentScript.src).pathname;
const world=location.pathname.startsWith(worldPath)?location.pathname.slice(worldPath.length).split('/')[0]:'';
function renderWorldBrand(){
 const file=AVATAR_FILES.get(WORLD_BRANDS[world]);if(!file)return;
 const source=new URL(file,AVATAR_ROOT).href;
 for(const element of document.querySelectorAll('.brand #brandAvatar,.brand .brand-symbol,.brand .brand-icon,.brand .logo')){
   if(element.firstElementChild?.classList.contains('studyverse-verse-brand')&&element.firstElementChild.src===source)continue;
   const image=document.createElement('img');image.className='studyverse-verse-brand';image.src=source;image.alt='';
   element.replaceChildren(image);
 }
}
const LEGACY_AVATARS = new Map(Object.entries({
  '🦊': 'maths_avatar_pi',
  '🦉': 'maths_owl',
  '🧪': 'default',
  '🍕': 'avatar_pizza',
  '👽': 'avatar_alien',
  '🐟': 'avatar_frog',
  '🧠': 'avatar_brain',
  '👑': 'avatar_crown',
  '⚗️': 'chem_flask',
  '🤖': 'dsai_bot',
  '🐼': 'dsai_panda',
  '🕷️': 'dsai_spider',
  '🐍': 'dsai_python',
  '🐑': 'sharp_sheep',
  '✂️': 'sharp_scissors',
  '🐏': 'sharp_ram',
  '🦖': 'kenny_avatar',
  zebra_avatar: 'kenny_avatar_zebra',
  kenny_zebra_avatar: 'kenny_avatar_zebra',
}));
const BANNERS={
 gold:['🏆','✦','🥇'],warning:['⚠️','🧪','⚡'],galaxy:['🪐','✨','🌠'],
 molecule:['⚛️','🔬','✦'],flow:['▣','→','▣'],curve:['📈','✦','📊'],
 cloud:['☁️','☁','☀️'],solitaire:['A♠','K♥','Q♦'],
 pink_paradise:['♥','💗','✦'],parallel_pulse:['♯','⚡','✧'],
 web_pipeline:['</>','⚙','✓'],
 maths_curve:['f′(x)','∿','∂'],maths_integral:['∫','dx','∑']
};
const TITLES={
 title_chaos:'Professor Fischer',title_pizza:'Mozzarella-Magister',title_orbit:'Orbit-Gott',
 title_legend:'Labor-Legende',dsai_title_code:'Snippet-Slayer',
 dsai_title_crisp:'CRISP-DM-Guru',dsai_title_weber:'Professorin Weber',
 dsai_title_boss:'Artificial Legend',sharp_title_thread:'Threadstarter',
 sharp_title_lock:'Lockpicker',sharp_title_spermann:'Professor Spermann',
 web_title_pilhar:'Professor Pilhar',net_title_protocol:'Protokollprofi',
 maths_title_integral:'Integral-Genie',maths_boss_title:'Professor Filipp',christmas_gluhwein_title:'Glühwein Enjoyer',chem_fossil_title:'Fossiler Chemiker'
};
const EFFECTS={
 effects:'🎊',effect_coinrain:'🪙',effect_discoin:'🪩',
 neural_spark:'✧',thread_sparks:'⚡',pulse_rings:'◯',
 web_signal_fx:'⚡',
 maths_chalk_fx:'∂',maths_delta_fx:'Δ'
};
const MATHS_PARTICLES={
 web_signal_fx:['⚡','{ }','↗','✦'],
 maths_chalk_fx:['∂','f′','∫','·','dx','∑'],
 maths_delta_fx:['Δ','∫','Δx','∂','π','∑']
};
let lastBanner='';
let fxTimeout=null;
let lastBurstAt=0;
function readProfile(){
 try{const p=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');return p&&typeof p==='object'&&!Array.isArray(p)?p:null}
 catch{return null}
}
function ensureLayer(cls){
 let node=document.querySelector('.'+cls);
 if(!node){node=document.createElement('div');node.className=cls;node.setAttribute('aria-hidden','true');document.body.appendChild(node)}
 return node;
}
function decorateHeroes(banner){
 const items=BANNERS[banner]||[];
 document.querySelectorAll('.hero').forEach(hero=>{
  let layer=hero.querySelector(':scope > .verse-banner');
  if(!layer){
   layer=document.createElement('div');layer.className='verse-banner';layer.setAttribute('aria-hidden','true');
   hero.appendChild(layer);
  }
  if(layer.dataset.banner===banner)return;
  layer.dataset.banner=banner;
  layer.replaceChildren();
  for(const [i,ch] of items.entries()){
    const span=document.createElement('span');
    span.textContent=ch;
    if(banner==='solitaire')span.classList.add('verse-card');
    span.style.animationDelay=(-1.4*i)+'s';
    layer.appendChild(span);
  }
 });
}
/* The equipped effect is played once for a correct answer, never on page load. */
function playCorrectAnswerFx(){
 const fx=document.body.dataset.fx||'none',symbol=EFFECTS[fx];
 if(!symbol)return;
 const layer=ensureLayer('verse-fx');
 layer.replaceChildren();
 for(let i=0;i<9;i++){
  const part=document.createElement('i');
  part.style.setProperty('--i',i);
  part.style.left=(6+i*11)+'%';
  part.style.top=(14+(i%4)*20)+'%';
  part.textContent=MATHS_PARTICLES[fx]?MATHS_PARTICLES[fx][i%MATHS_PARTICLES[fx].length]:symbol;
  layer.appendChild(part);
 }
 layer.classList.add('is-burst');
 if(fxTimeout!==null)clearTimeout(fxTimeout);
 fxTimeout=setTimeout(()=>{
  fxTimeout=null;layer.classList.remove('is-burst');layer.replaceChildren();
 },1350);
}
function feedbackConfirmsCorrect(){
 return [...document.querySelectorAll('.answer-feedback.good,.feedback.ok,.feedback.right,.feedback')]
  .some(node=>{
   if(node.closest('.verse-fx,.verse-banner'))return false;
   if(node.matches('.answer-feedback.good,.feedback.ok,.feedback.right'))return true;
   const message=(node.textContent||'').trim().toLowerCase();
   return ['✅ richtig','✓ richtig','✅ korrekt','✓ korrekt','✅ erkannt','✅ muster']
    .some(prefix=>message.startsWith(prefix));
  });
}
function triggerIfCorrect(always){
 queueMicrotask(()=>{
  if(!always&&!feedbackConfirmsCorrect())return;
  const now=Date.now();if(now-lastBurstAt<280)return;
  lastBurstAt=now;playCorrectAnswerFx();
 });
}
function candidateAnswerClick(event){
 const element=event.target?.closest?.(
  '[data-answer],[data-bossanswer],[data-lessonanswer],[data-quiz],'+
  '[data-action^="answer:"],[data-action^="boss-answer:"],'+
  '[data-action^="lesson-check:"],[data-action^="practice-answer:"],'+
  '[data-action^="boss:"],[data-action="submit-numeric"],'+
  '[data-action="source:submit"],[data-action="source:self-right"],'+
  '[data-action="source:exam-submit"],[data-action="source:exam-self-right"],'+
  '#nameCheck,#drawCheck,#orbCheck,[data-ez],[data-siede]'
 );
 if(!element||element.disabled)return;
 const action=element.getAttribute('data-action')||'';
 triggerIfCorrect(action==='source:self-right'||action==='source:exam-self-right');
}
function candidateAnswerKey(event){
 if(event.key!=='Enter')return;
 if(!['numericAnswer','nameInput','sourceAnswer'].includes(event.target?.id))return;
 triggerIfCorrect(false);
}
function renderAvatar(element, avatar) {
  const file = AVATAR_FILES.get(LEGACY_AVATARS.get(avatar) ?? avatar);
  if (!file) {
    const fallback = /^[a-z0-9_-]+$/i.test(avatar) ? '🧪' : avatar;
    if (element.textContent !== fallback) element.textContent = fallback;
    return;
  }

  const source = new URL(file, AVATAR_ROOT).href;
  if (element.firstElementChild?.src === source) return;
  const image = document.createElement('img');
  image.className = 'studyverse-verse-avatar';
  image.src = source;
  image.alt = 'Avatar';
  element.replaceChildren(image);
}

function applyEquipment(){
 document.body.classList.add('studyverse-cosmetics');
 const profile=readProfile();
 const equip=profile&&profile.equipped&&typeof profile.equipped==='object'?profile.equipped:{};
 renderWorldBrand();
 for(const slot of SLOTS){
  const value=typeof equip[slot]==='string'&&equip[slot].length>0&&equip[slot].length<80?equip[slot]:DEFAULTS[slot];
  if(document.body.dataset[slot]!==value)document.body.dataset[slot]=value;
 }
 const banner=document.body.dataset.banner||'default';
 ensureLayer('verse-atmosphere');
 decorateHeroes(banner);
 const avatar=typeof equip.avatar==='string'&&equip.avatar?equip.avatar:null;
 if(avatar){
  for(const sel of ['#levelAvatar','#avatar','.profile-link .avatar']){
   document.querySelectorAll(sel).forEach((element) => {if(!element.closest('.brand'))renderAvatar(element, avatar);});
  }
 }
 const title=typeof equip.title==='string'?TITLES[equip.title]:null;
 const topbar=document.querySelector('.topbar');
 if(topbar){
  let tag=topbar.querySelector('.verse-equipped-title');
  if(title){
   if(!tag){tag=document.createElement('span');tag.className='verse-equipped-title';topbar.appendChild(tag)}
   if(tag.textContent!=='🏅 '+title)tag.textContent='🏅 '+title;
  }else if(tag)tag.remove();
 }
}
let scheduled=false;
function schedule(){
 if(scheduled)return;
 scheduled=true;
 requestAnimationFrame(()=>{scheduled=false;applyEquipment()});
}
function init(){
 if(!document.body)return;
 applyEquipment();
 const observer=new MutationObserver(schedule);
 observer.observe(document.body,{subtree:true,childList:true});
 window.addEventListener('storage',event=>{if(event.key===PROFILE_KEY)schedule()});
 window.addEventListener('pageshow',schedule);
 window.addEventListener('focus',schedule);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
 window.addEventListener('studyverse-equipment-change',schedule);
 document.addEventListener('click',candidateAnswerClick,true);
 document.addEventListener('keydown',candidateAnswerKey,true);
 document.addEventListener('studyverse-correct-answer',playCorrectAnswerFx);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
})();
