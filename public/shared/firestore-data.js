/* Shared, version-aware Firestore persistence. No automatic migration or billing changes. */
(function(root){
'use strict';
function createCodec() {
  const groups = {
    'state/profile':['nickname','customSubjects','legacyImportedAt'],
    'state/wallet':['xp','tokens','claimedLevels','achievementTokenClaims'],
    'state/inventory':['inventory','shopDropMigrationV1','christmas2026Granted','kennyWonItems','kennySharpRefundedIds'],
    'state/loadout':['equipped'],
    'state/rewards':['rewardSeen','rewardQueue','rewardBatchTotal','rewardBatchPosition','christmas2026PopupSeen','fischerEasterEggUnlocked','fischerEasterEggCompleted','fischerEasterEggHintSeen'],
    'state/activity':['activity'],
    'state/notices':['notifications','notificationOwner','noticeBackfillV1'],
    'companions/kenny-2026':['companions','companionOwnerUid','kennyTutorialSeen'],
    'state/legacy-learning':['chemverseSave']
  };
  const maxBytes=400000;
  const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
  function canonical(v) {
    if(Array.isArray(v))return v.map(canonical);
    if(obj(v))return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));
    if(v===null||typeof v==='string'||typeof v==='boolean'||(typeof v==='number'&&Number.isFinite(v)))return v;
    throw Error('Not a JSON value');
  }
  const json=v=>JSON.stringify(canonical(v));
  const bytes=s=>Array.from(s).reduce((n,c)=>{const x=c.codePointAt(0);return n+(x<=127?1:x<=2047?2:x<=65535?3:4)},0);
  function id(key) {
    const encoded='id-'+encodeURIComponent(key);
    if(bytes(encoded)>1400)throw Error('Document ID exceeds staging limit');
    return encoded;
  }
  const segmentable=path=>path.startsWith('learning/')||path.startsWith('seasons/')||
    path==='companions/kenny-2026'||['state/activity','state/legacy-extra','state/legacy-learning'].includes(path);
  const segmentKey=(path,index)=>'segments/'+id(path)+'-part-'+String(index).padStart(3,'0');
  function chunks(payload){
    const result=[];let start=0,offset=0,size=0;
    for(const c of payload){
      const x=c.codePointAt(0),n=x<=127?1:x<=2047?2:x<=65535?3:4;
      if(size+n>maxBytes){result.push(payload.slice(start,offset));start=offset;size=0;}
      size+=n;offset+=c.length;
    }
    if(offset>start)result.push(payload.slice(start,offset));
    return result;
  }
  function rawPart(documents,path){
    if(!own(documents,path)||typeof documents[path]!=='string'||bytes(documents[path])>maxBytes)throw Error('Invalid or missing document: '+path);
    return documents[path];
  }
  function decodePart(documents,path,manifest){
    const raw=rawPart(documents,path),list=manifest.segments&&own(manifest.segments,path)?manifest.segments[path]:undefined;
    if(list===undefined)return JSON.parse(raw);
    if(!segmentable(path)||!Array.isArray(list)||list.length<2||list.length>98||
      list.some((key,i)=>key!==segmentKey(path,i))||json(JSON.parse(raw))!==json({segmentCount:list.length}))
      throw Error('Invalid segment manifest: '+path);
    return JSON.parse(list.map(key=>rawPart(documents,key)).join(''));
  }
  function splitSnapshot(snapshot) {
    if(!obj(snapshot)||snapshot.version!==1||!obj(snapshot.profile)||!obj(snapshot.trainers))throw Error('Invalid legacy snapshot');
    const data=canonical(snapshot), p=data.profile, docs=new Map(), used=new Set(), segments=new Map();
    function add(path,value) {
      if(docs.has(path))throw Error('Duplicate document: '+path);
      const payload=json(value);
      if(bytes(payload)<=maxBytes){docs.set(path,payload);return;}
      if(!segmentable(path))throw Error('Document requires further segmentation: '+path);
      const pieces=chunks(payload);
      if(pieces.length>98)throw Error('Document budget exceeded');
      const paths=pieces.map((piece,i)=>{
        const key=segmentKey(path,i);
        if(docs.has(key))throw Error('Duplicate segment');
        docs.set(key,piece);return key;
      });
      docs.set(path,json({segmentCount:paths.length}));segments.set(path,paths);
    }
    for(const [path,keys] of Object.entries(groups)){
      const fields=Object.fromEntries(keys.filter(k=>own(p,k)).map(k=>{used.add(k);return [k,p[k]]}));
      if(Object.keys(fields).length)add(path,fields);
    }
    for(const [field,prefix] of [['dinoSeasons','seasons/'],['trainerSaves','learning/']]){
      if(!own(p,field))continue;
      if(!obj(p[field]))continue; // preserve malformed/unrecognized legacy shapes verbatim
      used.add(field);
      const entries=Object.keys(p[field]).sort();
      if(field==='dinoSeasons'){
        for(const key of entries)add(prefix+id(key),{key,value:p[field][key]});
      }
    }
    const mirrored=own(p,'trainerSaves')&&obj(p.trainerSaves);
    const trainerIds=[...new Set([...Object.keys(data.trainers),...(mirrored?Object.keys(p.trainerSaves):[])])].sort();
    for(const key of trainerIds){
      const inTop=own(data.trainers,key),inProfile=mirrored&&own(p.trainerSaves,key);
      const entry={key,inTop,inProfile};
      if(inTop)entry.value=data.trainers[key];
      if(inProfile&&(!inTop||json(p.trainerSaves[key])!==json(entry.value)))entry.profileValue=p.trainerSaves[key];
      add('learning/'+id(key),entry);
    }
    const other=Object.fromEntries(Object.keys(p).filter(k=>!used.has(k)).map(k=>[k,p[k]]));
    if(Object.keys(other).length)add('state/legacy-extra',other);
    const envelope=Object.fromEntries(Object.entries(data).filter(([k])=>k!=='profile'&&k!=='trainers'));
    add('state/envelope',envelope);
    if(docs.size>98)throw Error('Document budget exceeded; requires explicit staging review');
    const manifest={schemaVersion:2,sourceVersion:1,hasSeasonMap:used.has('dinoSeasons'),hasTrainerMirror:mirrored,paths:[...docs.keys()].sort(),...(segments.size?{segments:Object.fromEntries(segments)}:{})};
    add('state/manifest',manifest);
    return Object.fromEntries([...docs.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0));
  }
  function joinSnapshot(documents) {
    if(!obj(documents)||!own(documents,'state/manifest'))throw Error('Missing manifest');
    const m=JSON.parse(rawPart(documents,'state/manifest'));
    if(!obj(m)||m.schemaVersion!==2||m.sourceVersion!==1||!Array.isArray(m.paths)||typeof m.hasSeasonMap!=='boolean'||typeof m.hasTrainerMirror!=='boolean')throw Error('Invalid manifest');
    if(json(Object.keys(documents).filter(k=>k!=='state/manifest').sort())!==json(m.paths))throw Error('Incomplete or unexpected documents');
    const segmentPaths=new Set();
    if(own(m,'segments')){
      if(!obj(m.segments))throw Error('Invalid segment manifest');
      for(const [path,list] of Object.entries(m.segments)){
        if(!m.paths.includes(path)||!Array.isArray(list)||!segmentable(path)||list.length<2||list.some((key,i)=>key!==segmentKey(path,i)||!m.paths.includes(key)||segmentPaths.has(key)))throw Error('Invalid segment manifest: '+path);
        for(const key of list)segmentPaths.add(key);
      }
    }
    const profile=new Map(),trainers=new Map(),mirror=new Map(),seasons=new Map();
    function put(map,key,value) {
      if(typeof key!=='string'||map.has(key))throw Error('Duplicate or invalid key');
      map.set(key,value);
    }
    let envelope;
    for(const path of m.paths){
      if(segmentPaths.has(path))continue;
      const value=decodePart(documents,path,m);
      if(!obj(value))throw Error('Invalid document');
      if(path==='state/envelope')envelope=value;
      else if(path.startsWith('learning/')){
        if(path!=='learning/'+id(value.key)||typeof value.inTop!=='boolean'||typeof value.inProfile!=='boolean'||(!value.inTop&&!value.inProfile))throw Error('Invalid learning document');
        if(value.inTop)put(trainers,value.key,value.value);
        if(value.inProfile)put(mirror,value.key,own(value,'profileValue')?value.profileValue:value.value);
      }else if(path.startsWith('seasons/')){
        if(path!=='seasons/'+id(value.key))throw Error('Invalid season document');
        put(seasons,value.key,value.value);
      }else if(own(groups,path)||path==='state/legacy-extra'){
        for(const [key,field] of Object.entries(value))put(profile,key,field);
      }else throw Error('Unexpected document path');
    }
    if(!obj(envelope)||envelope.version!==1||own(envelope,'profile')||own(envelope,'trainers'))throw Error('Invalid envelope');
    if(m.hasSeasonMap)put(profile,'dinoSeasons',Object.fromEntries(seasons));
    if(m.hasTrainerMirror)put(profile,'trainerSaves',Object.fromEntries(mirror));
    const snapshot={...envelope,profile:Object.fromEntries(profile),trainers:Object.fromEntries(trainers)};
    if(json(splitSnapshot(snapshot))!==json(documents))throw Error('Non-canonical or inconsistent documents');
    return canonical(snapshot);
  }
  function measure(snapshot) {
    const docs=splitSnapshot(snapshot);
    const sizes=Object.fromEntries(Object.entries(docs).map(([k,v])=>[k,bytes(v)]));
    return {legacyJsonBytes:bytes(json(snapshot)),splitPayloadBytes:Object.values(sizes).reduce((a,b)=>a+b,0),documentCount:Object.keys(sizes).length,largestPayloadBytes:Math.max(...Object.values(sizes)),sizes};
  }
  return {splitSnapshot,joinSnapshot,measure,decodePart};
}

function createPlanApi(codec){
  const maxWrites=100,maxRequestBytes=4*1024*1024;
  const bytes=s=>Array.from(s).reduce((n,c)=>{const x=c.codePointAt(0);return n+(x<=127?1:x<=2047?2:x<=65535?3:4)},0);
  const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
  function rootName(projectId,uid){
    if(typeof projectId!=='string'||!/^[a-z][a-z0-9-]{4,62}$/.test(projectId))throw Error('Invalid project ID');
    if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))throw Error('Invalid UID');
    return 'projects/'+projectId+'/databases/(default)/documents/users/'+uid;
  }
  function checkRoot(doc,root){
    if(!doc||doc.name!==root||!doc.fields||typeof doc.updateTime!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/.test(doc.updateTime))throw Error('Invalid or mismatched legacy document');
    if(!doc.fields.updatedAt?.timestampValue)throw Error('Missing legacy timestamp');
    return doc.fields;
  }
  function planMigration(projectId,uid,legacyDoc){
    const root=rootName(projectId,uid),fields=checkRoot(legacyDoc,root);
    if(own(fields,'schemaVersion'))throw Error('Already versioned: verify existing documents instead of migrating again');
    if(typeof fields.profile?.stringValue!=='string')throw Error('Missing legacy snapshot');
    if(Object.keys(fields).some(k=>!['profile','updatedAt'].includes(k)))throw Error('Unexpected root fields: manual review required');
    const snapshot=JSON.parse(fields.profile.stringValue);
    const documents=codec.splitSnapshot(snapshot);
    codec.joinSnapshot(documents);
    const writes=Object.entries(documents).map(([path,payload])=>({
      update:{name:root+'/'+path,fields:{schemaVersion:{integerValue:'2'},payload:{stringValue:payload}}},
      currentDocument:{exists:false}
    }));
    // This must be the same atomic commit as the initial document creation.
    // The marker changes neither the legacy JSON nor its updatedAt.
    writes.push({update:{name:root,fields:{schemaVersion:{integerValue:'2'},revision:{integerValue:'0'}}},updateMask:{fieldPaths:['schemaVersion','revision']},currentDocument:{updateTime:legacyDoc.updateTime}});
    if(writes.length>maxWrites||bytes(JSON.stringify({writes}))>maxRequestBytes)throw Error('Atomic migration budget exceeded; requires segmented staging design');
    return {root,legacyUpdateTime:legacyDoc.updateTime,legacyPayload:fields.profile.stringValue,legacyUpdatedAt:fields.updatedAt.timestampValue,documents,request:{writes}};
  }
  function planNewAccount(projectId,uid,snapshot,now=new Date().toISOString()){
    const root=rootName(projectId,uid),documents=codec.splitSnapshot(snapshot);
    codec.joinSnapshot(documents);
    const writes=Object.entries(documents).map(([path,payload])=>({update:{name:root+'/'+path,fields:{schemaVersion:{integerValue:'2'},payload:{stringValue:payload}}},currentDocument:{exists:false}}));
    writes.push({update:{name:root,fields:{schemaVersion:{integerValue:'2'},revision:{integerValue:'0'},updatedAt:{timestampValue:now}}},currentDocument:{exists:false}});
    if(writes.length>maxWrites||bytes(JSON.stringify({writes}))>maxRequestBytes)throw Error('Atomic migration budget exceeded');
    return {root,documents,request:{writes}};
  }
  function readVersioned(projectId,uid,rootDoc,childDocs){
    const root=rootName(projectId,uid),fields=checkRoot(rootDoc,root);
    if(fields.schemaVersion?.integerValue!=='2'||!/^\d+$/.test(fields.revision?.integerValue||''))throw Error('Not a committed v2 account');
    if(!Array.isArray(childDocs))throw Error('Expected complete child document array');
    const entries=new Map();
    for(const doc of childDocs){
      if(typeof doc?.name!=='string'||!doc.name.startsWith(root+'/')||doc.fields?.schemaVersion?.integerValue!=='2'||typeof doc.fields.payload?.stringValue!=='string')throw Error('Foreign or invalid child document');
      const path=doc.name.slice(root.length+1);
      if(entries.has(path))throw Error('Duplicate child document');
      entries.set(path,doc.fields.payload.stringValue);
    }
    const documents=Object.fromEntries(entries);
    return {documents,snapshot:codec.joinSnapshot(documents)};
  }
  function verifyInitialCommit(projectId,uid,plan,rootDoc,childDocs){
    const root=rootName(projectId,uid);
    if(plan.root!==root)throw Error('Mismatched plan');
    const fields=checkRoot(rootDoc,root);
    if(fields.revision?.integerValue!=='0'||fields.profile?.stringValue!==plan.legacyPayload||fields.updatedAt.timestampValue!==plan.legacyUpdatedAt)throw Error('Legacy recovery baseline changed');
    const result=readVersioned(projectId,uid,rootDoc,childDocs);
    const expected=Object.entries(plan.documents).sort(([a],[b])=>a.localeCompare(b));
    const actual=Object.entries(result.documents).sort(([a],[b])=>a.localeCompare(b));
    if(JSON.stringify(expected)!==JSON.stringify(actual))throw Error('Initial migration readback mismatch');
    return result.snapshot;
  }
  // Recovery is an export of current v2 state, NOT a restoration of stale v1 JSON.
  // An authorized operator must still quiesce writers and perform verified reverse cutover.
  function exportRecovery(projectId,uid,rootDoc,childDocs){
    return JSON.stringify(readVersioned(projectId,uid,rootDoc,childDocs).snapshot);
  }
  // Offline operator recovery plan. Requires a consistent root + children read and
  // a secure export of both the frozen original and the current v2 save first.
  // Client rules intentionally reject this privileged reverse transition.
  function planRollback(projectId,uid,rootDoc,childDocs,now=new Date().toISOString()){
    const root=rootName(projectId,uid),payload=exportRecovery(projectId,uid,rootDoc,childDocs);
    if(bytes(payload)>700000)throw Error('Current v2 state cannot safely fit in legacy schema');
    return {root,legacyBackup:rootDoc.fields.profile?.stringValue??null,currentBackup:payload,
      request:{writes:[{update:{name:root,fields:{profile:{stringValue:payload},updatedAt:{timestampValue:now}}},
        updateMask:{fieldPaths:['profile','updatedAt','schemaVersion','revision']},currentDocument:{updateTime:rootDoc.updateTime}}]}};
  }
  return {planMigration,planNewAccount,verifyInitialCommit,readVersioned,exportRecovery,planRollback};
}

function createStore(codec) {
  const planner=createPlanApi(codec);
  const versions=new Map(), caches=new Map(), owns=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const canonical=v=>Array.isArray(v)?v.map(canonical):object(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
  const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
  const clone=v=>JSON.parse(JSON.stringify(v));
  const missing=Symbol('missing');
  const same=(a,b)=>a===missing||b===missing?a===b:equal(a,b);
  // Only permanent learning receipts are merged monotonically. Currency,
  // active loadouts, drafts and purchase balances are deliberately excluded.
  const learningReceipts=new Set([
    'solved','courseDone','learned','earned','purchased','bookCompleted',
    'descriptorCompleted','writingDone','labDone','missionDone',
    'workshopDone','completedQuestions','completedLessons'
  ]);
  const learningScores=new Set(['xp','bestBoss','maxCombo']);
  function mergeTrainerLearning(remote,local){
    if(!object(remote))return object(local)?clone(local):null;
    if(!object(local))return clone(remote);
    const merged=clone(remote);
    for(const [key,value] of Object.entries(local)){
      if(!owns(merged,key))merged[key]=clone(value);
    }
    for(const key of learningReceipts){
      if(!object(local[key]))continue;
      const values=object(remote[key])?clone(remote[key]):{};
      for(const [id,value] of Object.entries(local[key])){
        const earned=value===true||value===1||
          (key==='earned'&&typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value));
        if(earned&&(values[id]===undefined||values[id]===false||values[id]===0))values[id]=value;
      }
      merged[key]=values;
    }
    for(const key of learningScores){
      const localScore=local[key],remoteScore=remote[key];
      if(typeof localScore==='number'&&Number.isFinite(localScore)&&localScore>=0){
        if(typeof remoteScore!=='number'||!Number.isFinite(remoteScore)||remoteScore<0)
          merged[key]=localScore;
        else merged[key]=Math.max(localScore,remoteScore);
      }
    }
    for(const key of ['done','seen']){
      if(Array.isArray(local[key])&&local[key].every(x=>typeof x==='string')){
        const old=Array.isArray(remote[key])?remote[key].filter(x=>typeof x==='string'):[];
        merged[key]=[...new Set([...old,...local[key]])];
      }
    }
    return merged;
  }
  function mergeChanges(base,local,remote,path='snapshot'){
    // Two devices may complete the SAME question independently, or one stale
    // device may submit an old false/zero. Never regress an earned receipt.
    const trainerPath=/^snapshot\.(?:trainers|profile\.trainerSaves)\.[^.]+\./.test(path);
    if(trainerPath){
      const match=path.match(/\.([^.]+)\.([^.]+)$/);
      if(match&&learningReceipts.has(match[1])&&
         (local===true||remote===true||local===1||remote===1))
        return local===true||remote===true?true:1;
      const score=path.match(/\.([^.]+)$/)?.[1];
      if(learningScores.has(score)&&typeof local==='number'&&typeof remote==='number'&&
         Number.isFinite(local)&&Number.isFinite(remote)&&local>=0&&remote>=0)
        return Math.max(local,remote);
    }
    if(same(base,local))return remote;
    if(same(base,remote))return local;
    if(object(base)&&object(local)&&object(remote)){
      const keys=new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)]);
      const entries=[];
      for(const key of keys){
        const value=mergeChanges(owns(base,key)?base[key]:missing,owns(local,key)?local[key]:missing,owns(remote,key)?remote[key]:missing,path+'.'+key);
        if(value!==missing)entries.push([key,value]);
      }
      return Object.fromEntries(entries);
    }
    // Learning ledgers are monotone: progress earned on two devices must not
    // conflict or regress. Never apply this to global currency or equipment.
    const trainerField=/^snapshot\.(?:trainers|profile\.trainerSaves)\.[^.]+\./.test(path);
    if(trainerField){
      if(typeof local==='boolean'&&typeof remote==='boolean')return local||remote;
      if(typeof local==='number'&&typeof remote==='number'&&Number.isFinite(local)&&Number.isFinite(remote)
        &&/\.(?:xp|bestBoss)$/.test(path))return Math.max(local,remote);
      if(Array.isArray(local)&&Array.isArray(remote)&&local.every(x=>typeof x==='string')&&remote.every(x=>typeof x==='string')
        &&/\.(?:done|seen)$/.test(path))return [...new Set([...remote,...local])];
    }
    if(same(local,remote)&&typeof local!=='number'&&!object(local))return local;
    throw Error('Concurrent cloud change: '+path+'; reload before saving');
  }
  const bytes=s=>new TextEncoder().encode(s).length;
  function rootName(endpoint){
    const u=new URL(endpoint);
    if(u.origin!=='https://firestore.googleapis.com'||!/^\/v1\/projects\/[^/]+\/databases\/\(default\)\/documents\/users\/[^/]+$/.test(u.pathname))throw Error('Invalid Firestore account endpoint');
    return u.pathname.slice(4);
  }
  const metadata='?mask.fieldPaths=schemaVersion&mask.fieldPaths=revision&mask.fieldPaths=updatedAt';
  function version(doc){
    const field=doc?.fields?.schemaVersion;
    if(field===undefined)return 1;
    if(field.integerValue==='2')return 2;
    throw Error('Unsupported cloud schema');
  }
  function revision(doc){
    const v=doc?.fields?.revision?.integerValue;
    if(typeof v!=='string'||!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)>=Number.MAX_SAFE_INTEGER)throw Error('Invalid cloud revision');
    return Number(v);
  }
  function check(ctx){if(!ctx.isCurrent())throw Error('Konto gewechselt');}
  function cached(ctx,root){
    check(ctx);
    const value=caches.get(ctx.endpoint);
    return value&&value.root.updateTime===root.updateTime?clone(value):null;
  }
  function remember(ctx,root,snapshot,parts){
    check(ctx);
    const {schemaVersion,revision,updatedAt}=root.fields||{};
    const state={root:{name:root.name,updateTime:root.updateTime,fields:{schemaVersion,revision,updatedAt}},snapshot,parts};
    caches.set(ctx.endpoint,clone(state));
    return clone(state);
  }
  async function rememberWrite(ctx,root,next,response){
    if(!response.ok)return response;
    caches.delete(ctx.endpoint);
    if(!next)return response;
    let result=null;
    try{result=await response.json();}catch{}
    const updateTime=result?.writeResults?.at(-1)?.updateTime;
    if(typeof updateTime!=='string')return response;
    check(ctx);
    remember(ctx,{name:root.name,updateTime,fields:{schemaVersion:{integerValue:'2'},revision:{integerValue:String(revision(root)+1)},updatedAt:{timestampValue:updateTime}}},codec.joinSnapshot(next),next);
    return response;
  }
  async function request(ctx,url,method,body){
    check(ctx);
    const response=await ctx.fetcher(url,{cache:'no-store',headers:{Authorization:'Bearer '+ctx.token,...(body?{'Content-Type':'application/json'}:{})},...(method?{method}:{}),...(body?{body:JSON.stringify(body)}:{})});
    check(ctx);
    return response;
  }
  async function get(ctx,url,allowMissing=false){
    const r=await request(ctx,url);
    if(allowMissing&&r.status===404)return null;
    if(!r.ok)throw Error('Cloud read failed ('+r.status+')');
    return r.json();
  }
  function parseLegacy(doc){
    if(!doc)return null;
    const raw=doc.fields?.profile?.stringValue;
    if(typeof raw!=='string')throw Error('Missing legacy cloud profile');
    const result=JSON.parse(raw);
    if(!object(result)||!object(result.profile)||!object(result.trainers))throw Error('Invalid legacy cloud profile');
    return result;
  }
  function childPath(path){
    if(typeof path!=='string'||! /^(state\/[a-z-]+|(?:learning|seasons|segments)\/id-[A-Za-z0-9_.!~*'()%\-]*|companions\/kenny-2026)$/.test(path))throw Error('Invalid cloud document path');
    return path.split('/').map(encodeURIComponent).join('/');
  }
  function childPayload(doc,path,name){
    if(doc?.name!==name+'/'+path||doc.fields?.schemaVersion?.integerValue!=='2'||typeof doc.fields?.payload?.stringValue!=='string')throw Error('Missing or invalid cloud part: '+path);
    return doc.fields.payload.stringValue;
  }
  async function read(ctx){
    const name=rootName(ctx.endpoint);
    for(let attempt=0;attempt<4;attempt++){
      const masked=versions.get(ctx.endpoint)===2;
      let root=await get(ctx,ctx.endpoint+(masked?metadata:''),true);
      if(!root){versions.delete(ctx.endpoint);caches.delete(ctx.endpoint);return {root:null,snapshot:null,parts:null};}
      if(version(root)===1){
        if(masked)root=await get(ctx,ctx.endpoint);
        if(version(root)!==1)continue;
        versions.delete(ctx.endpoint);caches.delete(ctx.endpoint);
        return {root,snapshot:parseLegacy(root),parts:null};
      }
      if(root.name!==name||typeof root.updateTime!=='string')throw Error('Invalid cloud root');
      versions.set(ctx.endpoint,2);revision(root);
      const hit=cached(ctx,root);if(hit)return hit;
      caches.delete(ctx.endpoint);
      const manifestPath='state/manifest';
      const manifest=childPayload(await get(ctx,ctx.endpoint+'/'+manifestPath),manifestPath,name);
      const m=JSON.parse(manifest);
      if(m.schemaVersion!==2||!Array.isArray(m.paths)||m.paths.length>99||new Set(m.paths).size!==m.paths.length||m.paths.includes(manifestPath))throw Error('Invalid cloud manifest');
      const entries=[[manifestPath,manifest]];
      for(let i=0;i<m.paths.length;i+=8){
        const paths=m.paths.slice(i,i+8);
        const results=await Promise.all(paths.map(async path=>[path,childPayload(await get(ctx,ctx.endpoint+'/'+childPath(path)),path,name)]));
        entries.push(...results);
      }
      const latest=await get(ctx,ctx.endpoint+metadata);
      if(version(latest)!==2||latest.updateTime!==root.updateTime)continue;
      const parts=Object.fromEntries(entries);
      return remember(ctx,root,codec.joinSnapshot(parts),parts);
    }
    throw Error('Concurrent cloud read; reload before saving');
  }
  function commitUrl(ctx){return ctx.endpoint.slice(0,ctx.endpoint.indexOf('/documents/users/'))+'/documents:commit';}
  function ownerInfo(ctx){const name=rootName(ctx.endpoint),p=name.split('/');return {project:p[1],uid:p.at(-1),base:ctx.endpoint.slice(0,ctx.endpoint.indexOf('/users/'))};}
  function validAccount(snapshot){
    const p=snapshot?.profile;
    return snapshot?.version===1&&object(p)&&object(snapshot.trainers)&&
      typeof p.nickname==='string'&&p.nickname.trim().length>0&&
      Number.isFinite(p.xp)&&p.xp>=0&&Number.isFinite(p.tokens)&&p.tokens>=0&&
      Array.isArray(p.inventory)&&p.inventory.every(x=>typeof x==='string')&&object(p.equipped);
  }
  async function approved(ctx,fresh){
    if(ctx.migrationEnabled!==true)return false;
    const {base,uid}=ownerInfo(ctx);
    const config=await get(ctx,base+'/schemaMigrations/v2',true);
    if(config?.fields?.enabled?.booleanValue!==true)return false;
    if(fresh)return config.fields.allowNew?.booleanValue===true;
    if(config.fields.allowExisting?.booleanValue===true)return true;
    const approval=await get(ctx,base+'/migrationApprovals/'+encodeURIComponent(uid),true);
    return approval?.fields?.approved?.booleanValue===true;
  }
  async function conflict(response){
    if(response.status===409||response.status===412)return true;
    if(response.ok)return false;
    try{const b=await response.json();return ['FAILED_PRECONDITION','ABORTED','ALREADY_EXISTS'].includes(b.error?.status);}
    catch{return false;}
  }
  async function migrateIfAllowed(ctx,state){
    if(!state.root||state.parts||!await approved(ctx,false))return state;
    const {project,uid}=ownerInfo(ctx);
    for(let i=0;i<3;i++){
      if(state.parts)return state;
      if(!state.root||!validAccount(state.snapshot))throw Error('Legacy account requires migration review');
      const plan=planner.planMigration(project,uid,state.root);
      const response=await request(ctx,commitUrl(ctx),'POST',plan.request);
      if(!response.ok){
        if(await conflict(response)){state=await read(ctx);continue;}
        throw Error('Firestore migration failed ('+response.status+')');
      }
      const confirmed=await read(ctx);
      if(!confirmed.parts)throw Error('Migration readback missing');
      if(revision(confirmed.root)===0&&!equal(plan.documents,confirmed.parts))throw Error('Migration readback mismatch');
      return confirmed;
    }
    throw Error('Concurrent migration; reload before saving');
  }
  // Existing Angular screens can use the full compatibility facade. Independent
  // notice operations need only the manifest, notices document and root revision.
  async function readNotice(ctx){
    const name=rootName(ctx.endpoint),path='state/notices',manifestPath='state/manifest';
    for(let attempt=0;attempt<4;attempt++){
      const masked=versions.get(ctx.endpoint)===2;
      let root=await get(ctx,ctx.endpoint+(masked?metadata:''),true);
      if(!root){versions.delete(ctx.endpoint);caches.delete(ctx.endpoint);return {root:null,snapshot:null,parts:null,notice:null};}
      if(version(root)===1){
        if(masked)root=await get(ctx,ctx.endpoint);
        if(version(root)!==1)continue;
        versions.delete(ctx.endpoint);caches.delete(ctx.endpoint);
        return {root,snapshot:parseLegacy(root),parts:null,notice:null};
      }
      if(root.name!==name||typeof root.updateTime!=='string')throw Error('Invalid cloud root');
      versions.set(ctx.endpoint,2);revision(root);
      const hit=cached(ctx,root);
      if(hit)return {root:hit.root,snapshot:null,parts:null,notice:{payload:hit.parts[path]??null,manifest:hit.parts[manifestPath]}};
      caches.delete(ctx.endpoint);
      const manifest=childPayload(await get(ctx,ctx.endpoint+'/'+manifestPath),manifestPath,name);
      const m=JSON.parse(manifest);
      if(m.schemaVersion!==2||!Array.isArray(m.paths)||m.paths.length>99||new Set(m.paths).size!==m.paths.length||m.paths.includes(manifestPath))throw Error('Invalid cloud manifest');
      const payload=m.paths.includes(path)?childPayload(await get(ctx,ctx.endpoint+'/'+path),path,name):null;
      const latest=await get(ctx,ctx.endpoint+metadata);
      if(version(latest)!==2||latest.updateTime!==root.updateTime)continue;
      if(payload!==null&&!object(JSON.parse(payload)))throw Error('Invalid notice document');
      return {root,snapshot:null,parts:null,notice:{payload,manifest}};
    }
    throw Error('Concurrent notice read');
  }
  async function writeNotice(ctx,state,profile){
    if(!state.notice||version(state.root)!==2||state.root.name!==rootName(ctx.endpoint))throw Error('Invalid notice state');
    const {uid}=ownerInfo(ctx);
    if(!object(profile)||Object.keys(profile).some(k=>!['notifications','notificationOwner','noticeBackfillV1'].includes(k))||profile.notificationOwner!==uid||!Array.isArray(profile.notifications))throw Error('Invalid notice payload');
    const path='state/notices',root=state.root.name,notice=state.notice,payload=JSON.stringify(canonical(profile));
    if(bytes(payload)>400000)throw Error('Notice payload too large');
    if(notice.payload===payload)return {ok:true,status:200};
    const writes=[{update:{name:root+'/'+path,fields:{schemaVersion:{integerValue:'2'},payload:{stringValue:payload}}},currentDocument:{exists:notice.payload!==null}}];
    if(notice.payload===null){
      const m=JSON.parse(notice.manifest);m.paths=[...m.paths,path].sort();
      if(m.paths.length>99)throw Error('Manifest budget exceeded');
      writes.push({update:{name:root+'/state/manifest',fields:{schemaVersion:{integerValue:'2'},payload:{stringValue:JSON.stringify(canonical(m))}}},currentDocument:{exists:true}});
    }
    writes.push({update:{name:root,fields:{revision:{integerValue:String(revision(state.root)+1)},updatedAt:{timestampValue:new Date().toISOString()}}},updateMask:{fieldPaths:['revision','updatedAt']},currentDocument:{updateTime:state.root.updateTime}});
    const hit=cached(ctx,state.root);
    let next=null;
    if(hit){
      next={...hit.parts,[path]:payload};
      if(notice.payload===null)next['state/manifest']=writes[1].update.fields.payload.stringValue;
    }
    const response=await request(ctx,commitUrl(ctx),'POST',{writes});
    return rememberWrite(ctx,state.root,next,response);
  }
  async function write(ctx,state,snapshot){
    check(ctx);
    if(!state.parts){
      if(!state.root&&await approved(ctx,true)){
        if(!validAccount(snapshot))throw Error('Invalid new v2 account');
        const {project,uid}=ownerInfo(ctx),plan=planner.planNewAccount(project,uid,snapshot);
        const response=await request(ctx,commitUrl(ctx),'POST',plan.request);
        if(response.ok){
          const confirmed=await read(ctx);
          if(!confirmed.parts||!equal(plan.documents,confirmed.parts))throw Error('New account readback mismatch');
          state.parts=confirmed.parts;
        }
        // Never retry a failed create as a replacement write to another existing account.
        if(!response.ok)throw Error('New v2 account creation failed ('+response.status+')');
        return response;
      }
      if(state.root&&version(state.root)!==1)throw Error('Legacy write forbidden');
      const payload=JSON.stringify(snapshot);
      if(payload.length>700000)throw Error('Cloud-Spielstand zu groß. Exportiere zuerst ein JSON-Backup.');
      const pre=state.root?.updateTime?'&currentDocument.updateTime='+encodeURIComponent(state.root.updateTime):'&currentDocument.exists=false';
      return request(ctx,ctx.endpoint+'?updateMask.fieldPaths=profile&updateMask.fieldPaths=updatedAt'+pre,'PATCH',{fields:{profile:{stringValue:payload},updatedAt:{timestampValue:new Date().toISOString()}}});
    }
    const root=rootName(ctx.endpoint);
    if(state.root?.name!==root||version(state.root)!==2)throw Error('Invalid versioned write state');
    const next=codec.splitSnapshot(snapshot),previous=state.parts,writes=[];
    for(const [path,payload] of Object.entries(next)){
      childPath(path);
      if(previous[path]===payload)continue;
      writes.push({update:{name:root+'/'+path,fields:{schemaVersion:{integerValue:'2'},payload:{stringValue:payload}}},currentDocument:{exists:owns(previous,path)}});
    }
    for(const path of Object.keys(previous))if(!owns(next,path)){
      childPath(path);
      writes.push({delete:root+'/'+path,currentDocument:{exists:true}});
    }
    if(!writes.length)return {ok:true,status:200};
    writes.push({update:{name:root,fields:{revision:{integerValue:String(revision(state.root)+1)},updatedAt:{timestampValue:new Date().toISOString()}}},updateMask:{fieldPaths:['revision','updatedAt']},currentDocument:{updateTime:state.root.updateTime}});
    if(writes.length>100||bytes(JSON.stringify({writes}))>4*1024*1024)throw Error('Atomic cloud update exceeds budget');
    const response=await request(ctx,commitUrl(ctx),'POST',{writes});
    return rememberWrite(ctx,state.root,next,response);
  }
  function clear(endpoint){if(endpoint){versions.delete(endpoint);caches.delete(endpoint);}else{versions.clear();caches.clear();}}
  return {read,write,readNotice,writeNotice,migrateIfAllowed,mergeChanges,mergeTrainerLearning,clone,clear,codec,planner};
}
const api=createStore(createCodec());
if(typeof module==='object'&&module.exports)module.exports=api;
else root.STUDYVERSE_FIRESTORE_DATA=api;
})(typeof globalThis==='object'?globalThis:this);
