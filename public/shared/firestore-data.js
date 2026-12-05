/* Shared, version-aware Firestore persistence. No automatic migration or billing changes. */
(function(root){
'use strict';
function createCodec() {
  const groups = {
    'state/profile':['nickname','customSubjects','legacyImportedAt'],
    'state/wallet':['xp','tokens','claimedLevels','achievementTokenClaims'],
    'state/inventory':['inventory','shopDropMigrationV1','christmas2026Granted','kennyWonItems','kennySharpRefundedIds'],
    'state/loadout':['equipped'],
    'state/rewards':['rewardSeen','rewardQueue','rewardBatchTotal','rewardBatchPosition','christmas2026PopupSeen'],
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
  function splitSnapshot(snapshot) {
    if(!obj(snapshot)||snapshot.version!==1||!obj(snapshot.profile)||!obj(snapshot.trainers))throw Error('Invalid legacy snapshot');
    const data=canonical(snapshot), p=data.profile, docs=new Map(), used=new Set();
    function add(path,value) {
      if(docs.has(path))throw Error('Duplicate document: '+path);
      const payload=json(value);
      if(bytes(payload)>maxBytes)throw Error('Document requires further segmentation: '+path);
      docs.set(path,payload);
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
    const manifest={schemaVersion:2,sourceVersion:1,hasSeasonMap:used.has('dinoSeasons'),hasTrainerMirror:mirrored,paths:[...docs.keys()].sort()};
    add('state/manifest',manifest);
    return Object.fromEntries([...docs.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0));
  }
  function joinSnapshot(documents) {
    if(!obj(documents)||!own(documents,'state/manifest'))throw Error('Missing manifest');
    const read=path=>{
      if(!own(documents,path)||typeof documents[path]!=='string'||bytes(documents[path])>maxBytes)throw Error('Invalid or missing document: '+path);
      return JSON.parse(documents[path]);
    };
    const m=read('state/manifest');
    if(!obj(m)||m.schemaVersion!==2||m.sourceVersion!==1||!Array.isArray(m.paths)||typeof m.hasSeasonMap!=='boolean'||typeof m.hasTrainerMirror!=='boolean')throw Error('Invalid manifest');
    if(json(Object.keys(documents).filter(k=>k!=='state/manifest').sort())!==json(m.paths))throw Error('Incomplete or unexpected documents');
    const profile=new Map(),trainers=new Map(),mirror=new Map(),seasons=new Map();
    function put(map,key,value) {
      if(typeof key!=='string'||map.has(key))throw Error('Duplicate or invalid key');
      map.set(key,value);
    }
    let envelope;
    for(const path of m.paths){
      const value=read(path);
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
  return {splitSnapshot,joinSnapshot,measure};
}

function createStore(codec) {
  const versions=new Map(), owns=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const canonical=v=>Array.isArray(v)?v.map(canonical):object(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
  const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
  const clone=v=>JSON.parse(JSON.stringify(v));
  const missing=Symbol('missing');
  const same=(a,b)=>a===missing||b===missing?a===b:equal(a,b);
  function mergeChanges(base,local,remote,path='snapshot'){
    if(same(base,local))return remote;
    if(same(local,remote)||same(base,remote))return local;
    if(object(base)&&object(local)&&object(remote)){
      const keys=new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)]);
      const entries=[];
      for(const key of keys){
        const value=mergeChanges(owns(base,key)?base[key]:missing,owns(local,key)?local[key]:missing,owns(remote,key)?remote[key]:missing,path+'.'+key);
        if(value!==missing)entries.push([key,value]);
      }
      return Object.fromEntries(entries);
    }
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
  async function request(ctx,url,method,body){
    check(ctx);
    const response=await ctx.fetcher(url,{headers:{Authorization:'Bearer '+ctx.token,...(body?{'Content-Type':'application/json'}:{})},...(method?{method}:{}),...(body?{body:JSON.stringify(body)}:{})});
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
    if(typeof path!=='string'||! /^(state\/[a-z-]+|(?:learning|seasons)\/id-[A-Za-z0-9_.!~*'()%\-]+|companions\/kenny-2026)$/.test(path))throw Error('Invalid cloud document path');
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
      if(!root){versions.delete(ctx.endpoint);return {root:null,snapshot:null,parts:null};}
      if(version(root)===1){
        if(masked)root=await get(ctx,ctx.endpoint);
        if(version(root)!==1)continue;
        versions.delete(ctx.endpoint);
        return {root,snapshot:parseLegacy(root),parts:null};
      }
      if(root.name!==name||typeof root.updateTime!=='string')throw Error('Invalid cloud root');
      versions.set(ctx.endpoint,2);revision(root);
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
      return {root,snapshot:codec.joinSnapshot(parts),parts};
    }
    throw Error('Concurrent cloud read; reload before saving');
  }
  async function write(ctx,state,snapshot){
    check(ctx);
    if(!state.parts){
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
    return request(ctx,ctx.endpoint.slice(0,ctx.endpoint.indexOf('/documents/users/'))+'/documents:commit','POST',{writes});
  }
  function clear(endpoint){if(endpoint)versions.delete(endpoint);else versions.clear();}
  return {read,write,mergeChanges,clone,clear,codec};
}
const api=createStore(createCodec());
if(typeof module==='object'&&module.exports)module.exports=api;
else root.STUDYVERSE_FIRESTORE_DATA=api;
})(typeof globalThis==='object'?globalThis:this);
