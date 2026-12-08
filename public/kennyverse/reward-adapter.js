/* Single existing shared daily ledger; this adapter owns only Kennyverse presentation/wallet updates. */
(function(root){
 'use strict';
 function create(DAILY,read,write,toast){
 const PROFILE='studyverse_profile_v1';
 function addTT(amount,label){
 const profile=read(PROFILE);
 if(!profile||typeof profile!=="object"){toast("Bitte öffne erst die STUDYVERSE-Homepage und erstelle dein Profil.");return}
 profile.tokens=Math.max(0,Number(profile.tokens)||0)+amount;
 if(amount===100&&label.includes('Expeditionsboss')&&window.STUDYVERSE_NOTIFICATIONS){
   profile.notifications=window.STUDYVERSE_NOTIFICATIONS.add(profile.notifications,{id:'daily-boss:'+DAILY.today(),title:'Expeditionsboss abgeschlossen',detail:'+100 TT',importance:'special',target:'companions',icon:'🏆'});
 }
 profile.activity=[{label:label,date:new Date().toISOString(),amount},...(Array.isArray(profile.activity)?profile.activity:[])].slice(0,30);
 write(PROFILE,profile);
 toast("🪙 +"+amount+" TastyTokens auf deinem STUDYVERSE-Profil!");
}

 function status(){const d=DAILY.get(),quiz=d.quizIds.length;return {quiz,bossPaid:d.bossPaid,remaining:(20-quiz)*10+(d.bossPaid?0:100),quizRemaining:(20-quiz)*10,bossRemaining:d.bossPaid?0:100};}
 return {status,addTT};
 }
 root.STUDYVERSE_KENNY_REWARDS={create};
})(window);
