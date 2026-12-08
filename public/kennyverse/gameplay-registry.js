/* Gameplay definitions: only real playable activities, no invented maps or research. */
(function(root){
 'use strict';
 const MISSIONS=Object.freeze([
  Object.freeze({id:'quiz',title:'Forschungsquiz',icon:'⚡'}),
  Object.freeze({id:'boss',title:'Expeditionsboss',icon:'👾'})
 ]);
 const EXPEDITIONS=Object.freeze([Object.freeze({id:'pangea',companionId:'kenny',title:'Pangea',artwork:'../cosmetics/banners/kenny_volcano.webp',description:'Erkunde Kennys Urzeitwelt, sammle Bernstein und finde Ausrüstung für deine Fusionen.',entry:'../#/play/kenny/expeditions?return=kennyverse',tutorial:'../#/play/kenny/expeditions?tutorial=1&return=kennyverse',available:true})]);
 const MODES=new Set(['overview','missions','quiz','boss','expeditions','inventory','labor']);
 function requested(search){const value=new URLSearchParams(search).get('mode');return MODES.has(value)?value:'overview';}
 function navFor(screen,previous='expeditions'){return screen==='quiz'||screen==='boss'||screen==='play'||screen==='result'?'missions':screen==='inventory'?previous:screen==='labor'?'expeditions':screen;}
 function urlFor(mode,href){const url=new URL(href);if(mode==='overview')url.searchParams.delete('mode');else url.searchParams.set('mode',mode);return url.href;}
 root.STUDYVERSE_KENNY_GAMEPLAY={MISSIONS,EXPEDITIONS,requested,navFor,urlFor};
})(window);
