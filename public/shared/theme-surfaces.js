/* Compatibility entry for Angular and standalone trainers; source lives in theme-engine/. */
(function(root){
 'use strict';
 if(typeof module==='object'&&module.exports){module.exports=require('./theme-engine/index.js').api;return;}
 if(root.StudyverseThemeSurfaces||root.__studyverseSurfaceLoading)return;
 const url=new URL('./theme-engine/index.js',document.currentScript.src);
 const css=new URL('./themes/razor-syntax.css',url);
 const link=document.createElement('link');link.rel='stylesheet';link.href=css.href;document.head.appendChild(link);
 root.__studyverseSurfaceLoading=import(url.href).then(({api})=>{
  root.StudyverseThemeSurfaces=api;api.install(document);
 }).catch(error=>{delete root.__studyverseSurfaceLoading;console.error('Theme renderer unavailable; retaining legacy styles',error);});
})(typeof globalThis==='object'?globalThis:this);
