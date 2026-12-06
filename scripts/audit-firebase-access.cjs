'use strict';
// Read-only audit. No raw document, identity token, account ID, billing ID or API error body is logged.
// The two POST endpoints below are non-mutating permission and aggregation queries.
const project='studyverse-logins';
const db='projects/'+project+'/databases/(default)';
const firestore='https://firestore.googleapis.com/v1/'+db;
const token=process.env.GCLOUD_ACCESS_TOKEN;
const label=process.env.AUDIT_ACCOUNT;
if(!token||!['deploy','ranks'].includes(label))throw Error('Missing audit credentials or account label');
const permissions=[
 'datastore.entities.get','datastore.entities.list','datastore.entities.create','datastore.entities.update','datastore.entities.delete',
 'datastore.databases.get','datastore.databases.getMetadata','datastore.indexes.list','datastore.indexes.get','datastore.indexes.create','datastore.indexes.update','datastore.indexes.delete',
 'monitoring.timeSeries.list','monitoring.metricDescriptors.get','resourcemanager.projects.get','billing.resourceAssociations.list','firebase.projects.get'
];
async function api(url,body){
 try{
  const response=await fetch(url,{headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
  if(!response.ok){
   let error;try{error=(await response.json()).error;}catch{}
   const reasons=(error?.details||[]).map(d=>d.reason).filter(r=>typeof r==='string'&&/^[A-Z_]{1,60}$/.test(r));
   return {ok:false,status:response.status,errorStatus:typeof error?.status==='string'&&/^[A-Z_]{1,60}$/.test(error.status)?error.status:undefined,reasons:[...new Set(reasons)]};
  }
  return {ok:true,status:response.status,data:await response.json()};
 }catch{return {ok:false,status:'network_or_invalid_response'};}
}
function report(name,value){console.log('AUDIT '+JSON.stringify({account:label,name,...value}));}
async function inspect(name,url,transform,body){
 const r=await api(url,body);
 if(!r.ok){report(name,{status:r.status,errorStatus:r.errorStatus,reasons:r.reasons});return;}
 try{report(name,{status:200,...transform(r.data)});}catch{report(name,{status:'unexpected_response'});}
}
async function indexList(kind,filter){
 let next='',count=0,complete=false;
 for(let i=0;i<10;i++){
  const q=new URLSearchParams({pageSize:'100',...(filter?{filter}:{}),...(next?{pageToken:next}:{})});
  const r=await api(firestore+'/collectionGroups/-/'+kind+'?'+q);
  if(!r.ok){report(kind,{status:r.status,errorStatus:r.errorStatus,reasons:r.reasons});return;}
  if(!Array.isArray(r.data[kind])&&r.data[kind]!==undefined){report(kind,{status:'unexpected_response'});return;}
  count+=(r.data[kind]||[]).length;
  next=r.data.nextPageToken||'';
  if(!next){complete=true;break;}
 }
 report(kind,{status:200,count,complete});
}
async function metric(metricType,gauge=false){
 const end=new Date();end.setUTCHours(0,0,0,0);
 const start=new Date(end.getTime()-7*86400000);
 if(gauge){end.setTime(Date.now()-10*60000);start.setTime(end.getTime()-48*3600000);}
 const params=new URLSearchParams({
  filter:'metric.type = "firestore.googleapis.com/'+metricType+'" AND resource.type = "firestore.googleapis.com/Database" AND resource.labels.database_id = "(default)"',
  'interval.startTime':start.toISOString(),'interval.endTime':end.toISOString(),
  'aggregation.alignmentPeriod':gauge?'3600s':'86400s',
  'aggregation.perSeriesAligner':gauge?'ALIGN_MAX':'ALIGN_SUM',
  'aggregation.crossSeriesReducer':'REDUCE_SUM',view:'FULL',pageSize:'1000'
 });
 await inspect(metricType,'https://monitoring.googleapis.com/v3/projects/'+project+'/timeSeries?'+params,d=>{
  const series=d.timeSeries||[];
  const byTime=new Map();
  for(const s of series)for(const p of s.points||[]){
   const value=Number(p.value?.int64Value??p.value?.doubleValue);
   const date=p.interval?.endTime;
   if(Number.isFinite(value)&&date)byTime.set(date,(byTime.get(date)||0)+value);
  }
  const points=[...byTime.entries()].sort(([a],[b])=>a.localeCompare(b));
  if(!points.length)return {available:false,complete:!d.nextPageToken};
  if(gauge)return {available:true,latestBytes:points.at(-1)[1],observedAt:points.at(-1)[0],complete:!d.nextPageToken};
  return {available:true,period:'7 completed UTC days (not Pacific quota days)',start:start.toISOString(),end:end.toISOString(),daily:points.map(([bucketEnd,count])=>({bucketEnd,count})),max:Math.max(...points.map(p=>p[1])),total:points.reduce((n,p)=>n+p[1],0),complete:!d.nextPageToken};
 });
}
async function run(){
 // Separate permissions so an unsupported permission cannot invalidate all results.
 const results={};
 for(const permission of permissions){
  const payload={permissions:[permission]};
  let r=await api('https://cloudresourcemanager.googleapis.com/v1/projects/'+project+':testIamPermissions',payload);
  if(r.status===400)r=await api('https://cloudresourcemanager.googleapis.com/v3/projects/916949777071:testIamPermissions',payload);
  results[permission]=r.ok?((r.data.permissions||[]).includes(permission)?'granted':'not_returned'):{status:r.status,errorStatus:r.errorStatus,reasons:r.reasons};
 }
 report('projectPermissions',{results});
 await inspect('billing','https://cloudbilling.googleapis.com/v1/projects/'+project+'/billingInfo',d=>({billingEnabled:d.billingEnabled===true,linkedBillingAccount:!!d.billingAccountName}));
 await inspect('database',firestore,d=>({type:d.type||null,edition:d.databaseEdition||null,deleteProtection:d.deleteProtectionState||null}));
 await indexList('indexes');
 await indexList('fields','indexConfig.usesAncestorConfig:false');
 await metric('document/read_ops_count');
 await metric('document/write_ops_count');
 await metric('storage/data_and_index_storage_bytes',true);
 // Count only, limited to 1000 indexed documents. No actual player payload is fetched.
 if(label==='ranks'){
  await inspect('usersCountCapped',firestore+'/documents:runAggregationQuery',d=>{
   const n=d.find(x=>x.result)?.result?.aggregateFields?.count?.integerValue;
   if(n===undefined)throw Error('missing count');
   return {count:Number(n),cap:1000,exact:Number(n)<1000};
  },{structuredAggregationQuery:{structuredQuery:{from:[{collectionId:'users'}],limit:1000},aggregations:[{alias:'count',count:{}}]}});
 }
}
run().catch(()=>{console.error('Audit failed without logging sensitive details');process.exitCode=1;});
