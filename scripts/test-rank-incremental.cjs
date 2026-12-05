'use strict';
const assert=require('node:assert/strict');
const {run}=require('./sync-public-levels.cjs');
const base='https://firestore.googleapis.com/v1/projects/studyverse-logins/databases/(default)/documents';
const root='projects/studyverse-logins/databases/(default)/documents/users/test-owner';
const stamp='2026-01-02T03:04:05.000Z';
const user={name:root,fields:{profile:{stringValue:JSON.stringify({profile:{nickname:'Synthetic',xp:110,equipped:{}},trainers:{}})},updatedAt:{timestampValue:stamp}}};
const calls=[];
async function fetcher(url,opts){
 calls.push({url,opts});
 if(url===base+':runQuery'){
  const q=JSON.parse(opts.body).structuredQuery;
  assert.equal(opts.method,'POST');
  assert.equal(q.from[0].collectionId,'users');
  assert.equal(q.where.compositeFilter.filters[0].fieldFilter.value.timestampValue,'2026-01-02T02:54:05.000Z');
  return {ok:true,json:async()=>[{document:user}]};
 }
 if(url===base+'/publicProfiles/test-owner')return {ok:true,json:async()=>({fields:{level:{integerValue:'2'},showcase:{stringValue:'{}'}}})};
 throw Error('Unexpected request: '+url);
}
(async()=>{
 const result=await run({token:'x'.repeat(40),fetcher,since:stamp,readOnly:true});
 assert.equal(result.scanned,1);assert.equal(calls.length,2);
 assert(!calls.some(c=>c.url.includes('/users?pageSize')));
 await assert.rejects(()=>run({token:'x'.repeat(40),fetcher,since:'bad'}),/Invalid rank sync checkpoint/);
 console.log('PASS: incremental rank query; no scheduled full scan');
})().catch(e=>{console.error(e);process.exitCode=1;});
