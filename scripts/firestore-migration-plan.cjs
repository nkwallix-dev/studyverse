'use strict';
// Inactive migration planner; does not execute requests or access production.
const codec=require('./firestore-snapshot-v2.cjs');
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
    if(!doc||doc.name!==root||!doc.fields||typeof doc.fields.profile?.stringValue!=='string'||typeof doc.updateTime!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z$/.test(doc.updateTime))throw Error('Invalid or mismatched legacy document');
    if(!doc.fields.updatedAt?.timestampValue)throw Error('Missing legacy timestamp');
    return doc.fields;
  }
  function planMigration(projectId,uid,legacyDoc){
    const root=rootName(projectId,uid),fields=checkRoot(legacyDoc,root);
    if(own(fields,'schemaVersion'))throw Error('Already versioned: verify existing documents instead of migrating again');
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
    writes.push({update:{name:root,fields:{schemaVersion:{integerValue:'2'}}},updateMask:{fieldPaths:['schemaVersion']},currentDocument:{updateTime:legacyDoc.updateTime}});
    if(writes.length>maxWrites||bytes(JSON.stringify({writes}))>maxRequestBytes)throw Error('Atomic migration budget exceeded; requires segmented staging design');
    return {root,legacyUpdateTime:legacyDoc.updateTime,legacyPayload:fields.profile.stringValue,legacyUpdatedAt:fields.updatedAt.timestampValue,documents,request:{writes}};
  }
  function readVersioned(projectId,uid,rootDoc,childDocs){
    const root=rootName(projectId,uid),fields=checkRoot(rootDoc,root);
    if(fields.schemaVersion?.integerValue!=='2')throw Error('Not a committed v2 account');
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
    if(fields.profile.stringValue!==plan.legacyPayload||fields.updatedAt.timestampValue!==plan.legacyUpdatedAt)throw Error('Legacy recovery baseline changed');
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
  return {planMigration,verifyInitialCommit,readVersioned,exportRecovery};
}
module.exports=createPlanApi(codec);
