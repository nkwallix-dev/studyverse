// Explicit Angular roles live in templates. Standalone trainers render their UI
// from HTML strings, so this adapter marks only audited decorative surface classes.
// No question options, correctness feedback, graphs, code editors, game canvas,
// banners, dialogs with safety/status content or layout scrollers are eligible.
const generic='.panel,.stat,.mode-card,.lesson-card,.topic-card,.question-card,.challenge-card,.boss-card,.lab-card,.tip-card,.writing-card,.info-card';
const routes=[
 [/\/nawi\/test-01\//,generic+',.structure-card,.course-panel'],
 [/\/nawi\/test-02\//,generic+',.card-button'],
 [/\/dsai\/test-01\//,generic],
 [/\/pos\/pa-01\//,generic],
 [/\/maths\/sa-01\//,generic+',.source-task,.source-detail,.source-exam-card'],
 [/\/wmc\/pa-01\//,generic+',.card,.mode'],
 [/\/nscs\/smue-02\//,generic+',.card,.mode'],
 [/\/kennyverse\//,'.stat,.kenny-group-screen .card,.kenny-result-screen .card,.kenny-question-card']
];
const status='.correct,.incorrect,.right,.wrong,.good,.bad,.error,.success,.answer,.answer-feedback,.feedback,.option,.selected-answer,[role="alert"],[role="status"],canvas,svg,pre,code,.graph-card,.kenny-stage,.verse-banner,.verse-fx';
export const trainerChrome='.track,.mini-progress,.progress-track,.challenge-progress,.source-progress,.kenny-progress-track,.friend-showcase-track,.companion-hub-scroll,.skill-tree-viewport,.notification-list,.friend-showcase-courses,.locker-picker,.store-detail,.store-grid,.academy-examples,.cheat-examples,#pages,#main,.workspace,.rail-button,.store-tabs button,.store-filters summary,.companion-actions button,.companion-enter,.kenny-feed-btn,.kenny-style-btn,.friend-profile-button,.notification-actions button,.notification-toolbar button,.notification-finish,.sidebar button[data-nav],.sidebar button[data-page],.sidebar button[data-view],.tabs button';
export function createSurfaceAdapter(doc){
 const route=routes.find(([re])=>re.test(doc.defaultView.location.pathname));
 const selector=route?.[1]||'';
 const marked=new Set();
 const root=()=>doc.body?.matches('.studyverse-cosmetics,.sv-kenny-theme')?doc.body:null;
 function eligible(el){return !!root()&&!!selector&&el.matches(selector)&&!el.closest(status)&&!el.matches('[aria-live]');}
 function reconcile(){
  if(!selector||!root())return;
  for(const el of marked)if(!el.isConnected||!eligible(el)){
   if(el.dataset.svAdapter==='trainer'){el.removeAttribute('data-sv-role');el.removeAttribute('data-sv-adapter');}
   marked.delete(el);
  }
  for(const el of root().querySelectorAll(selector))if(eligible(el)&&!el.hasAttribute('data-sv-role')){
   el.dataset.svRole='card';el.dataset.svAdapter='trainer';marked.add(el);
  }
 }
 return {selector,reconcile,affects(el){return !!selector&&(el.matches(selector+' ,[data-sv-adapter]')||!!el.querySelector(selector));},disconnect(){for(const el of marked){el.removeAttribute('data-sv-role');el.removeAttribute('data-sv-adapter');}marked.clear();}};
}
