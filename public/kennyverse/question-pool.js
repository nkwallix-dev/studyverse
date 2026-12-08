/* Original question selection and answer order, with injected storage adapter. */
(function(root){
 'use strict';
 function create(DATA,read,write){
 const ORDER='studyverse_daily_orders_v1';
 const bySubject={chem:DATA.filter(q=>q.subject==="chem"),dsai:DATA.filter(q=>q.subject==="dsai")};
 function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function selectPool(examOnly=false){
 const eligible=window.STUDYVERSE_IS_EXAM_QUESTION;
 if(examOnly&&typeof eligible!=="function")return [];
 const chemSource=examOnly?bySubject.chem.filter(eligible):bySubject.chem;
 const dsaiSource=examOnly?bySubject.dsai.filter(eligible):bySubject.dsai;
 const chem=shuffle(chemSource).slice(0,10);
 const code=shuffle(dsaiSource.filter(q=>q.code)).slice(0,3);
 const other=shuffle(dsaiSource.filter(q=>!code.includes(q))).slice(0,7);
 if(chem.length!==10||code.length!==3||other.length!==7)return [];
 return shuffle([...chem,...code,...other]);
}
function shuffledOptions(q){
 const last=read(ORDER)||{}, order=shuffle([0,1,2,3]), correct=order.indexOf(q.answer);
 if(last[q.id]===correct){const next=(correct+1+Math.floor(Math.random()*3))%4;[order[correct],order[next]]=[order[next],order[correct]]}
 last[q.id]=order.indexOf(q.answer);write(ORDER,last);
 return order.map(i=>({label:q.choices[i],correct:i===q.answer}));
}

 return {selectPool,shuffledOptions};
 }
 root.STUDYVERSE_KENNY_QUESTIONS={create};
})(window);
