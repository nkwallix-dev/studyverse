'use strict';
// Inactive Phase 0 migration codec. Pure JSON only; never performs database I/O.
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
module.exports=createCodec();
