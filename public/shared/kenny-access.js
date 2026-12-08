/* Standalone bridge; registry snapshot is checked against season-registry.json in CI. */
(function(root){
 'use strict';
 const KEY='studyverse_profile_v1';
 const SEASON={"id":"kenny-2026","season":1,"title":"Kenny","name":"Kenny","companionId":"kenny","artwork":"cosmetics/banners/kenny_volcano.webp","icon":"🌋","startAt":"2026-11-14T00:00:00+01:00","endAt":"2027-01-14T00:00:00+01:00","ruleStrategy":"kenny-feeding","rewardDefinition":"kenny-season-01","mechanics":{"price":300,"thresholds":[0,3,8,15,25],"cashbackRate":0.5},"rules":["Level 5 schaltet Kenny dauerhaft frei.","Weitere Fütterungen bringen 50 % Cashback am Season-Ende.","Gewonnene Cosmetics bleiben erhalten."]};
 const START=Date.parse(SEASON.startAt),END=Date.parse(SEASON.endAt);
 function current(now){
  const time=Number.isFinite(now)?now:Date.now();
  let profile=null;
  try{profile=JSON.parse(localStorage.getItem(KEY)||'null')}catch{}
  const state=profile&&profile.dinoSeasons&&profile.dinoSeasons[SEASON.id];
  const feeds=Number.isSafeInteger(state&&state.feeds)&&state.feeds>=0?state.feeds:0;
  const active=time>=START&&time<END;
  const retained=feeds>=SEASON.mechanics.thresholds.at(-1);
  return {feeds,active,retained,available:active||retained,ended:time>=END};
 }
 root.STUDYVERSE_KENNY_ACCESS={current,
  available:now=>current(now).available,
  retained:now=>current(now).retained};
})(window);
