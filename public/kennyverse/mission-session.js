/* Per-tab transient mission progress, scoped to account and day. No wallet/reward storage. */
(function(root){
 'use strict';
 const KEY='studyverse_kenny_sessions_v1';
 function create({data,pool,scope,storage}){
  let owner=null,sessions={quiz:null,boss:null};
  const byId=new Map(data.map(q=>[q.id,q]));
  function decode(raw,mode){
   if(!raw||!Array.isArray(raw.ids)||raw.ids.length!==20||new Set(raw.ids).size!==20||!Number.isInteger(raw.pos)||raw.pos<0||raw.pos>20||!Number.isInteger(raw.score)||raw.score<0||raw.score>20)return null;
   const questions=raw.ids.map(id=>byId.get(id));
   if(questions.some(q=>!q)||questions.filter(q=>q.subject==='chem').length!==10||questions.filter(q=>q.subject==='dsai'&&q.code).length<3)return null;
   if(mode==='boss'&&questions.some(q=>!root.STUDYVERSE_IS_EXAM_QUESTION?.(q)))return null;
   if(raw.score>raw.pos+(raw.answered?1:0))return null;
   if(raw.pos===20)return {questions,pos:20,score:raw.score,answered:true,picked:-1,options:[]};
   const q=questions[raw.pos],order=raw.order;
   if(!Array.isArray(order)||order.length!==4||new Set(order).size!==4||order.some(i=>!Number.isInteger(i)||i<0||i>3))return null;
   if(raw.answered&&(!Number.isInteger(raw.picked)||raw.picked<0||raw.picked>3))return null;
   return {questions,pos:raw.pos,score:raw.score,answered:raw.answered===true,picked:raw.answered?raw.picked:-1,options:order.map(i=>({label:q.choices[i],correct:i===q.answer}))};
  }
  function ensure(){
   const next=scope();if(owner===next)return false;
   owner=next;sessions={quiz:null,boss:null};
   try{const saved=JSON.parse(storage.getItem(KEY)||'null');if(saved?.owner===owner){for(const mode of ['quiz','boss'])sessions[mode]=decode(saved[mode],mode);}}catch{}
   return true;
  }
  function persist(){
   if(owner!==scope())return;
   const record={owner};
   for(const mode of ['quiz','boss']){
    const s=sessions[mode];if(!s)continue;
    const q=s.questions[s.pos];
    record[mode]={ids:s.questions.map(q=>q.id),pos:s.pos,score:s.score,answered:s.answered,picked:s.picked,order:q?s.options.map(o=>q.choices.findIndex((label,i)=>label===o.label&&(i===q.answer)===o.correct)):[]};
   }
   try{storage.setItem(KEY,JSON.stringify(record));}catch{}
  }
  function refresh(s){if(s.pos<s.questions.length)s.options=pool.shuffledOptions(s.questions[s.pos]);s.answered=false;s.picked=-1;}
  function begin(mode,restart=false){
   ensure();if(mode!=='quiz'&&mode!=='boss')return null;
   if(!restart&&sessions[mode])return sessions[mode];
   const questions=pool.selectPool(mode==='boss');if(questions.length!==20)return null;
   const s={questions,pos:0,score:0,answered:false,picked:-1,options:[]};sessions[mode]=s;refresh(s);persist();return s;
  }
  function get(mode){ensure();return sessions[mode]||null;}
  return {begin,get,refresh,persist,ensure};
 }
 root.STUDYVERSE_KENNY_SESSIONS={create};
})(window);
