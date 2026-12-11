import {resolve,roles,themes} from './theme-registry.js';
import {contour,geometries} from './geometry.js';
import {renderMaterial} from './materials.js';
import {renderFrame} from './frame-renderer.js';
import {chromeRules} from './chrome.js';
import {createSurfaceAdapter,trainerChrome} from './surface-adapters.js';
 function contextFor(el){
  // A miniature is a complete context even if it has no theme/frame attribute.
  // Never search beyond the nearest context for an individual slot.
  return el.closest('[data-sv-context],.universe,body.studyverse-cosmetics,body.sv-kenny-theme')||el.ownerDocument.body;
 }
 const ns='http://www.w3.org/2000/svg';
 const marker='[data-sv-surface]';
 const autoMarker='[data-sv-role]';
 const chromeSelector=trainerChrome+',.btn,button.primary,a.primary,.locker-action,.navigation button,.progress-track,.tiny-track,.profile-xp-value,progress,.locker-picker,.ux-content-scroll,.all-subjects,.item-grid,.store-grid,.friends-list,.subject-test-list,.store-detail,.notification-list,.rail-button,.chips button';
 function themeContext(el){return resolve(contextFor(el)?.dataset.theme,'none');}
 function activeDesign(el){const ids=themeContext(el);return ids.theme.material!=='palette'?ids.themeId:'';}
 function reconcile(doc){
  for(const el of doc.querySelectorAll('[data-sv-chrome]'))if(!el.matches(chromeSelector)){el.removeAttribute('data-sv-chrome');el.removeAttribute('data-sv-razor-chrome');}
  for(const el of doc.querySelectorAll('[data-sv-auto]:not([data-sv-role])')){el.removeAttribute('data-sv-auto');el.removeAttribute('data-sv-surface');el.removeAttribute('data-sv-design');}
  for(const el of doc.querySelectorAll(autoMarker)){
   const enabled=activeDesign(el);
   if(enabled) { if(el.dataset.svDesign!==enabled)el.dataset.svDesign=enabled;
   if(!el.hasAttribute('data-sv-auto')){
    el.dataset.svAuto='';el.dataset.svSurface=el.dataset.svRole;
   }}else if(el.hasAttribute('data-sv-auto')){
    el.removeAttribute('data-sv-auto');el.removeAttribute('data-sv-surface');el.removeAttribute('data-sv-design');
   }
  }
  for(const el of doc.querySelectorAll(chromeSelector)){
   const id=el.closest('.answer-feedback,.feedback,.correct,.incorrect,.option,.choice,[role="alert"],[role="status"]')?'':activeDesign(el);
   if(id){if(el.dataset.svChrome!==id)el.dataset.svChrome=id;}else el.removeAttribute('data-sv-chrome');
   el.toggleAttribute('data-sv-razor-chrome',id==='sharp_cutline');
  }
 }
 let serial=0;
 const installations=new WeakMap();
 export function install(doc){
  if(!doc||!doc.defaultView||!doc.documentElement)return null;
  if(installations.has(doc))return installations.get(doc);
  const win=doc.defaultView;
  const active=new Map();
  const adapter=createSurfaceAdapter(doc);
  let pending=0,stopped=false;
  const schedule=()=>{if(!stopped&&!pending)pending=win.requestAnimationFrame(refresh);};
  const resize=new win.ResizeObserver(schedule);
  const style=doc.createElement('style');
  style.dataset.svSurfaceStyles='';
  style.textContent=`
   [data-sv-rendered]{position:relative;isolation:isolate;background:none;border-color:transparent;box-shadow:none}
   [data-sv-rendered]>svg[data-sv-layer]{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:-1;display:block}
   [data-sv-rendered]>svg[data-sv-layer] *{pointer-events:none}
   @media(forced-colors:active){[data-sv-rendered]{border-color:CanvasText}[data-sv-rendered]>svg[data-sv-layer]{visibility:hidden}}
  `;
  doc.head.appendChild(style);
  const chromeStyle=doc.createElement('style');chromeStyle.dataset.svChromeStyles='';chromeStyle.textContent=chromeRules(themes);doc.head.appendChild(chromeStyle);
  function node(tag,attrs={},parent){
   const el=doc.createElementNS(ns,tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
   if(parent)parent.appendChild(el);
   return el;
  }
  function detach(el,state){
   resize.unobserve(el);state.svg.remove();el.removeAttribute('data-sv-rendered');active.delete(el);
  }
  function paint(el,state){
   const ctx=contextFor(el);
   const ids=resolve(el.dataset.svTheme??ctx?.dataset.theme,el.dataset.svFrame??el.dataset.frame??ctx?.dataset.frame);
   const geometry=geometries.includes(el.dataset.svGeometry)?el.dataset.svGeometry:ids.theme.geometry;
   const w=el.clientWidth,h=el.clientHeight;
   if(!w||!h)return;
   const css=win.getComputedStyle(ctx||el);
   const base=ids.themeId==='base';
   // Base or unknown preview must not inherit another preview's palette.
   const token=(key,fallback)=>ids.theme.palette?.[key.slice(2)]??(base?fallback:(css.getPropertyValue(key).trim()||fallback));
   const material=el.dataset.svSurface==='frame-thumbnail'?'#20253f':token('--card','#151b30');
   const accent=token('--accent','#ac90ff'),edge=token('--border','#52617f');
   const signature=JSON.stringify([w,h,ids.themeId,ids.frameId,geometry,material,accent,edge]);
   if(signature===state.signature)return;
   state.signature=signature;
   const svg=state.svg;svg.replaceChildren();
   svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
   svg.dataset.svTheme=ids.themeId;svg.dataset.svFrame=ids.frameId;svg.dataset.svGeometry=geometry;
   const path=(inset=0)=>contour(w,h,geometry,ids.theme.radius,ids.theme.cut,inset);
   const line=(d,stroke,width=1,extra={},parent=svg)=>node('path',{d,fill:'none',stroke,'stroke-width':width,'stroke-linejoin':'round',...extra},parent);
   const defs=node('defs',{},svg);
   const drawing={ids,svg,defs,state,w,h,path,line,node,geometry,material,accent,edge};
   renderMaterial(drawing);renderFrame(drawing);
  }
  function refresh(){
   pending=0;if(stopped)return;
   adapter.reconcile();reconcile(doc);
   for(const [el,state] of active)if(!el.isConnected||!roles.includes(el.dataset.svSurface))detach(el,state);
   for(const el of doc.querySelectorAll(marker)){
    if(!roles.includes(el.dataset.svSurface))continue;
    let state=active.get(el);
    if(!state){
     const svg=node('svg',{'data-sv-layer':'','aria-hidden':'true',focusable:'false'});
     state={svg,id:'sv-surface-'+(++serial),signature:''};active.set(el,state);
     el.prepend(svg);el.dataset.svRendered='';resize.observe(el);
    }else if(state.svg.parentNode!==el){el.prepend(state.svg);state.signature='';}
    paint(el,state);
   }
  }
  const containsSurface=n=>n.nodeType===1&&(n.matches(marker+','+autoMarker+','+chromeSelector)||n.querySelector(marker+','+autoMarker+','+chromeSelector)||adapter.affects(n));
  const mutation=new win.MutationObserver(records=>{
   for(const record of records){
    if(record.type==='attributes'){
     if(record.attributeName==='class'&&!adapter.affects(record.target)&&!record.target.matches(chromeSelector+', [data-sv-chrome]'))continue;
     schedule();return;
    }
    if(record.target.nodeType===1&&record.target.closest('svg[data-sv-layer]'))continue;
    if([...record.addedNodes,...record.removedNodes].some(containsSurface)){schedule();return;}
   }
  });
  mutation.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','role','aria-live','data-theme','data-frame','data-sv-theme','data-sv-frame','data-sv-context','data-sv-surface','data-sv-geometry','data-sv-role']});
  win.addEventListener('pageshow',schedule);schedule();
  const installation=Object.freeze({refresh:schedule,disconnect(){stopped=true;if(pending)win.cancelAnimationFrame(pending);mutation.disconnect();resize.disconnect();adapter.disconnect();win.removeEventListener('pageshow',schedule);for(const [el,state] of active)detach(el,state);style.remove();chromeStyle.remove();
   for(const el of doc.querySelectorAll('[data-sv-auto]')){el.removeAttribute('data-sv-auto');el.removeAttribute('data-sv-surface');el.removeAttribute('data-sv-design');}
   for(const el of doc.querySelectorAll('[data-sv-chrome],[data-sv-razor-chrome]')){el.removeAttribute('data-sv-chrome');el.removeAttribute('data-sv-razor-chrome');}
   installations.delete(doc);}});
  installations.set(doc,installation);return installation;
 }
