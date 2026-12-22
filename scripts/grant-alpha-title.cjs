#!/usr/bin/env node
'use strict';
/* One-time ADMIN grant, UID verified against Firebase Authentication email.
 * Never grant by a mutable nickname, never update private XP/TT or inventory.
 * Safe to rerun: preserves existing exclusiveItems, exits if already granted.
 */
const PROJECT='studyverse-logins';
const LOGIN_EMAIL='duschendieb07@accounts.studyverse.example.com';
const TITLE='exclusive_title_subject_creator';
const token=process.env.GCLOUD_ACCESS_TOKEN;
const endpoint='https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/publicProfiles/';
async function request(url,method='GET',body){
 const res=await fetch(url,{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},
   ...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
 if(!res.ok){
   // Only log structural error codes, never Firebase UIDs, emails or document payloads.
   const data=await res.json().catch(()=>({}));
   const status=String(data?.error?.status||'').match(/^[A-Z_]{3,70}$/)?.[0]||'UNSPECIFIED';
   const message=String(data?.error?.message||'');
   const code=message.match(/^[A-Z][A-Z0-9_]{2,69}$/)?.[0]||'REDACTED';
   throw Error('Admin '+method+' failed, HTTP '+res.status+' ('+new URL(url).hostname+'), status='+status+', code='+code);
 }
 return res.json();
}
async function run(){
 if(!token||token.length<30)throw Error('Missing short-lived GitHub OIDC admin token');
 // Email is the actual Firebase Auth login identifier, NOT the profile nickname.
 let auth;
 try{
   auth=await request('https://identitytoolkit.googleapis.com/v1/projects/'+PROJECT+'/accounts:lookup',
     'POST',{email:[LOGIN_EMAIL]});
 }catch(error){
   // Identity Toolkit has two admin lookup REST routes. Older Firebase Auth
   // projects may only accept the legacy route with explicit targetProjectId.
   if(!/HTTP 400 \(identitytoolkit.googleapis.com\)/.test(String(error)))throw error;
   auth=await request('https://identitytoolkit.googleapis.com/v1/accounts:lookup',
     'POST',{email:[LOGIN_EMAIL],targetProjectId:PROJECT});
 }
 if(!Array.isArray(auth.users)||auth.users.length!==1||
    auth.users[0].email?.toLowerCase()!==LOGIN_EMAIL||auth.users[0].disabled===true||
    !/^[A-Za-z0-9_-]{6,160}$/.test(auth.users[0].localId||''))
   throw Error('Verified active account lookup was not unique; grant cancelled');
 const uid=auth.users[0].localId, url=endpoint+encodeURIComponent(uid);
 const profile=await request(url);
 if(!profile.name?.endsWith('/'+uid)||!profile.updateTime)
   throw Error('Public profile missing or invalid; grant cancelled');
 const values=profile.fields?.exclusiveItems?.arrayValue?.values||[];
 if(!Array.isArray(values)||values.some(v=>typeof v.stringValue!=='string'))
   throw Error('Unrecognized entitlement shape; grant cancelled');
 const ids=[...new Set(values.map(v=>v.stringValue))];
 if(ids.includes(TITLE)){console.log('Subject-creator exclusive title: already granted; no write required');return;}
 ids.push(TITLE);
 await request(url+'?updateMask.fieldPaths=exclusiveItems&currentDocument.updateTime='+encodeURIComponent(profile.updateTime),
   'PATCH',{fields:{exclusiveItems:{arrayValue:{values:ids.map(stringValue=>({stringValue}))}}}});
 // Admin-managed public profile field; client owners cannot self-issue this item.
 console.log('Subject-creator exclusive title: GRANTED to exactly one Firebase-authenticated account');
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={run};
