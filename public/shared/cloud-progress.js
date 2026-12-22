/*
 * Lightweight cloud upload for standalone Chemverse, Dsaiverse, Sharpverse, MathsVerse and daily arena.
 * On every local game save we mirror the WHOLE account snapshot, including the
 * pending trainer bridge. The Angular home page later applies XP deltas once.
 * Credentials are Firebase session tokens, never the user's six-digit PIN.
 */
(function(){
  'use strict';
  const SESSION='studyverse_cloud_session_v1';
  const PROFILE='studyverse_profile_v1';
  const BRIDGE='studyverse_trainer_launch_v2';
  const DAILY='studyverse_shared_daily_v1';
  const TRAINERS={'nawi-test-01':'chemverse_niklas_v1','nawi-test-02':'chemverse_test02_v1','dsai-test-01':'dsai_studyverse_v1','pos-pa-01':'sharpverse_pa01_v1','maths-hw-02':'mathsverse_hw02_v1','maths-sa-01':'mathsverse_sa01_v1','wmc-pa-01':'webverse_pa01_v1','nscs-smue-02':'netverse_smue02_v1','bwm-test-02':'bwmverse_test02_v1'};
  const script=document.currentScript;
  const configUrl=new URL('../cloud-config.json',script&&script.src?script.src:document.baseURI).href;
  const fetchConfig=()=>fetch(configUrl,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
  let configPromise=fetchConfig();
  async function cloudConfig(){let config=await configPromise;if(!config?.apiKey||!config.projectId){configPromise=fetchConfig();config=await configPromise;}return config;}
  // Determine the current registered trainer from its actual folder, without
  // a separate per-world sync implementation. WebVerse has an inline hydrator.
  const path=typeof location==='object'?location.pathname:'';
  const siteRoot=new URL('../',script&&script.src?script.src:document.baseURI).pathname;
  const relative=path.startsWith(siteRoot)?path.slice(siteRoot.length).replace(/\/index\.html$/,'').replace(/\/$/,''):'';
  const activeTrainer=Object.keys(TRAINERS).find(id=>id.replace(/^([^-]+)-/,'$1/')===relative)||null;
  const autoHydrate=activeTrainer&&activeTrainer!=='wmc-pa-01';
  const OWNER='studyverse_trainer_owner_v1';
  let trainerReady=!autoHydrate||!localStorage.getItem(SESSION),pendingSave=false,bootstrapRunning=false;
  let timer=null,chain=Promise.resolve();
  function parse(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
  function obj(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
  let lastCloudStatus=trainerReady?'loaded':'loading',lastCloudError='';
  function renderCloudStatus(){
    if(!autoHydrate||typeof document.querySelector!=='function')return;
    if(document.querySelector('.webverse-cloud-status'))return;
    const host=document.querySelector('footer,.topbar .top-actions,.topbar');
    if(!host)return;
    let label=document.querySelector('[data-sv-cloud-status]');
    if(!label){
      label=document.createElement('span');
      label.dataset.svCloudStatus='1';
      label.style.cssText='font-size:11px;line-height:1.3;margin-inline:8px;white-space:nowrap;color:inherit;opacity:.85';
      host.append(label);
    }
    const names={loading:'☁ Synchronisierung läuft',saving:'☁ Synchronisierung läuft',
      loaded:'☁ Cloud geladen',saved:'☁ Online gespeichert',
      'load-error':'⚠ Cloud-Laden fehlgeschlagen','error':'⚠ Synchronisierung fehlgeschlagen',
      offline:'⚠ Offline – lokal gespeichert'};
    label.textContent=names[lastCloudStatus]||'☁ Cloud';
    label.title=lastCloudError.slice(0,180);
  }
  function notice(status,error){
    lastCloudStatus=status;lastCloudError=error?String(error):'';
    renderCloudStatus();
    if(typeof CustomEvent==='function'&&typeof document?.dispatchEvent==='function')
      document.dispatchEvent(new CustomEvent('studyverse-cloud-sync',{detail:{status,error:lastCloudError}}));
  }
  function ownerIsCurrent(uid){
    const owner=parse(OWNER),profile=parse(PROFILE);
    if(owner?.uid&&owner.uid!==uid)return false;
    return owner?.uid===uid||profile?.notificationOwner===uid||profile?.companionOwnerUid===uid;
  }
  const knowledgeKeys=['solved','courseDone','learned','earned','bookCompleted',
    'descriptorCompleted','labDone','writingDone','missionDone','workshopDone','completedQuestions','completedLessons'];
  function academicProgress(save){
    if(!obj(save))return false;
    if((Number(save.xp)||0)>0||(Number(save.bestBoss)||0)>0)return true;
    return knowledgeKeys.some(k=>obj(save[k])&&Object.values(save[k]).some(Boolean));
  }
  function gainedKnowledge(before,after){
    if(!obj(after))return false;
    if((Number(after.xp)||0)>(Number(before?.xp)||0)||
       (Number(after.bestBoss)||0)>(Number(before?.bestBoss)||0))return true;
    if(knowledgeKeys.some(k=>obj(after[k])&&Object.entries(after[k]).some(([id,value])=>
       !!value&&!before?.[k]?.[id])))return true;
    return ['done','seen'].some(k=>Array.isArray(after[k])&&
       after[k].some(id=>!Array.isArray(before?.[k])||!before[k].includes(id)));
  }
  async function authToken(config){
    let session=parse(SESSION);
    if(!session?.refreshToken||!session?.uid)return null;
    if(session.expiresAt>Date.now()+60000&&session.idToken)return {session,token:session.idToken};
    const reply=await fetch('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(config.apiKey),{
      method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({grant_type:'refresh_token',refresh_token:session.refreshToken})
    });
    const data=await reply.json();
    if(!reply.ok||!data.id_token)throw Error(data.error?.message||'Cloud session expired');
    const latest=parse(SESSION);
    if(latest?.uid!==session.uid)throw Error('Konto gewechselt');
    if(latest.refreshToken!==session.refreshToken){if(latest.idToken&&latest.expiresAt>Date.now()+60000)return {session:latest,token:latest.idToken};throw Error('Sitzung hat sich geändert');}
    session={...session,idToken:data.id_token,refreshToken:data.refresh_token||session.refreshToken,
      expiresAt:Date.now()+Math.max(60,Number(data.expires_in)||3600)*1000};
    localStorage.setItem(SESSION,JSON.stringify(session));
    return {session,token:session.idToken};
  }
  function snapshot(){
    const profile=parse(PROFILE);if(!obj(profile))return null;
    const trainers=obj(profile.trainerSaves)?{...profile.trainerSaves}:{};
    for(const [id,key] of Object.entries(TRAINERS)){
      const saved=parse(key);if(obj(saved))trainers[id]=saved;
    }
    const data={version:1,profile:{...profile,trainerSaves:trainers},trainers};
    const daily=parse(DAILY);if(daily!==null)data.daily=daily;
    const bridge=parse(BRIDGE);if(obj(bridge))data.bridge=bridge;
    return data;
  }
  // Captured before trainer scripts mutate their local saves. Never reuse another UID's baseline.
  let baselineOwner=parse(SESSION)?.uid, baseline=snapshot();
  function store(){const api=window.STUDYVERSE_FIRESTORE_DATA;if(!api)throw Error('Cloud-Datenzugriff nicht geladen. Bitte neu laden.');return api;}
  function context(endpoint,authenticated){return {endpoint,token:authenticated.token,fetcher:fetch,isCurrent:()=>parse(SESSION)?.uid===authenticated.session.uid};}
  async function upload(){
    const config=await cloudConfig();
    if(!config||!config.apiKey||!config.projectId)return;
    const authenticated=await authToken(config);
    if(!authenticated)return;
    if(baselineOwner!==authenticated.session.uid){store().clear();throw Error('Konto gewechselt. Bitte Seite neu laden.');}
    const data=snapshot();if(!data)return;
    const endpoint='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(config.projectId)
      +'/databases/(default)/documents/users/'+encodeURIComponent(authenticated.session.uid);
    const api=store(),ctx=context(endpoint,authenticated);
    for(let attempt=0;attempt<4;attempt++){
      const state=await api.read(ctx),remote=state.snapshot;
      let outgoing=data;
      // Legacy accounts also need a three-way merge. Never replace another
      // device's newer trainer progress with an unchanged local snapshot.
      if(remote){
        if(!baseline||baselineOwner!==authenticated.session.uid)throw Error('Konto nicht abgeglichen');
        const base=api.clone(baseline),local=api.clone(data);
        for(const key of ['notifications','notificationOwner']){
          if(Object.hasOwn(remote.profile,key)){base.profile[key]=remote.profile[key];local.profile[key]=remote.profile[key];}
          else{delete base.profile[key];delete local.profile[key];}
        }
        outgoing=api.mergeChanges(base,local,remote);
      }
      const model=window.STUDYVERSE_NOTIFICATIONS;
      if(model){outgoing.profile.notifications=model.merge(remote?.profile?.notifications,data.profile.notificationOwner===authenticated.session.uid?data.profile.notifications:[]);outgoing.profile.notificationOwner=authenticated.session.uid;if(!state.parts)model.fit(outgoing);}
      else if(remote?.profile?.notifications)outgoing.profile.notifications=remote.profile.notifications;
      if(parse(SESSION)?.uid!==authenticated.session.uid)return;
      const reply=await api.write(ctx,state,outgoing);
      if(reply.status===409||reply.status===412)continue;
      if(!reply.ok)throw Error('Cloud upload failed: '+reply.status);
      baselineOwner=authenticated.session.uid;baseline=api.clone(data);
      notice('saved');
      return;
    }
    throw Error('Concurrent cloud update');
  }
  // Standalone learning worlds can restore the authenticated account's own
  // trainer state before showing progress. Only this UID's Firestore document.
  window.studyverseCloudReadTrainer=async function(id){
    if(!Object.hasOwn(TRAINERS,id))return null;
    const config=await cloudConfig();
    if(!config?.apiKey||!config.projectId)throw Error('Cloud-Konfiguration fehlt');
    const authenticated=await authToken(config);
    if(!authenticated)throw Error('Nicht angemeldet');
    if(baselineOwner!==authenticated.session.uid)throw Error('Konto gewechselt. Bitte neu laden.');
    const endpoint='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(config.projectId)
      +'/databases/(default)/documents/users/'+encodeURIComponent(authenticated.session.uid);
    const api=store(),state=await api.read(context(endpoint,authenticated));
    if(parse(SESSION)?.uid!==authenticated.session.uid)throw Error('Konto gewechselt');
    const top=state.snapshot?.trainers?.[id],mirror=state.snapshot?.profile?.trainerSaves?.[id];
    // Align the merge baseline to the account's actual trainer values.
    // Previously saved local progress can then be added without overwriting
    // other devices, including accounts still using legacy Firestore storage.
    if(baseline){
      if(!obj(baseline.trainers))baseline.trainers={};
      if(obj(top))baseline.trainers[id]=api.clone(top);
      else delete baseline.trainers[id];
      if(!obj(baseline.profile.trainerSaves))baseline.profile.trainerSaves={};
      if(obj(mirror))baseline.profile.trainerSaves[id]=api.clone(mirror);
      else delete baseline.profile.trainerSaves[id];
    }
    return obj(top)?api.clone(top):obj(mirror)?api.clone(mirror):null;
  };
  window.studyverseCloudNoticeSync=function(write=false){
    const owner=parse(SESSION)?.uid;
    if(!owner)return Promise.resolve([]);
    const task=chain.catch(()=>{}).then(async()=>{
      const config=await cloudConfig();
      if(!config?.apiKey||!config.projectId)throw Error('Cloud nicht verfügbar');
      const authenticated=await authToken(config);
      if(!authenticated||authenticated.session.uid!==owner)throw Error('Konto gewechselt');
      const endpoint='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(config.projectId)
        +'/databases/(default)/documents/users/'+encodeURIComponent(owner);
      const model=window.STUDYVERSE_NOTIFICATIONS;
      if(!model)throw Error('Benachrichtigungsmodell nicht geladen');
      const api=store(),ctx=context(endpoint,authenticated);
      for(let attempt=0;attempt<4;attempt++){
        const state=await api.readNotice(ctx),remote=state.snapshot;
        if((!state.notice&&!obj(remote?.profile))||!state.root?.updateTime)throw Error('Ungültiger Cloud-Spielstand');
        if(parse(SESSION)?.uid!==owner)throw Error('Konto gewechselt');
        const local=parse(PROFILE);
        if(!obj(local)||(local.notificationOwner&&local.notificationOwner!==owner))throw Error('Lokales Konto nicht abgeglichen');
        // Hydrate unowned legacy caches from the verified account, never upload their unknown-owner notices.
        const profile=state.notice?JSON.parse(state.notice.payload||'{}'):remote.profile;
        const previous=model.merge(profile.notifications);
        const merged=model.merge(previous,local.notificationOwner===owner?local.notifications:[]);
        const changed=profile.notificationOwner!==owner||JSON.stringify(previous)!==JSON.stringify(merged);
        profile.notifications=merged;
        profile.notificationOwner=owner;
        if(!write||!changed)return merged;
        if(!state.notice)model.fit(remote);
        const saved=state.notice?await api.writeNotice(ctx,state,profile):await api.write(ctx,state,remote);
        if(saved.status===409||saved.status===412)continue;
        if(!saved.ok){
          const failure=await saved.json().catch(()=>({}));
          if(['FAILED_PRECONDITION','ABORTED','ALREADY_EXISTS'].includes(failure.error?.status))continue;
          throw Error('Gelesen-Status konnte nicht gespeichert werden ('+saved.status+')');
        }
        return profile.notifications;
      }
      throw Error('Gleichzeitige Cloud-Änderung. Bitte erneut versuchen.');
    });
    chain=task.catch(()=>{});
    return task;
  };
  function flush(){
    if(timer!==null){clearTimeout(timer);timer=null;}
    if(!localStorage.getItem(SESSION))return;
    if(!trainerReady){pendingSave=true;return;}
    chain=chain.catch(()=>{}).then(upload).catch(e=>{
      console.warn('Studyverse cloud:',e);
      notice('error',e);
    });
  }
  window.studyverseCloudTouch=function(){
    if(!localStorage.getItem(SESSION))return;
    if(!trainerReady){pendingSave=true;return;}
    if(typeof navigator==='object'&&navigator.onLine===false){pendingSave=true;notice('offline');return;}
    notice('saving');
    if(timer!==null)clearTimeout(timer);
    timer=setTimeout(flush,1100);
  };
  async function hydrateStandalone(){
    if(!autoHydrate||bootstrapRunning||trainerReady||!localStorage.getItem(SESSION))return;
    bootstrapRunning=true;
    notice('loading');
    try{
      const uid=parse(SESSION)?.uid;
      if(!uid)throw Error('Keine gültige Konto-ID');
      const key=TRAINERS[activeTrainer],before=parse(key);
      // Cross-account caches remain local until explicitly imported; they may
      // never be silently written to another authenticated Firestore account.
      if(academicProgress(before)&&!ownerIsCurrent(uid))
        throw Error('Lokaler Lernstand ist keinem bestätigten Cloudkonto zugeordnet');
      const remote=await window.studyverseCloudReadTrainer(activeTrainer);
      if(parse(SESSION)?.uid!==uid)throw Error('Konto gewechselt');
      const api=store();
      const latest=parse(key);
      const merged=api.mergeTrainerLearning(remote,latest);
      const pending=parse(BRIDGE);
      if(obj(merged)&&obj(latest)&&obj(pending)&&pending.id===activeTrainer&&
         pending.saveKey===key&&typeof latest.coins==='number')
        merged.coins=latest.coins;
      const old=JSON.stringify(latest),next=JSON.stringify(merged);
      if(obj(merged)){
        localStorage.setItem(key,next);
        const profile=parse(PROFILE);
        if(obj(profile)){
          profile.trainerSaves={...(obj(profile.trainerSaves)?profile.trainerSaves:{}),[activeTrainer]:merged};
          localStorage.setItem(PROFILE,JSON.stringify(profile));
        }
        // Already-earned XP from another device must not pass through the
        // returning-trainer bridge as newly earned XP.
        if(obj(pending)&&pending.id===activeTrainer&&pending.saveKey===key&&typeof remote?.xp==='number'){
          pending.xp=Math.max(Number(pending.xp)||0,remote.xp);
          localStorage.setItem(BRIDGE,JSON.stringify(pending));
        }
      }
      localStorage.setItem(OWNER,JSON.stringify({uid}));
      trainerReady=true;
      const uploadNeeded=gainedKnowledge(remote,merged);
      const reloadNeeded=gainedKnowledge(latest,merged);
      notice('loaded');
      if(uploadNeeded||pendingSave){pendingSave=false;window.studyverseCloudTouch();}
      // Never reload merely because coins, theme or drafts differ.
      if(obj(remote)&&reloadNeeded&&old!==next&&typeof location==='object'&&typeof location.reload==='function')
        location.reload();
    }catch(error){
      console.warn('Studyverse trainer hydration:',error);
      notice('load-error',error);
      // Fail closed: never upload an unhydrated/stale local snapshot.
      trainerReady=false;
    }finally{bootstrapRunning=false;}
  }
  if(autoHydrate&&localStorage.getItem(SESSION)){
    // Scripts that follow this shared module initialize normally; their
    // pending saves are buffered until the authenticated cloud read completes.
    void hydrateStandalone();
    if(typeof window.addEventListener==='function'){
      window.addEventListener('online',()=>{if(!trainerReady)void hydrateStandalone();else if(pendingSave){pendingSave=false;window.studyverseCloudTouch();}});
      window.addEventListener('offline',()=>notice('offline'));
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&timer!==null)flush()});
  document.addEventListener('DOMContentLoaded',renderCloudStatus);
})();
