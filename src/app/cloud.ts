import { assessmentPercent, validateAssessment } from './features/learning/assessment-progress.mjs';
import type { AssessmentSummary } from './features/learning/assessment-progress.mjs';
import { notices } from './notifications';
import { mergeCompanions } from './features/dinoverse/equipment/companion-equipment.model';
/**
 * Studyverse cloud accounts (Firebase Authentication + Firestore REST).
 * No user PINs, private keys, or passwords are stored in this repository or in Firestore.
 * The published Firebase WEB apiKey is a public project identifier, not an admin credential.
 */
export const CLOUD_SESSION_KEY='studyverse_cloud_session_v1';
export const CLOUD_DAILY_KEY='studyverse_shared_daily_v1';
export interface CloudSnapshot{
  version:number;
  profile:Record<string,unknown>;
  trainers:Record<string,Record<string,unknown>>;
  daily?:unknown;
  bridge?:unknown;
}
export interface PublicCourseProgress {id:string;done:number;total:number;percent:number;assessment?:AssessmentSummary}
export interface PublicShowcase {
  theme:string;frame:string;banner:string;font:string;atm:string;fx:string;
  courses:PublicCourseProgress[];
  dino?:{id:string;level:number};
}
export interface PublicPlayer {
  uid:string;nickname:string;avatar:string;title:string;level:number|null;showcase:PublicShowcase;
}
// Keep the canonical inventory ID while honoring the existing 20-character public field.
const REINDEER_AVATAR='kenny_avatar_reindeer';
const PUBLIC_REINDEER_AVATAR='kenny_reindeer';
export function encodePublicAvatar(avatar:string):string{
  return avatar===REINDEER_AVATAR?PUBLIC_REINDEER_AVATAR:avatar;
}
export function decodePublicAvatar(avatar:string):string{
  if(avatar===PUBLIC_REINDEER_AVATAR||avatar===REINDEER_AVATAR)return REINDEER_AVATAR;
  return avatar.length<=20&&!/[\u0000-\u001f\u007f]/.test(avatar)?avatar||'🧪':'🧪';
}
export const emptyPublicShowcase=():PublicShowcase=>({
  theme:'base',frame:'none',banner:'default',font:'standard',atm:'none',fx:'none',courses:[]
});
/** Only equipped cosmetics and aggregated assessment counts are public, never a private save. */
export function parsePublicShowcase(text:string|undefined):PublicShowcase {
  const fallback=emptyPublicShowcase();
  if(typeof text!=='string'||text.length>3000)return fallback;
  let raw:unknown;
  try{raw=JSON.parse(text);}catch{return fallback;}
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return fallback;
  const data=raw as Record<string,unknown>;
  const style=(key:keyof Omit<PublicShowcase,'courses'>,defaultValue:string):string=>{
    const value=data[key];
    return typeof value==='string'&&/^[a-z0-9_-]{1,40}$/.test(value)?value:defaultValue;
  };
  const courses:Array<PublicCourseProgress>=[];
  const seen=new Set<string>();
  if(Array.isArray(data['courses']))for(const entry of data['courses'].slice(0,24)){
    if(!entry||typeof entry!=='object'||Array.isArray(entry))continue;
    const c=entry as Record<string,unknown>,id=c['id'],done=c['done'],total=c['total'];
    if(typeof id!=='string'||!/^[a-z0-9_-]{1,64}$/.test(id)||seen.has(id)||
      typeof done!=='number'||!Number.isInteger(done)||done<0||
      typeof total!=='number'||!Number.isInteger(total)||total<1||total>200||done>total)continue;
    seen.add(id);
    const assessment=validateAssessment(id,done,total,c['assessment']);
    courses.push({id,done,total,percent:assessment?assessmentPercent(done,total,assessment.tasksDone,assessment.tasksTotal,assessment.boss):done===total?100:Math.min(99,Math.round(100*done/total)),...(assessment?{assessment}:{})});
  }
  const rawDino=data['dino'];
  const dino=rawDino&&typeof rawDino==='object'&&!Array.isArray(rawDino)
    ?rawDino as Record<string,unknown>:null;
  const safeDino=dino?.['id']==='kenny-2026'&&Number.isInteger(dino['level'])&&
    Number(dino['level'])>=1&&Number(dino['level'])<=5
    ?{id:'kenny-2026',level:Number(dino['level'])}:undefined;
  return {
    theme:style('theme',fallback.theme),frame:style('frame',fallback.frame),
    banner:style('banner',fallback.banner),font:style('font',fallback.font),
    atm:style('atm',fallback.atm),fx:style('fx',fallback.fx),courses,
    ...(safeDino?{dino:safeDino}:{})
  };
}
type PublicTitleFields={
  title?:{stringValue?:string};selectedTitle?:{stringValue?:string};moderatorTitle?:{stringValue?:string};
  exclusiveItems?:{arrayValue?:{values?:Array<{stringValue?:string}>}};
};
const isCheaterTitle=(value:string)=>value.trim().toLowerCase()==='cheater';
const SUBJECT_CREATOR_TITLE='Macht sich seine eigenen Fächer';
const isSubjectCreatorTitle=(value:string)=>value.trim().toLocaleLowerCase('de')===SUBJECT_CREATOR_TITLE.toLocaleLowerCase('de');
export function hasExclusiveSubjectCreatorTitle(fields:PublicTitleFields|undefined):boolean{
  return fields?.exclusiveItems?.arrayValue?.values?.some(v=>v.stringValue==='exclusive_title_subject_creator')===true;
}
/** Legacy admin title and the new admin-only entitlement both grant the item. */
export function hasExclusiveCheaterTitle(fields:PublicTitleFields|undefined):boolean{
  return isCheaterTitle(fields?.title?.stringValue||'')||
    isCheaterTitle(fields?.moderatorTitle?.stringValue||'')||
    fields?.exclusiveItems?.arrayValue?.values?.some(v=>v.stringValue==='exclusive_title_cheater')===true;
}
export function visiblePublicTitle(fields:PublicTitleFields|undefined):string{
  const selected=fields?.selectedTitle?.stringValue||'';
  const moderator=fields?.moderatorTitle?.stringValue||'';
  const legacy=fields?.title?.stringValue||'';
  if(moderator&&!isCheaterTitle(moderator))return moderator;
  if(selected){
    if(isCheaterTitle(selected)&&!hasExclusiveCheaterTitle(fields))return 'Weltenentdecker';
    if(isSubjectCreatorTitle(selected)&&!hasExclusiveSubjectCreatorTitle(fields))return 'Weltenentdecker';
    return selected;
  }
  return legacy&&!isCheaterTitle(legacy)&&!isSubjectCreatorTitle(legacy)?legacy:'Weltenentdecker';
}
/** Moderator-controlled notice. No client can write or choose who gets one. */
export interface AccountNotice {id:string;kind:'fairplay-warning'}

interface CloudConfig{apiKey:string;projectId:string;migrationV2?:boolean}
export interface CloudSession{uid:string;username:string;idToken:string;refreshToken:string;expiresAt:number}
interface AuthResult{localId:string;idToken:string;refreshToken:string;expiresIn:string}
interface FirestoreDocument{updateTime?:string;fields?:{profile?:{stringValue?:string}}}
interface CloudReadState {root:FirestoreDocument|null;snapshot:CloudSnapshot|null;parts:Record<string,string>|null;notice?:{payload:string|null;manifest:string}|null}
interface CloudStoreContext {endpoint:string;token:string;fetcher:typeof fetchCloud;isCurrent:()=>boolean;migrationEnabled?:boolean}
interface CloudDataStore {
  read(ctx:CloudStoreContext):Promise<CloudReadState>;
  readNotice(ctx:CloudStoreContext):Promise<CloudReadState>;
  writeNotice(ctx:CloudStoreContext,state:CloudReadState,profile:Record<string,unknown>):Promise<Response>;
  migrateIfAllowed(ctx:CloudStoreContext,state:CloudReadState):Promise<CloudReadState>;
  write(ctx:CloudStoreContext,state:CloudReadState,snapshot:CloudSnapshot):Promise<Response>;
  mergeChanges(base:CloudSnapshot,local:CloudSnapshot,remote:CloudSnapshot):CloudSnapshot;
  clone(snapshot:CloudSnapshot):CloudSnapshot;
  clear(endpoint?:string):void;
}
function cloudDataStore():CloudDataStore {
  const store=(globalThis as unknown as {STUDYVERSE_FIRESTORE_DATA?:CloudDataStore}).STUDYVERSE_FIRESTORE_DATA;
  if(!store)throw Error('Cloud-Datenzugriff nicht geladen. Bitte neu laden.');
  return store;
}
async function fetchCloud(url:string,init:RequestInit={},timeoutMs=16000):Promise<Response>{
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),timeoutMs);
  try{return await fetch(url,{...init,signal:controller.signal});}
  catch(error){
    if(controller.signal.aborted)throw Error('CLOUD_TIMEOUT');
    throw error;
  }finally{clearTimeout(timeout);}
}
const SESSION_KEY=CLOUD_SESSION_KEY;
function parseJson<T>(value:string|null):T|null{try{return value?JSON.parse(value) as T:null}catch{return null}}
function usernameOk(value:string){return /^[a-z0-9][a-z0-9_-]{2,19}$/.test(value);}
function publicUsername(name:string){return name.trim().toLowerCase();}
function loginEmail(name:string){return name+'@accounts.studyverse.example.com';}
export function cloudError(error:unknown):string{
  const raw=error instanceof Error?error.message:String(error);
  if(/EMAIL_EXISTS/.test(raw))return 'Benutzername schon vergeben. Versuch einen anderen.';
  if(/CREDENTIAL_TOO_OLD_LOGIN_AGAIN|REQUIRES_RECENT_LOGIN/.test(raw))return 'Bitte erneut anmelden und die Änderung nochmal versuchen.';
  if(/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(raw))return 'Benutzername oder PIN stimmt nicht.';
  if(/WEAK_PASSWORD|PASSWORD_DOES_NOT_MEET_REQUIREMENTS/.test(raw))return 'Die PIN erfüllt die Passwortregeln des Projekts nicht.';
  if(/TOO_MANY_ATTEMPTS|TOO_MANY_REQUESTS/.test(raw))return 'Zu viele Versuche. Versuch es später nochmal.';
  if(/OPERATION_NOT_ALLOWED/.test(raw))return 'Firebase Authentication → Anmeldemethode → E-Mail/Passwort aktivieren. Danach erneut versuchen.';
  if(/PERMISSION_DENIED|Missing or insufficient permissions|403/.test(raw))return 'Firestore-Zugriff blockiert. Bitte die Besitzer-Regeln veröffentlichen.';
  if(/CLOUD_TIMEOUT|AbortError/i.test(raw))return 'Firebase antwortet nicht rechtzeitig. Bitte Internet und Browser-Erweiterungen prüfen. Möglicherweise wurde der Account bereits erstellt.';
  if(/Failed to fetch|NetworkError|network/i.test(raw))return 'Keine Verbindung zur Cloud. Bitte Internet prüfen.';
  return raw.length>190?raw.slice(0,190)+'…':raw;
}
/** Public directory needs moderation. A client-side filter is only a first layer.
 * Restrict obvious offensive/impersonating display names but never rely on
 * this filter to establish server-authoritative scores. */
export function isAllowedNickname(value:string):boolean{
  const name=value.trim();
  if(name.length<2||name.length>24||/[\u0000-\u001f\u007f]/.test(name))return false;
  if(!/^[\p{L}\p{N} _.-]+$/u.test(name))return false;
  const normalized=name.normalize('NFKD').toLowerCase()
    .replace(/[4@]/g,'a').replace(/3/g,'e').replace(/[1!|]/g,'i')
    .replace(/0/g,'o').replace(/9/g,'g').replace(/[^a-z]/g,'');
  if(/n(?:i)?gg(?:a|e|er|ers)/.test(normalized))return false;
  if(/^(admin|administrator|moderator|support|studyverse)$/.test(normalized))return false;
  return true;
}
export class StudyverseCloud{
  private config:CloudConfig|null=null;
  session:CloudSession|null=null;
  get configured(){return this.config!==null;}
  async initialize():Promise<void>{
    try{
      const response=await fetch(new URL('cloud-config.json',document.baseURI).href,{cache:'no-store'});
      if(!response.ok)return;
      const raw=await response.json() as Partial<CloudConfig>;
      if(typeof raw.apiKey!=='string'||raw.apiKey.length<15||typeof raw.projectId!=='string'||!/^[a-z][a-z0-9-]{4,60}$/.test(raw.projectId))return;
      this.config={apiKey:raw.apiKey,projectId:raw.projectId,migrationV2:raw.migrationV2===true};
    }catch{return;}
    const saved=parseJson<CloudSession>(localStorage.getItem(SESSION_KEY));
    if(!saved||!saved.uid||!saved.refreshToken||!saved.username)return;
    this.session=saved;
    try{await this.token();}
    catch(e){
      // Invalid/revoked token means a fresh login is needed. Network errors keep the local session.
      if(/INVALID_REFRESH_TOKEN|TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_GRANT|PROJECT_NUMBER_MISMATCH/.test(String(e)))this.signOut();
      else throw e;
    }
  }
  private get settings():CloudConfig{
    if(!this.config)throw Error('Der Cloud-Server ist noch nicht eingerichtet.');
    return this.config;
  }
  private persist(){if(this.session)localStorage.setItem(SESSION_KEY,JSON.stringify(this.session));}
  private applyAuth(username:string,response:AuthResult){
    this.versionedBase=null;
    (globalThis as unknown as {STUDYVERSE_FIRESTORE_DATA?:CloudDataStore}).STUDYVERSE_FIRESTORE_DATA?.clear();
    this.session={uid:response.localId,username,idToken:response.idToken,refreshToken:response.refreshToken,
      expiresAt:Date.now()+Math.max(60,Number(response.expiresIn)||3600)*1000};
    this.persist();
  }
  private async authRequest(endpoint:'signUp'|'signInWithPassword',username:string,pin:string):Promise<void>{
    const normalized=publicUsername(username);
    if(!usernameOk(normalized))throw Error('Benutzername: 3–20 Zeichen, nur a–z, 0–9, _ und -; muss mit einem Buchstaben oder einer Zahl beginnen.');
    if(!/^\d{6}$/.test(pin))throw Error('Bitte genau sechs Ziffern als PIN eingeben.');
    const response=await fetchCloud('https://identitytoolkit.googleapis.com/v1/accounts:'+endpoint+'?key='+encodeURIComponent(this.settings.apiKey),{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email:loginEmail(normalized),password:pin,returnSecureToken:true})
    });
    const payload=await response.json() as AuthResult&{error?:{message?:string}};
    if(!response.ok)throw Error(payload.error?.message||'Anmeldung fehlgeschlagen ('+response.status+').');
    this.applyAuth(normalized,payload);
  }
  async register(username:string,pin:string){await this.authRequest('signUp',username,pin);}
  async login(username:string,pin:string){await this.authRequest('signInWithPassword',username,pin);}
  async renameUsername(oldName:string,newName:string,pin:string):Promise<void>{
    const old=publicUsername(oldName),next=publicUsername(newName);
    const session=this.session;
    if(!session||old!==session.username)throw Error('Der bisherige Benutzername stimmt nicht.');
    if(!usernameOk(next))throw Error('Neuer Benutzername: 3–20 Zeichen, nur a–z, 0–9, _ und -; beginne mit einem Buchstaben oder einer Zahl.');
    if(next===old)throw Error('Der neue Benutzername ist bereits dein aktueller.');
    if(!/^\d{6}$/.test(pin))throw Error('Bitte deine sechsstellige PIN eingeben.');
    const key=encodeURIComponent(this.settings.apiKey);
    // Reauthenticate against the old login first. The PIN never enters Firestore or localStorage.
    const signIn=await fetchCloud('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+key,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email:loginEmail(old),password:pin,returnSecureToken:true})
    });
    const verified=await signIn.json() as AuthResult&{error?:{message?:string}};
    if(!signIn.ok)throw Error(verified.error?.message||'PIN-Prüfung fehlgeschlagen.');
    if(verified.localId!==session.uid||!verified.idToken)throw Error('Dieses Konto stimmt nicht mit deiner Sitzung überein.');
    if(this.session?.uid!==session.uid)throw Error('Die Anmeldung hat sich währenddessen geändert.');
    const update=await fetchCloud('https://identitytoolkit.googleapis.com/v1/accounts:update?key='+key,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({idToken:verified.idToken,email:loginEmail(next),returnSecureToken:true})
    });
    const changed=await update.json() as AuthResult&{email?:string;error?:{message?:string}};
    if(!update.ok)throw Error(changed.error?.message||'Benutzername konnte nicht geändert werden.');
    if(changed.localId!==session.uid||changed.email!==loginEmail(next)||!changed.idToken||!changed.refreshToken)
      throw Error('Firebase hat die Änderung nicht vollständig bestätigt. Bitte neu anmelden.');
    this.session={...session,username:next,idToken:changed.idToken,refreshToken:changed.refreshToken,
      expiresAt:Date.now()+Math.max(60,Number(changed.expiresIn)||3600)*1000};
    this.persist();
  }
  signOut(){this.versionedBase=null;(globalThis as unknown as {STUDYVERSE_FIRESTORE_DATA?:CloudDataStore}).STUDYVERSE_FIRESTORE_DATA?.clear();this.session=null;localStorage.removeItem(SESSION_KEY);}
  async token():Promise<string>{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    if(this.session.expiresAt>Date.now()+60_000&&this.session.idToken)return this.session.idToken;
    const startingSession=this.session;
    const response=await fetchCloud('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(this.settings.apiKey),{
      method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({grant_type:'refresh_token',refresh_token:startingSession.refreshToken})
    });
    const result=await response.json() as {id_token?:string;refresh_token?:string;expires_in?:string;error?:{message?:string}};
    if(!response.ok||!result.id_token)throw Error(result.error?.message||'Sitzung konnte nicht erneuert werden.');
    if(!this.session||this.session.uid!==startingSession.uid)throw Error('Konto gewechselt');
    if(this.session.refreshToken!==startingSession.refreshToken){
      if(this.session.idToken&&this.session.expiresAt>Date.now()+60_000)return this.session.idToken;
      throw Error('Sitzung hat sich geändert. Bitte erneut versuchen.');
    }
    this.session={...this.session,idToken:result.id_token,refreshToken:result.refresh_token||this.session.refreshToken,
      expiresAt:Date.now()+Math.max(60,Number(result.expires_in)||3600)*1000};
    this.persist();
    return this.session.idToken;
  }
  private endpoint():string{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    return 'https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(this.settings.projectId)+
      '/databases/(default)/documents/users/'+encodeURIComponent(this.session.uid);
  }
  private versionedBase:{uid:string;snapshot:CloudSnapshot}|null=null;
  private async dataContext():Promise<CloudStoreContext>{
    const uid=this.session?.uid,endpoint=this.endpoint(),token=await this.token();
    if(!uid||this.session?.uid!==uid)throw Error('Konto gewechselt');
    return {endpoint,token,fetcher:fetchCloud,isCurrent:()=>this.session?.uid===uid,migrationEnabled:this.settings.migrationV2===true};
  }
  async load():Promise<CloudSnapshot|null>{
    const store=cloudDataStore(),ctx=await this.dataContext();
    const state=await store.migrateIfAllowed(ctx,await store.read(ctx));
    if(!ctx.isCurrent())throw Error('Konto gewechselt');
    this.versionedBase=state.parts&&state.snapshot&&this.session?{uid:this.session.uid,snapshot:store.clone(state.snapshot)}:null;
    return state.snapshot;
  }
  async save(snapshot:CloudSnapshot, companionOnly = false, skin?: string, noticeOnly=false):Promise<void>{
    const uid=this.session?.uid;
    // Read/merge/conditional write prevents concurrent devices losing companion pickups.
    // The existing profile envelope and owner-only rules remain unchanged.
    for (let attempt = 0; attempt < 4; attempt++) {
      const store=cloudDataStore(),ctx=await this.dataContext();
      if(this.session?.uid!==uid)throw Error('Konto gewechselt');
      const state=noticeOnly?await store.readNotice(ctx):await store.read(ctx);
      if(noticeOnly&&state.notice){
        const previous=JSON.parse(state.notice.payload||'{}') as Record<string,unknown>;
        const profile={...previous,notifications:notices.merge(previous['notifications'],snapshot.profile['notificationOwner']===uid?snapshot.profile['notifications']:[]),notificationOwner:uid};
        const response=await store.writeNotice(ctx,state,profile);
        if(response.status===409||response.status===412)continue;
        if(!response.ok){
          const failure=await response.json() as {error?:{status?:string}};
          if(failure.error?.status==='FAILED_PRECONDITION'||failure.error?.status==='ABORTED')continue;
          throw Error('Cloud konnte Benachrichtigungen nicht speichern ('+response.status+').');
        }
        snapshot.profile['notifications']=profile.notifications;
        return;
      }
      const remote=state.snapshot;
      let local=snapshot;
      if(state.parts&&remote&&!companionOnly&&skin===undefined&&!noticeOnly){
        if(!this.versionedBase||this.versionedBase.uid!==uid)throw Error('Cloud-Stand nicht geladen. Bitte neu laden.');
        const baseline=store.clone(this.versionedBase.snapshot);
        const input=store.clone(snapshot);
        // Companion receipts and notices have their own monotonic merge below.
        for(const key of ['companions','notifications','notificationOwner']){
          if(Object.hasOwn(remote.profile,key))input.profile[key]=remote.profile[key];
          else delete input.profile[key];
          if(Object.hasOwn(remote.profile,key))baseline.profile[key]=remote.profile[key];
          else delete baseline.profile[key];
        }
        local=store.mergeChanges(baseline,input,remote);
      }
      const companions = mergeCompanions(remote?.profile?.['companions'], snapshot.profile['companions']);
      if(noticeOnly&&!remote)throw Error('Cloud-Spielstand nicht verfügbar');
      const base = (companionOnly || skin !== undefined || noticeOnly) && remote ? remote : local;
      const outgoing:CloudSnapshot = { ...base, profile: noticeOnly?{...base.profile}:{ ...base.profile, companions } };
      if(skin !== undefined){
        // Skin-only patch over the latest remote snapshot. No daily, currency or run data is replaced.
        if(!remote||!['blue','pink','green','red','zebra','reindeer'].includes(skin)||
          (skin!=='blue'&&(!Array.isArray(remote.profile['inventory'])||!remote.profile['inventory'].includes('kenny_skin_'+skin))))throw Error('Skin nicht freigeschaltet.');
        const seasons=(remote.profile['dinoSeasons']||{}) as Record<string,Record<string,unknown>>;
        outgoing.profile={...remote.profile,dinoSeasons:{...seasons,'kenny-2026':{...(seasons['kenny-2026']||{}),skin}},equipped:{...(remote.profile['equipped'] as Record<string,string>||{}),dinoSkin:skin}};
      }
      outgoing.profile['notifications']=notices.merge(remote?.profile?.['notifications'],snapshot.profile['notificationOwner']===this.session?.uid?snapshot.profile['notifications']:[]);
      outgoing.profile['notificationOwner']=this.session?.uid||null;
      if(noticeOnly&&remote&&remote.profile['notificationOwner']===uid&&JSON.stringify(notices.merge(remote.profile['notifications']))===JSON.stringify(outgoing.profile['notifications'])){
        snapshot.profile['notifications']=outgoing.profile['notifications'];return;
      }
      if(!state.parts)notices.fit(outgoing);
      if(this.session?.uid!==uid)throw Error('Konto gewechselt');
      const response=await store.write(ctx,state,outgoing);
      if (response.status === 409 || response.status === 412) continue;
      if (!response.ok) {
        const failure = await response.json() as { error?: { status?: string } };
        if (failure.error?.status === 'FAILED_PRECONDITION' || failure.error?.status === 'ABORTED') continue;
        throw Error('Cloud konnte nicht speichern (' + response.status + ').');
      }
      snapshot.profile['notifications']=outgoing.profile['notifications'];
      snapshot.profile['companions'] = companions;
      if(state.parts&&uid&&!companionOnly&&skin===undefined&&!noticeOnly){
        this.versionedBase={uid,snapshot:store.clone(snapshot)};
      }
      return;
    }
    throw Error('Gleichzeitige Cloud-Änderung. Bitte erneut synchronisieren.');
  }
  /** Read ONLY this authenticated user's moderator-assigned notice.
   * The string contents of the notice are deliberately fixed in the UI.
   */
  async readAccountNotice():Promise<AccountNotice|null>{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    const url=this.documentBase()+'/accountNotices/'+encodeURIComponent(this.session.uid);
    const response=await fetchCloud(url,{headers:{Authorization:'Bearer '+await this.token()}});
    if(response.status===404)return null;
    const body=await response.json() as {
      fields?:{id?:{stringValue?:string};kind?:{stringValue?:string};active?:{booleanValue?:boolean}};
      error?:{message?:string}
    };
    if(!response.ok)throw Error(body.error?.message||'Verwarnung konnte nicht geladen werden ('+response.status+').');
    const id=body.fields?.id?.stringValue||'';
    if(body.fields?.active?.booleanValue!==true||body.fields?.kind?.stringValue!=='fairplay-warning'||
      !/^[a-z0-9][a-z0-9-]{4,79}$/.test(id))return null;
    return {id,kind:'fairplay-warning'};
  }
  /** The acknowledgement is a display preference, NOT tamperproof evidence
   * that the user actually read the warning. All enforcement is manual.
   */
  async noticeAcknowledged(id:string):Promise<boolean>{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    const url=this.documentBase()+'/accountNoticeAcks/'+encodeURIComponent(this.session.uid);
    const response=await fetchCloud(url,{headers:{Authorization:'Bearer '+await this.token()}});
    if(response.status===404)return false;
    const body=await response.json() as {
      fields?:{noticeId?:{stringValue?:string}};error?:{message?:string}
    };
    if(!response.ok)throw Error(body.error?.message||'Verwarnungsstatus konnte nicht gelesen werden ('+response.status+').');
    return body.fields?.noticeId?.stringValue===id;
  }
  async acknowledgeNotice(id:string):Promise<void>{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    if(!/^[a-z0-9][a-z0-9-]{4,79}$/.test(id))throw Error('Ungültige Verwarnung.');
    const url=this.documentBase()+'/accountNoticeAcks/'+encodeURIComponent(this.session.uid)+
      '?updateMask.fieldPaths=noticeId&updateMask.fieldPaths=acknowledgedAt';
    const response=await fetchCloud(url,{
      method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await this.token()},
      body:JSON.stringify({fields:{noticeId:{stringValue:id},
        acknowledgedAt:{timestampValue:new Date().toISOString()}}})
    });
    if(!response.ok){
      const body=await response.json() as {error?:{message?:string}};
      throw Error(body.error?.message||'Verwarnung konnte nicht bestätigt werden ('+response.status+').');
    }
  }
  private documentBase():string{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    return 'https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(this.settings.projectId)+
      '/databases/(default)/documents';
  }
  // Existing /publicProfiles docs contain historical, UNVERIFIED level values.
  // Display them provisionally until the backend publishes trusted ranks.
  // Clients NEVER publish/edit a level here; Firestore rules keep it immutable.
  // Never trust these historical values for tokens, privileges or purchases.
  private friendDirectoryEndpoint():string{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    return 'https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(this.settings.projectId)+
      '/databases/(default)/documents/publicProfiles';
  }
  /** Create a missing public card or update ONLY safe social fields.
   * The default sync does not overwrite an admin-corrected public nickname.
   * Renaming intentionally via "Mein Profil" permits updating the nickname.
   */
  async publishFriendProfile(nickname:string,avatar:string,title:string,rename=false,showcase:PublicShowcase=emptyPublicShowcase()):Promise<void>{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    if(!isAllowedNickname(nickname))return;
    avatar=encodePublicAvatar(avatar);
    if(!avatar||avatar.length>20||/[\u0000-\u001f\u007f]/.test(avatar))throw Error('Avatar ungültig.');
    if(!title||title.length>80||/[\u0000-\u001f\u007f]/.test(title))throw Error('Titel ungültig.');
    const url=this.friendDirectoryEndpoint()+'/'+encodeURIComponent(this.session.uid);
    const token=await this.token();
    const check=await fetchCloud(url,{headers:{Authorization:'Bearer '+token}});
    if(!check.ok&&check.status!==404){
      const error=await check.json() as {error?:{message?:string}};
      throw Error(error.error?.message||'Freundesprofil konnte nicht geprüft werden ('+check.status+').');
    }
    // With old entries, keep administrator-corrected names and custom titles.
    // Client-supplied numeric ranks never enter this document.
    const create=check.status===404;
    const fields:Record<string,{stringValue?:string;timestampValue?:string}>={
      avatar:{stringValue:avatar},
      selectedTitle:{stringValue:title},
      showcase:{stringValue:JSON.stringify(parsePublicShowcase(JSON.stringify(showcase)))},
      updatedAt:{timestampValue:new Date().toISOString()}
    };
    if(create||rename)fields['nickname']={stringValue:nickname};
    const mask=Object.keys(fields).map(key=>'updateMask.fieldPaths='+encodeURIComponent(key)).join('&');
    const response=await fetchCloud(url+'?'+mask,{
      method:'PATCH',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+await this.token()},
      body:JSON.stringify({fields})
    });
    if(!response.ok){
      const error=await response.json() as {error?:{message?:string}};
      throw Error(error.error?.message||'Freundesprofil konnte nicht gespeichert werden ('+response.status+').');
    }
  }
  async exclusiveTitleEntitlements():Promise<{cheater:boolean;subjectCreator:boolean}>{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    const url=this.friendDirectoryEndpoint()+'/'+encodeURIComponent(this.session.uid);
    const token=await this.token();
    const response=await fetchCloud(url,{headers:{Authorization:'Bearer '+token}});
    if(response.status===404)return {cheater:false,subjectCreator:false};
    const body=await response.json() as {updateTime?:string;fields?:PublicTitleFields;error?:{message?:string}};
    if(!response.ok)throw Error(body.error?.message||'Exklusive Titel konnten nicht geladen werden.');
    // One account-specific gift, authorized by signed Firebase email in rules.
    // The local username is only an optimization: never an authorization check.
    if(this.session.username==='duschendieb07'&&!hasExclusiveSubjectCreatorTitle(body.fields)&&body.updateTime){
      const ids=(body.fields?.exclusiveItems?.arrayValue?.values||[]).map(v=>v.stringValue).filter((v):v is string=>typeof v==='string');
      if(!ids.includes('exclusive_title_subject_creator')){
        try{
          const grant=await fetchCloud(url+'?updateMask.fieldPaths=exclusiveItems&currentDocument.updateTime='+encodeURIComponent(body.updateTime),{
            method:'PATCH',headers:{Authorization:'Bearer '+await this.token(),'Content-Type':'application/json'},
            body:JSON.stringify({fields:{exclusiveItems:{arrayValue:{values:[...ids,'exclusive_title_subject_creator'].map(stringValue=>({stringValue}))}}}})
          });
          if(grant.ok)body.fields={...body.fields,exclusiveItems:{arrayValue:{values:[...ids,'exclusive_title_subject_creator'].map(stringValue=>({stringValue}))}}};
          else console.warn('Einmalige Alpha-Belohnung noch nicht verfügbar ('+grant.status+').');
        }catch(error){console.warn('Alpha-Belohnung: Cloud nicht erreichbar.',error instanceof Error?error.name:'Fehler');}
      }
    }
    return {cheater:hasExclusiveCheaterTitle(body.fields),subjectCreator:hasExclusiveSubjectCreatorTitle(body.fields)};
  }
  async hasExclusiveCheaterTitle():Promise<boolean>{
    return (await this.exclusiveTitleEntitlements()).cheater;
  }
  async listPublicProfiles():Promise<PublicPlayer[]>{
    if(!this.session)throw Error('Bitte zuerst anmelden.');
    const players:PublicPlayer[]=[];
    let next='';
    for(let page=0;page<50;page++){
      const url=this.friendDirectoryEndpoint()+'?pageSize=100'+(next?'&pageToken='+encodeURIComponent(next):'');
      const response=await fetchCloud(url,{headers:{Authorization:'Bearer '+await this.token()}});
      const body=await response.json() as {documents?:Array<{name?:string;fields?:{
        nickname?:{stringValue?:string};avatar?:{stringValue?:string};
        title?:{stringValue?:string};selectedTitle?:{stringValue?:string};
        moderatorTitle?:{stringValue?:string};exclusiveItems?:{arrayValue?:{values?:Array<{stringValue?:string}>}};
        level?:{integerValue?:string};showcase?:{stringValue?:string}}}>;nextPageToken?:string;error?:{message?:string}};
      if(!response.ok)throw Error(body.error?.message||'Freundesliste konnte nicht geladen werden ('+response.status+').');
      for(const doc of body.documents||[]){
        const uid=doc.name?.split('/').pop()||'';
        const nickname=doc.fields?.nickname?.stringValue?.trim()||'';
        const avatar=doc.fields?.avatar?.stringValue||'🧪';
        const title=visiblePublicTitle(doc.fields);
        // Read legacy public level as a provisional display value, never as verified XP.
        const parsedLevel=Number(doc.fields?.level?.integerValue);
        const level=doc.fields?.level?.integerValue!==undefined &&
          Number.isSafeInteger(parsedLevel) && parsedLevel>=1?parsedLevel:null;
        if(uid&&isAllowedNickname(nickname)){
          players.push({uid,nickname,avatar:decodePublicAvatar(avatar),
            title:title.length<=80?title:'Weltenentdecker',level,
            showcase:parsePublicShowcase(doc.fields?.showcase?.stringValue)});
        }
      }
      next=body.nextPageToken||'';
      if(!next)break;
      if(page===49)throw Error('Spielerliste zu groß. Bitte erneut versuchen.');
    }
    return players.sort((a,b)=>(b.level??-1)-(a.level??-1)||a.nickname.localeCompare(b.nickname,'de'));
  }

}
