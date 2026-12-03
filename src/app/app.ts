import { notices, NoticeEvent, NoticeInput } from './notifications';
import { NotificationsComponent } from './features/notifications/notifications.component';
import { CompanionEquipmentComponent } from './features/dinoverse/equipment/companion-equipment.component';
import { COMPANION_SKILL_TREE } from './features/dinoverse/equipment/companion-skill-tree';
import { CompanionState, EquipmentSlots, FusionId, FUSION_GOALS, ItemId, ItemSlot, COMPANION_ITEMS, amberTotal, recordAmber, normalizeCompanions, mergeCompanions, countItem, countFusionRuns, recordPickup, recordFusionRun, equipCompanion, equipCompanionKit } from './features/dinoverse/equipment/companion-equipment.model';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, OnDestroy, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ContextHelpComponent } from './features/shared/context-help.component';
import { DinoDesignerComponent } from './features/dinoverse/dino-designer/dino-designer.component';
import { KennyPlatformerComponent } from './features/dinoverse/platformer/kenny-platformer.component';
import { InventoryComponent } from './features/inventory/inventory.component';
import type { InventoryCard, InventoryOption } from './features/inventory/inventory.component';
import { KennyPoolDialogComponent } from './features/dinoverse/rewards/kenny-pool-dialog.component';
import { CosmeticIconComponent } from './cosmetic-icon.component';
import { CosmeticBannerComponent } from './cosmetic-banner.component';
import { CosmeticArtComponent } from './cosmetic-art.component';
import { FitCosmeticTextDirective } from './fit-cosmetic-text.directive';
import { SHOP_ITEMS, SHOP_DROPS, ShopItem, ShopRequirement } from './shop-items';
import { LEGACY_OWNED_ITEMS } from './legacy-owned-items';
import { TRAINERS, TrainerDef, achievementValue, mathsProgress, fossilQuizProgress } from './trainer-registry';
import { StudyverseCloud, CloudSnapshot, PublicPlayer, PublicShowcase, PublicCourseProgress, AccountNotice, CLOUD_DAILY_KEY, CLOUD_SESSION_KEY, cloudError, isAllowedNickname } from './cloud';
import { KENNY_SEASON, KENNY_THRESHOLDS, KENNY_ODDS, KENNY_ITEMS, KENNY_EVENT_ITEMS, KENNY_ZEBRA_SKIN, KENNY_BLUE_SKIN, KENNY_BLUE_AVATAR, KENNY_SKIN_AVATARS, DinoSeasonState, DinoDrop,
  freshDinoState, normalizeDinoState, dinoLevel, nextDinoLevel, isKennyActive, cashbackDue, kennyCountdown,
  eligibleDinoItems, actualDinoOdds, drawDinoReward, settleDinoSeason, hasKennyCompanion, kennyStaysAfterSeason, kennyAvatarForSkin, kennyAvatarSkin, kennyPortrait } from './dino-season';

type View =
  | 'dashboard'
  | 'subjects'
  | 'shop'
  | 'profile'
  | 'achievements'
  | 'friends'
  | 'companions'
  | 'companion-equipment'
  | 'platformer';
type KennyReveal =
  | { kind: 'drop'; drop: DinoDrop; line: string }
  | { kind: 'level'; level: number; item?: ShopItem }
  | { kind: 'season'; tokens: number; item?: ShopItem }
  | { kind: 'skin' | 'skinAvatar' | 'skinDesigner'; item: ShopItem };

interface Subject { id:string; short:string; name:string; icon:string; group:string; color:string; desc:string; }
interface Activity {label:string;date:string;amount?:number}
interface Profile {
  xp:number; tokens:number; nickname:string; inventory:string[];
  equipped:Record<string,string>; legacyImportedAt?:string;
  chemverseSave?:Record<string,unknown>; claimedLevels:Record<string,boolean>;
  activity:Activity[]; customSubjects?:{id:string;name:string;emoji:string}[];
  trainerSaves?:Record<string,Record<string,unknown>>; shopDropMigrationV1?:boolean; achievementTokenClaims?:Record<string,boolean>;
 christmas2026Granted?:boolean; christmas2026PopupSeen?:boolean;
 notifications?:NoticeEvent[]; notificationOwner?:string|null;
 rewardSeen?:Record<string,boolean>; rewardQueue?:string[]; rewardBatchTotal?:number; rewardBatchPosition?:number;
 dinoSeasons?:Record<string,DinoSeasonState>; kennyWonItems?:Record<string,boolean>;
 kennySharpRefundedIds?:Record<string,boolean>;
  [key:string]:unknown;
}
const KEY='studyverse_profile_v1', INTRO='studyverse_import_prompt_seen_v1', EQUIP_PENDING='studyverse_equipment_pending_v1';
const CHEM='chemverse_niklas_v1', BRIDGE='studyverse_trainer_launch_v2', RESTORE='studyverse_before_restore_v1', LOCAL_ARCHIVE='studyverse_before_first_cloud_login_v1';
const defaultEquip=()=>({theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'});
const initial=():Profile=>({xp:0,tokens:0,nickname:'Explorer',inventory:[],equipped:defaultEquip(),claimedLevels:{},activity:[],customSubjects:[],shopDropMigrationV1:true,rewardSeen:{},rewardQueue:[],rewardBatchTotal:0,rewardBatchPosition:0,dinoSeasons:{},kennyWonItems:{}});
const safe=(n:unknown):number=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
const isObj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const validChem=(v:unknown):v is Record<string,unknown>=>isObj(v)&&typeof v['xp']==='number'&&typeof v['coins']==='number'&&['learned','solved','earned','purchased'].every(k=>isObj(v[k]));
// Backups exported from STUDYVERSE use "tokens" and "inventory", not CHEMVERSE's "coins" and "purchased".
const validStudyverse=(v:unknown):v is Record<string,unknown>=>isObj(v)
 && typeof v['xp']==='number'&&Number.isFinite(v['xp'])&&v['xp']>=0
 && typeof v['tokens']==='number'&&Number.isFinite(v['tokens'])&&v['tokens']>=0
 && typeof v['nickname']==='string'&&v['nickname'].trim().length>0
 && Array.isArray(v['inventory'])&&v['inventory'].every(x=>typeof x==='string')
 && isObj(v['equipped']);
const read=(k:string):string|null=>{try{return localStorage.getItem(k)}catch{return null}};
const write=(k:string,v:string):void=>{try{localStorage.setItem(k,v)}catch{}};
const parse=(s:string|null):unknown=>{try{return s?JSON.parse(s):null}catch{return null}};
const levelFor=(xp:number)=>1+Math.floor(Math.sqrt(xp/110));
export const SUBJECTS:Subject[]=[
  {id:'wmc',short:'WMC',name:'Website Design & Mobile Computing',icon:'🌐',group:'Informatik',color:'#ffad66',desc:'Webverse · Angular, Signals, Signal Forms, HTTP und Routing.'},
  {id:'bwm',short:'BWM',name:'Betriebswirtschaft',icon:'📊',group:'Wirtschaft',color:'#ffd18d',desc:'Unternehmen, Märkte und wirtschaftliche Entscheidungen.'},
  {id:'ggp',short:'GGP',name:'Geschichte',icon:'🏛️',group:'Gesellschaft',color:'#ffbca9',desc:'Geschichte, Politik und Gesellschaft.'},
  {id:'pos',short:'POS',name:'C# Programmieren',icon:'💻',group:'Informatik',color:'#9dc3ff',desc:'C#, WPF, Algorithmen und Softwareentwicklung.'},
  {id:'mat',short:'AM',name:'Mathematik',icon:'🧮',group:'Naturwissenschaften',color:'#51b879',desc:'1. Schularbeit · Differential- und Integralrechnung, Graphen und Handrechnen.'},
  {id:'dbi',short:'DBI',name:'Datenbanken',icon:'🗄️',group:'Informatik',color:'#88e4eb',desc:'SQL, T-SQL, Datenmodelle und Abfragen.'},
  {id:'nscs',short:'NSCS',name:'Netzwerktechnik',icon:'🌐',group:'Informatik',color:'#a9dcff',desc:'Netzwerke, Routing, Firewall und Security.'},
  {id:'dsai',short:'DSAI',name:'Data Science & AI',icon:'🤖',group:'Informatik',color:'#c5a2ff',desc:'Data Science, künstliche Intelligenz und Machine Learning.'},
  {id:'nawi',short:'NAWI',name:'Chemie',icon:'🧪',group:'Naturwissenschaften',color:'#8bffc7',desc:'Kohlenwasserstoffe, Formeln, Reaktionen und mehr.'},
  {id:'syp',short:'SYP',name:'Systemplanung & Projektentwicklung',icon:'🖥️',group:'Informatik',color:'#8fe9ff',desc:'Systemarchitektur, Cloud, Planung und Projekte.'}
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    KennyPlatformerComponent,
    CommonModule,
    FormsModule,
    ContextHelpComponent,
    CosmeticIconComponent,
    CosmeticArtComponent,
    FitCosmeticTextDirective,
    CosmeticBannerComponent,
    DinoDesignerComponent,
    KennyPoolDialogComponent,
    InventoryComponent,
    CompanionEquipmentComponent,
    NotificationsComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit,OnDestroy {
 @ViewChild(KennyPlatformerComponent) private platformer?: KennyPlatformerComponent;
 private readonly changeDetector=inject(ChangeDetectorRef);
 readonly subjects=SUBJECTS;
 readonly items=[...SHOP_ITEMS,...KENNY_ITEMS];
 view:View='dashboard'; selected:string|null=null; search=''; group='Alle'; shopGroup='Alle';
 shopDrop='Alle'; shopMode:'buyable'|'discover'='buyable'; shopSort='default'; spotlightRewardId=''; shopTab:'catalog'|'inventory'|'kenny'|'designer'='catalog'; inventoryDrop='Alle'; inventoryGroup='Alle'; inventorySearch=''; previewed:ShopItem|null=null; profileTab:'overview'|'achievements'|'settings'='overview';
 kennyAutoTutorial = false;
  kennyClock=Date.now();kennyBusy=false;kennyFeeding=false;kennyVisibleFeeds:number|null=null;kennyError='';kennyDesignerReturn:'inventory'|'companions'|'kenny'='companions';kennySkinSaving=false;kennyPoolOpen=false;
 kennyReveals: KennyReveal[] = [];
 notificationsOpen=false; celebration:NoticeEvent[]=[]; private noticeGroup=''; private toastTimer:ReturnType<typeof setTimeout>|null=null;
 private kennyTimer:ReturnType<typeof setInterval>|null=null;
 intro=!read(INTRO); importOpen=false; info=''; nicknameEdit='';
 readonly cloud=new StudyverseCloud();
 cloudReady=false; cloudConfigured=false; cloudBusy=false; cloudHydrating=false; cloudMaySave=false;
 cloudMode:'register'|'login'='register'; cloudUsername=''; cloudPin=''; cloudMessage=''; cloudStage='';
 usernameDialogOpen=false;renameOld='';renameNew='';renameConfirm='';renamePin='';renameBusy=false;renameMessage='';
 cloudStatus='Lokal'; private cloudTimer:ReturnType<typeof setTimeout>|null=null;
 publicPlayers:PublicPlayer[]=[]; friendsLoading=false; friendsError=''; selectedPlayer:PublicPlayer|null=null; 
 private cloudWrites:Promise<void>=Promise.resolve();
 private friendSync:Promise<void>=Promise.resolve();
 private friendProfileStamp='';
 exclusiveCheaterTitle=false;
 // An admin-issued notice is tied to Firebase UID, not an editable nickname.
 moderationNotice:AccountNotice|null=null;
 noticePreview=false;noticeSaving=false;noticeError='';
 private noticeCheckId=0;
 achievementStatus:'all'|'done'|'open'='all';achievementSort:'open'|'done'|'progress'|'reward'|'title'='open';
 profile:Profile=this.load(); public today=new Date();
 private onReturn=()=>{
  // A returning Cloud player must hydrate the latest remote profile FIRST;
  // otherwise the freshly collected trainer bridge can be consumed and
  // overwritten by older Cloud data before it is backed up.
  if(read(CLOUD_SESSION_KEY)&&(!this.cloudReady||this.cloudHydrating))return;
  this.syncChemverse();this.grantAchievementTokens();this.checkRewardUnlocks();this.queueCloudSave();
 };
 kennyPanel: 'inventory' | 'achievements' | 'designer' | null = (() => {
   const panel = new URLSearchParams(window.location.search).get('kenny-panel');
   return panel === 'inventory' || panel === 'achievements' || panel === 'designer' ? panel : null;
 })();
 private readonly onKennyTab = (event: MessageEvent) => {
   if (event.origin !== window.location.origin || event.source !== window.parent ||
       event.data?.type !== 'studyverse-kenny-tab') return;
   if (event.data.tab !== 'inventory' && event.data.tab !== 'achievements') return;
   this.kennyPanel = event.data.tab;
   window.scrollTo(0, 0);
   this.changeDetector.markForCheck();
 };
 openKennyCollectionTab(tab: 'inventory' | 'platformer'): void {
   if (window.parent !== window) {
     window.parent.postMessage({type: 'studyverse-kenny-navigate', tab}, window.location.origin);
   } else window.location.assign(tab === 'platformer' ? '#kenny-platformer' : 'kennyverse/index.html?mode=inventory');
 }
 private async startKennyCollection(): Promise<void> {
   try {
     await this.cloud.initialize();
     if (this.cloud.session) {
       const uid = this.cloud.session.uid;
       const remote = await this.cloud.load();
       if (this.cloud.session?.uid !== uid) return;
       this.profile = this.load();
       this.profile.notifications=notices.merge(remote?.profile['notifications'],this.profile.notificationOwner===uid?this.profile.notifications:[]);this.profile.notificationOwner=uid;
       if(this.kennyPanel==='designer'){
         if(!remote||!validStudyverse(remote.profile))throw Error('Cloud-Spielstand nicht verfügbar.');
         const remoteProfile=remote.profile as unknown as Profile;
         // Read authoritative skin/ownership for this panel; do not overwrite local daily progress.
         this.profile={...this.profile,inventory:remoteProfile.inventory,dinoSeasons:remoteProfile.dinoSeasons,equipped:{...this.profile.equipped,dinoSkin:remoteProfile.equipped?.['dinoSkin']||'blue'}};
         this.cloudMaySave=true;this.cloudStatus='✓ Online geladen';return;
       }
       const ownLocal = this.profile['companionOwnerUid'] === uid ? this.profile['companions'] : null;
       this.profile['companions'] = mergeCompanions(ownLocal, remote?.profile['companions']);
       this.profile['companionOwnerUid'] = uid;
       write(KEY, JSON.stringify(this.profile));
       this.cloudMaySave = true;
       this.cloudStatus = '✓ Online geladen';
     }
   } catch (error) {
     this.cloudStatus = '⚠ Cloud-Laden fehlgeschlagen';
     this.cloudMessage = cloudError(error);
   }
   finally {
     this.cloudReady = true;
     this.cloudConfigured = this.cloud.configured;
     this.changeDetector.markForCheck();
   }
 }
 ngOnInit(){
   if (this.kennyPanel) {
     window.addEventListener('message', this.onKennyTab);
     void this.startKennyCollection();
     return;
   }
   this.kennyTimer=setInterval(()=>{
     this.kennyClock=Date.now();this.settleKennyIfExpired();
     if(this.view==='shop'&&(this.shopTab==='kenny'||this.shopTab==='designer')&&!this.kennyPresent)this.view='companions';
     this.changeDetector.markForCheck();
   },60_000);
   this.nicknameEdit=this.profile.nickname;
   // Standalone Verses link to the shared player profile; resolve the hash
   // without changing the single-page app's existing navigation model.
   if (window.location.hash === '#kenny-platformer' || window.location.hash === '#kenny-platformer-tutorial') {
     this.kennyAutoTutorial = window.location.hash === '#kenny-platformer-tutorial';
     this.view = 'platformer';
   }
   if(['#inventory','#inventar','#spind','#locker'].includes(window.location.hash.toLowerCase())){
     this.view='shop';this.shopTab='inventory';
   }
   if(['#achievements','#profile/achievements','#profile-achievements','#erfolge','#profile/settings','#settings'].includes(window.location.hash.toLowerCase())){
     this.view='profile';this.profileTab=window.location.hash.toLowerCase().includes('settings')?'settings':'achievements';
   }
   if(window.location.hash==='#profile'||window.location.hash==='#companions'){
     this.view=window.location.hash==='#profile'?'profile':'companions';
     window.history.replaceState(null,'',window.location.pathname+window.location.search);
   }
   // Only offline profiles sync immediately. For signed-in profiles the remote
   // save must load before the Verse bridge is consumed and rewards are queued.
   if(!read(CLOUD_SESSION_KEY)){
     this.syncChemverse();
     this.checkRewardUnlocks();
     const bonus=this.grantAchievementTokens();
     if(bonus)this.alert('🏆 Deine bereits erreichten Achievements bringen dir rückwirkend +'+bonus+' TT!');
   }
   window.addEventListener('pageshow',this.onReturn);
   window.addEventListener('storage',this.onNoticeStorage);
   void this.startCloud();
 }
 ngOnDestroy(){window.removeEventListener('storage',this.onNoticeStorage);if(this.toastTimer)clearTimeout(this.toastTimer);window.removeEventListener('message',this.onKennyTab);window.removeEventListener('pageshow',this.onReturn);if(this.kennyTimer)clearInterval(this.kennyTimer);}
 private load():Profile {
   const raw=parse(read(KEY));const fresh=initial();
   if(!isObj(raw))return fresh;
   const restored:Profile={...fresh,...raw,xp:safe(raw['xp']),tokens:safe(raw['tokens']),
    nickname:typeof raw['nickname']==='string'?raw['nickname']:'Explorer',
    inventory:Array.isArray(raw['inventory'])?raw['inventory'].filter(v=>typeof v==='string') as string[]:[],
    claimedLevels:isObj(raw['claimedLevels'])?raw['claimedLevels'] as Record<string,boolean>:{},
    equipped:{...defaultEquip(),...(isObj(raw['equipped'])?raw['equipped']:{} as Record<string,string>)},
    activity:Array.isArray(raw['activity'])?raw['activity'] as Activity[]:[],
    dinoSeasons:{...(isObj(raw['dinoSeasons'])?raw['dinoSeasons']:{}),
      [KENNY_SEASON.id]:normalizeDinoState(isObj(raw['dinoSeasons'])?raw['dinoSeasons'][KENNY_SEASON.id]:null)}};
   // Existing Froschlabor purchases retain avatar_frog; update only the currently equipped emoji.
   if(restored.equipped['avatar']==='🐸'){
     restored.equipped['avatar']='🐟';
     write(KEY,JSON.stringify(restored));
   }
   // Preserve explicitly owned cosmetics while applying only legacy free rewards that do not bypass new boss achievements.
   if(raw['shopDropMigrationV1']!==true){
     const oldLevel=levelFor(restored.xp);
     const previousRewards=[{id:'avatar_atom',level:2},{id:'ionstorm',level:3},{id:'blueprint',level:4},{id:'legend',level:5}];
     restored.inventory=[...new Set([...restored.inventory,...previousRewards.filter(x=>oldLevel>=x.level).map(x=>x.id)])];
     restored.shopDropMigrationV1=true;
     write(KEY,JSON.stringify(restored));
   }
   this.refundKennySharpItems(restored);
   // A previously won color skin includes its matching avatar retroactively.
   const missing=KENNY_SKIN_AVATARS.filter(item=>
     restored.inventory.includes('kenny_skin_'+item.id.slice('kenny_avatar_'.length))&&!restored.inventory.includes(item.id));
   // Older saves can retain feeding activity while lacking the pet counter.
    const oldState=normalizeDinoState(restored.dinoSeasons?.[KENNY_SEASON.id]);
    const recordedFeeds=restored.activity.filter(entry=>entry && typeof entry.label==='string' &&
      entry.label.startsWith('🦖 Kenny gefüttert · ')).length;
    if(recordedFeeds>oldState.feeds){
      restored.dinoSeasons={...(restored.dinoSeasons||{}),
        [KENNY_SEASON.id]:{...oldState,feeds:recordedFeeds,overfeeds:Math.max(0,recordedFeeds-25)}};
      write(KEY,JSON.stringify(restored));
    }
    const earnedBlue=normalizeDinoState(restored.dinoSeasons?.[KENNY_SEASON.id]).feeds>=KENNY_THRESHOLDS[4];
   const earnedColor=KENNY_EVENT_ITEMS.some(item=>item.group==='dinoSkin'&&restored.inventory.includes(item.id));
   if(missing.length||earnedColor&&!restored.inventory.includes(KENNY_BLUE_SKIN.id)||earnedBlue&&!restored.inventory.includes(KENNY_BLUE_AVATAR.id)){
     restored.inventory=[...new Set([...restored.inventory,...missing.map(item=>item.id),
       ...(earnedColor?[KENNY_BLUE_SKIN.id]:[]),
       ...(earnedBlue?[KENNY_BLUE_AVATAR.id]:[])])];
     write(KEY,JSON.stringify(restored));
   }
   return restored;
 }
 private refundKennySharpItems(profile:Profile):void {
   const refunded=isObj(profile.kennySharpRefundedIds)?profile.kennySharpRefundedIds:{};
   const won=isObj(profile.kennyWonItems)?profile.kennyWonItems:{};
   const revoked=SHOP_ITEMS.filter(item=>item.drop==='pos-pa-01'&&profile.inventory.includes(item.id)
     &&!refunded[item.id]&&(won[item.id]===true||profile.activity.some(entry=>entry.label==='🦖 Kenny gefüttert · '+item.name)));
   if(!revoked.length)return;
   const ids=new Set(revoked.map(item=>item.id));
   const removePurchases=(state:Record<string,unknown>):Record<string,unknown>=>{
     if(!isObj(state['purchased']))return state;
     const purchased={...state['purchased']};
     for(const id of ids)delete purchased[id];
     return {...state,purchased};
   };
   profile.inventory=profile.inventory.filter(id=>!ids.has(id));
   profile.rewardQueue=profile.rewardQueue?.filter(id=>!ids.has(id));
   for(const item of revoked){
     if(profile.equipped[item.group]===(item.group==='avatar'?item.icon:item.equip||item.id))
       profile.equipped[item.group]=defaultEquip()[item.group as keyof ReturnType<typeof defaultEquip>]||'none';
     delete won[item.id];
     refunded[item.id]=true;
   }
   profile.kennyWonItems=won;
   profile.kennySharpRefundedIds=refunded;
   profile.tokens+=revoked.length*KENNY_SEASON.price;
   profile.activity=[{label:`🦖 Kenny · ${revoked.length} Sharpverse-${revoked.length===1?'Item':'Items'} zurückgegeben`,
     date:new Date().toISOString(),amount:revoked.length*KENNY_SEASON.price},...profile.activity].slice(0,30);
   if(isObj(profile.trainerSaves)){
     profile.trainerSaves=Object.fromEntries(Object.entries(profile.trainerSaves)
       .map(([id,state])=>[id,isObj(state)?removePurchases(state):state]));
   }
   if(isObj(profile.chemverseSave))profile.chemverseSave=removePurchases(profile.chemverseSave);
   for(const trainer of TRAINERS){
     const local=parse(read(trainer.saveKey));
     if(isObj(local))write(trainer.saveKey,JSON.stringify(removePurchases(local)));
   }
   write(KEY,JSON.stringify(profile));
 }
 get companionState(): CompanionState { return normalizeCompanions(this.profile['companions']); }
 collectFusionRun(event: { id: string; fusionId: FusionId }): void {
   if (this.cloud.session && !this.cloudMaySave) return;
   const before = countFusionRuns(this.companionState, event.fusionId);
   const next = recordFusionRun(this.companionState, event.id, event.fusionId);
   if (countFusionRuns(next, event.fusionId) === before) return;
   this.profile['companions'] = next;
   this.saveCompanionProgress();
   if(before < FUSION_GOALS[event.fusionId].runs && countFusionRuns(next,event.fusionId)>=FUSION_GOALS[event.fusionId].runs){
     this.recordNotice({id:'fusion:'+event.fusionId,title:'Fusion freigeschaltet',detail:event.fusionId,importance:'special',target:'skill',icon:'🦖'});
     this.saveCompanionProgress();
   }
 }
 collectCompanion(event: { id: string; item: ItemId }): void {
   if (this.cloud.session && !this.cloudMaySave) return;
   const before = countItem(this.companionState, event.item);
   this.profile['companions'] = recordPickup(this.companionState, event.id, event.item);
   if(before<50&&countItem(this.companionState,event.item)>=50){
     const item=COMPANION_ITEMS.find(i=>i.id===event.item)!;
     this.recordNotice({id:'companion:'+item.id,title:'Achievement freigeschaltet',detail:item.achievement,importance:'special',target:'skill',icon:item.icon});
     this.profile['companions']={...this.companionState,seen:[...new Set([...this.companionState.seen,item.id])]};
   }
   this.saveCompanionProgress();
 }
 get amberBalance(): number { return amberTotal(this.companionState); }
 get kennyTutorialSeen(): boolean { return this.profile['kennyTutorialSeen'] === true; }
 acknowledgeKennyTutorial(): void {
   if (this.cloud.session && !this.cloudMaySave) return;
   if (this.kennyTutorialSeen) return;
   this.profile['kennyTutorialSeen'] = true;
   this.save();
 }
 collectAmber(ids: string[]): void {
   if (this.cloud.session && !this.cloudMaySave) return;
   let next = this.companionState;
   for (const id of ids) next = recordAmber(next, id);
   this.profile['companions'] = next;
   this.saveCompanionProgress();
 }
 equipCompanionKit(slots: EquipmentSlots): void {
   if (this.kennyPanel) this.profile = this.load();
   if (this.cloud.session && !this.cloudMaySave) return;
   this.profile['companions'] = equipCompanionKit(this.companionState, slots);
   this.saveCompanionProgress();
 }
 equipCompanionItem(event: { item: ItemId | null; slot: ItemSlot }): void {
   if (this.kennyPanel) this.profile = this.load();
   if (this.cloud.session && !this.cloudMaySave) return;
   this.profile['companions'] = equipCompanion(this.companionState, event.item, event.slot);
   this.saveCompanionProgress();
 }
 acknowledgeCompanion(item: ItemId): void {
   if (this.kennyPanel) this.profile = this.load();
   if (this.cloud.session && !this.cloudMaySave) return;
   const state = this.companionState;
   this.profile['companions'] = { ...state, seen: [...new Set([...state.seen, item])] };
   this.saveCompanionProgress();
 }
 private saveCompanionProgress(): void {
   this.profile['companionOwnerUid'] = this.cloud.session?.uid || null;
   this.mergeLocalNotices();write(KEY, JSON.stringify(this.profile));
   if (!this.cloud.session || !this.cloudMaySave || this.cloudHydrating) return;
   const uid = this.cloud.session.uid;
   const snapshot = this.cloudSnapshot();
   this.cloudStatus = 'Ungespeicherte Änderungen';
   this.cloudWrites = this.cloudWrites.catch(() => {}).then(async () => {
     if (this.cloud.session?.uid !== uid) return;
     await this.cloud.save(snapshot, true);
     if (this.cloud.session?.uid !== uid) return;
     if (this.kennyPanel) this.profile = this.load();
     this.mergeLocalNotices();this.profile.notifications=notices.merge(this.profile.notifications,snapshot.profile['notifications']);
     this.profile['companions'] = mergeCompanions(this.profile['companions'], snapshot.profile['companions']);
     write(KEY, JSON.stringify(this.profile));
     this.cloudStatus = '✓ Online gespeichert';
     this.changeDetector.markForCheck();
   }).catch(error => {
     this.cloudStatus = '⚠ Speichern fehlgeschlagen';
     this.cloudMessage = cloudError(error);
     this.changeDetector.markForCheck();
   });
 }
 private save(){this.mergeLocalNotices();write(KEY,JSON.stringify(this.profile));this.queueCloudSave();void this.publishFriendCard();}
 get notificationEvents(){return this.profile.notificationOwner===(this.cloud.session?.uid||null)||(!this.profile.notificationOwner&&!this.cloud.session)?this.profile.notifications||[]:[];}
 get unreadNotifications(){return this.notificationEvents.filter(e=>!e.read).length;}
 get notificationError(){return this.cloudStatus.includes('fehlgeschlagen')?this.cloudStatus:'';}
 private mergeLocalNotices(){
   const local=parse(read(KEY)),uid=this.cloud.session?.uid||null;
   const own=this.profile.notificationOwner===uid||(uid===null&&!this.profile.notificationOwner);
   this.profile.notifications=notices.merge(own?this.profile.notifications:[],isObj(local)&&(local['notificationOwner']||null)===uid?local['notifications']:[]);
   this.profile.notificationOwner=uid;
 }
 private recordNotice(event:NoticeInput){
   try{this.mergeLocalNotices();this.profile.notifications=notices.add(this.profile.notifications,{...event,group:event.group||this.noticeGroup||event.id});}catch{}
 }
 private showNoticeGroup(group:string){
   const events=this.notificationEvents.filter(e=>e.group===group);
   if(!events.length||this.view==='platformer'||this.kennyPanel)return;
   if(events.some(e=>e.importance==='special')&&!this.celebration.length)this.celebration=events.slice().sort((a,b)=>Number(b.id.startsWith('level:')||b.id.endsWith(':level'))-Number(a.id.startsWith('level:')||a.id.endsWith(':level'))||Number(b.importance==='special')-Number(a.importance==='special'));
   else this.toastNotice(events.length===1?events[0].title:events.length+' neue Benachrichtigungen');
 }
 private toastNotice(message:string){this.alert(message);if(this.toastTimer)clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>{if(this.info===message)this.info='';this.changeDetector.markForCheck();},4500);}
 markNotice(id:string|null){this.mergeLocalNotices();this.profile.notifications=notices.mark(this.profile.notifications,id);this.save();}
 openNotice(event:NoticeEvent){
   this.markNotice(event.id);this.notificationsOpen=false;
   const item=this.items.find(i=>i.id===event.item);
   if(event.target==='designer'){if(this.kennyPresent)this.openDinoDesigner();else this.openCompanions();return;}
   if(event.target==='season'){this.openDinoVerse();return;}
   if(event.target==='companions'){this.openCompanions();return;}
   if(event.target==='skill'){this.go('companion-equipment');return;}
   if(item&&this.owns(item)){this.openInventory();this.inventoryGroup=item.group;this.inventorySearch=item.id;return;}
   if(event.target==='shop'&&item&&this.shopUnowned.some(i=>i.id===item.id)){this.go('shop');this.shopMode='discover';this.preview(item);return;}
   if(event.target==='locker'){this.openInventory();return;}
   if(event.id.startsWith('level:'))this.go('profile');else this.go('achievements');
 }
 private readonly onNoticeStorage=(event:StorageEvent)=>{
   if(event.key!==KEY||!event.newValue)return;
   const uid=this.cloud.session?.uid||null,local=parse(event.newValue);
   if(isObj(local)&&(local['notificationOwner']||null)===uid){
     this.profile.notifications=notices.merge(this.profile.notifications,local['notifications']);this.changeDetector.markForCheck();
   }
 };
 private alert(message:string){this.info=message;}

 private async checkOwnAccountNotice():Promise<void>{
   const uid=this.cloud.session?.uid;
   if(!uid||!this.cloudMaySave)return;
   const check=++this.noticeCheckId;
   // Preview works immediately even before the new Firestore rules are live.
   if(new URLSearchParams(window.location.search).get('warningPreview')==='1'&&
      read('studyverse_fairplay_preview_seen_'+uid)!=='1'){
     this.moderationNotice=null;this.noticePreview=true;this.noticeError='';
     this.changeDetector.markForCheck();return;
   }
   try{
     const notice=await this.cloud.readAccountNotice();
     if(this.cloud.session?.uid!==uid||check!==this.noticeCheckId)return;
     const seen=notice?await this.cloud.noticeAcknowledged(notice.id):false;
     if(this.cloud.session?.uid!==uid||check!==this.noticeCheckId)return;
     if(notice&&!seen){
       this.moderationNotice=notice;this.noticePreview=false;this.noticeError='';
     }
   }catch(error){
     // Failing to load the optional moderation UI must not corrupt a save.
     this.noticeError=cloudError(error);
   }finally{this.changeDetector.markForCheck();}
 }
 async acknowledgeAccountNotice():Promise<void>{
   if(this.noticeSaving)return;
   if(this.noticePreview){
     const uid=this.cloud.session?.uid;
     if(uid)write('studyverse_fairplay_preview_seen_'+uid,'1');
     this.noticePreview=false;this.noticeError='';
     this.changeDetector.markForCheck();return;
   }
   if(!this.moderationNotice||!this.cloud.session)return;
   this.noticeSaving=true;this.noticeError='';
   const uid=this.cloud.session.uid,noticeId=this.moderationNotice.id;
   try{
     await this.cloud.acknowledgeNotice(noticeId);
     if(this.cloud.session?.uid===uid&&this.moderationNotice?.id===noticeId)
       this.moderationNotice=null;
   }catch(error){
     this.noticeError='Konnte deine Bestätigung nicht speichern: '+cloudError(error)+'. Bitte erneut versuchen.';
   }finally{this.noticeSaving=false;this.changeDetector.markForCheck();}
 }
 get cloudUser(){return this.cloud.session?.username||'';}
 // Friends directory contains only nickname, avatar and a vanity title.
 // Published numeric scores are excluded: local XP/TT stay unverified.
 private publishFriendCard(rename=false):Promise<void>{
   if(!this.cloudReady||!this.cloudConfigured||!this.cloud.session||
      !this.cloudMaySave||this.cloudHydrating)return Promise.resolve();
   const uid=this.cloud.session.uid;
   const nickname=this.profile.nickname,avatar=this.currentAvatar,title=this.title;
   if(!isAllowedNickname(nickname))return Promise.resolve();
   const showcase=this.ownPublicShowcase();
   const stamp=uid+'|'+nickname+'|'+avatar+'|'+title+'|'+JSON.stringify(showcase);
   if(!rename&&stamp===this.friendProfileStamp)return this.friendSync;
   this.friendSync=this.friendSync.catch(()=>{}).then(async()=>{
     if(this.cloud.session?.uid!==uid||!this.cloudMaySave)return;
     await this.cloud.publishFriendProfile(nickname,avatar,title,rename,showcase);
     this.friendProfileStamp=stamp;
   }).catch(error=>{
     // Directory errors must never prevent saving personal learning progress.
     if(this.view==='friends'){
       this.friendsError='Öffentliches Profil konnte nicht synchronisiert werden: '+cloudError(error);
       this.changeDetector.markForCheck();
     }
   });
   return this.friendSync;
 }

 /** Only publish aggregated academy results, not raw saves, tokens, XP or exercises. */
 private ownPublicShowcase():PublicShowcase {
   const equipped=this.profile.equipped;
   const cosmetics={
     theme:equipped['theme']||'base',frame:equipped['frame']||'none',
     banner:equipped['banner']||'default',font:equipped['font']||'standard',
     atm:equipped['atm']||'none',fx:equipped['fx']||'none'
   };
   const totals:Record<string,number>={'nawi-test-01':13,'nawi-test-02':12,'dsai-test-01':16,'pos-pa-01':20};
   const courses:PublicCourseProgress[]=[];
   for(const trainer of TRAINERS){
     const total=totals[trainer.id];
     if(!total)continue;
     const snapshot=this.snapshot(trainer);
     const completed=isObj(snapshot['courseDone'])?snapshot['courseDone']:{};
     const done=Math.min(total,Object.values(completed).filter(v=>v===true).length);
     if(done>0)courses.push({id:trainer.id,done,total,percent:Math.round(done/total*100)});
   }
   const dino=this.kennyState;
   return {...cosmetics,courses,
     ...(dino.feeds>0?{dino:{id:KENNY_SEASON.id,level:dinoLevel(dino.feeds)}}:{})};
 }
 openPlayerProfile(player:PublicPlayer):void {
   this.selectedPlayer=this.isOwnPlayer(player)
     ?{...player,avatar:this.currentAvatar,title:this.title,level:this.level,
       showcase:this.ownPublicShowcase()}:player;
   this.changeDetector.markForCheck();
 }
 closePlayerProfile():void{this.selectedPlayer=null;this.changeDetector.markForCheck();}
 openUsernameDialog():void{
   this.renameOld='';this.renameNew='';this.renameConfirm='';this.renamePin='';this.renameMessage='';
   this.usernameDialogOpen=true;
 }
 closeUsernameDialog():void{
   if(this.renameBusy)return;
   this.usernameDialogOpen=false;this.renameOld='';this.renameNew='';this.renameConfirm='';this.renamePin='';this.renameMessage='';
 }
 async submitUsernameChange():Promise<void>{
   if(this.renameBusy||!this.cloud.session||!this.cloudMaySave)return;
   const old=this.renameOld.trim().toLowerCase(),next=this.renameNew.trim().toLowerCase();
   this.renameMessage='';
   if(old!==this.cloudUser){this.renameMessage='Dein bisheriger Benutzername stimmt nicht.';return;}
   if(next!==this.renameConfirm.trim().toLowerCase()){this.renameMessage='Die beiden neuen Benutzernamen stimmen nicht überein.';return;}
   if(!isAllowedNickname(next)){this.renameMessage='Bitte wähle einen unbedenklichen Benutzernamen.';return;}
   this.renameBusy=true;
   let renamed=false;
   try{
     await this.syncCloudNow();
     if(this.cloudStatus!=='✓ Online gespeichert')throw Error('Spielstand konnte nicht gespeichert werden. Versuch es später nochmal.');
     await this.cloud.renameUsername(old,next,this.renamePin);
     renamed=true;
     const displayWasLogin=this.profile.nickname.toLowerCase()===old;
     if(displayWasLogin){this.profile.nickname=next;this.nicknameEdit=next;}
     this.save();
     await this.syncCloudNow();
     if(displayWasLogin)await this.cloud.publishFriendProfile(this.profile.nickname,this.currentAvatar,this.title,true,this.ownPublicShowcase());
     this.usernameDialogOpen=false;
     this.renameOld='';this.renameNew='';this.renameConfirm='';this.renamePin='';
     this.alert(this.cloudStatus==='✓ Online gespeichert'
       ?'Benutzername geändert. Beim nächsten Login verwendest du @'+next+'.'
       :'Benutzername geändert. Dein Profil wird beim nächsten Laden erneut synchronisiert.');
   }catch(error){
     if(renamed){
       this.usernameDialogOpen=false;this.renameOld='';this.renameNew='';this.renameConfirm='';this.renamePin='';
       this.alert('Benutzername geändert. Die Profilanzeige konnte noch nicht vollständig synchronisiert werden: '+cloudError(error));
     }else this.renameMessage=cloudError(error);
   }
   finally{this.renameBusy=false;this.changeDetector.markForCheck();}
 }
 playerCosmetic(player:PublicPlayer,group:string):string {
   const value=player.showcase[group as keyof PublicShowcase];
   const item = [...SHOP_ITEMS, ...KENNY_ITEMS, ...LEGACY_OWNED_ITEMS].find(
     (candidate) => candidate.group === group && (candidate.equip || candidate.id) === value,
   );
   return item?this.itemDisplayName(item):group==='theme'?'Studyverse Standard':
     group==='frame'?'Kein Rahmen':group==='banner'?'Standard-Banner':
     group==='font'?'Standardschrift':group==='atm'?'Kein Hintergrund':'Kein Effekt';
 }
 playerCourse(id:string):{name:string;icon:string}{
   const trainer=TRAINERS.find(t=>t.id===id);
   return {name:trainer?.title||'Lernwelt',icon:trainer?.subjectId==='nawi'?'🧪':trainer?.subjectId==='dsai'?'🤖':'♯'};
 }
 private async refreshExclusiveTitle():Promise<void>{
   const uid=this.cloud.session?.uid;
   if(!uid)return;
   try{
     const granted=await this.cloud.hasExclusiveCheaterTitle();
     if(this.cloud.session?.uid!==uid)return;
     this.exclusiveCheaterTitle=granted;
     if(!granted&&this.profile.equipped['title']==='exclusive_title_cheater'){
       this.profile.equipped['title']='';
       this.save();
     }
     this.changeDetector.markForCheck();
   }catch{
     // A temporary directory error must not revoke a previously loaded entitlement.
   }
 }
 async refreshFriends():Promise<void>{
   const uid=this.cloud.session?.uid;
   if(!uid||!this.cloudConfigured){
     this.publicPlayers=[];this.friendsLoading=false;
     this.friendsError='Melde dich mit deinem Studyverse-Cloudkonto an, um alle Spieler zu sehen.';
     this.changeDetector.markForCheck();return;
   }
   this.friendsLoading=true;this.friendsError='';
   this.changeDetector.markForCheck();
   try{
     await this.refreshExclusiveTitle();
     await this.publishFriendCard();
     const entries=await this.cloud.listPublicProfiles();
     if(this.cloud.session?.uid===uid){this.publicPlayers=entries;this.friendsError='';}
   }catch(error){
     if(this.cloud.session?.uid===uid){
       this.publicPlayers=[];
       const explanation=cloudError(error);
       this.friendsError=/PERMISSION_DENIED|403|Berechtigung|blockiert|permissions/i.test(String(error)+' '+explanation)
         ?'Die öffentliche Spielerliste ist noch nicht in den Firestore-Sicherheitsregeln freigeschaltet. Private Spielstände bleiben geschützt.'
         :explanation;
     }
   }finally{this.friendsLoading=false;this.changeDetector.markForCheck();}
 }
 isOwnPlayer(player:PublicPlayer):boolean{return player.uid===this.cloud.session?.uid;}
 // The signed-in player's already loaded progress is fresher than the
 // admin-published directory snapshot, which may still be waiting for a sync.
 displayPlayerLevel(player:PublicPlayer):number|null{
   return this.isOwnPlayer(player)?this.level:player.level;
 }
 get displayedPlayers():PublicPlayer[]{
   return [...this.publicPlayers].sort((a,b)=>
     (this.displayPlayerLevel(b)??-1)-(this.displayPlayerLevel(a)??-1)
     ||a.nickname.localeCompare(b.nickname,'de'));
 }

 private cloudSnapshot():CloudSnapshot{
   const trainers:Record<string,Record<string,unknown>>={...(this.profile.trainerSaves||{})};
   for(const trainer of TRAINERS){
     const local=parse(read(trainer.saveKey));
     if(isObj(local))trainers[trainer.id]=local;
   }
   const snapshot:CloudSnapshot={version:1,profile:{...this.profile,companions:this.companionState,trainerSaves:trainers},trainers};
   const daily=parse(read(CLOUD_DAILY_KEY));
   if(daily!==null)snapshot.daily=daily;
   const bridge=parse(read(BRIDGE));
   if(isObj(bridge))snapshot.bridge=bridge;
   return snapshot;
 }

 /** Persist only pending equipment slots for this Cloud UID across same-tab Verse trips.
  * No XP, tokens or trainer data can enter this buffer. */
 private pendingEquipment(uid:string):Record<string,string>{
  try{
   const raw=parse(sessionStorage.getItem(EQUIP_PENDING));
   if(!isObj(raw)||raw['uid']!==uid||!isObj(raw['slots']))return {};
   const slots=new Set(['theme','frame','atm','font','banner','fx','avatar','title']);
   return Object.fromEntries(Object.entries(raw['slots']).filter(([key,value])=>
    slots.has(key)&&typeof value==='string'&&value.length<80)) as Record<string,string>;
  }catch{return {};}
 }
 private rememberEquipment(slot:string):void{
  const uid=this.cloud.session?.uid;
  if(!uid)return;
  try{
   sessionStorage.setItem(EQUIP_PENDING,JSON.stringify({
    uid,slots:{...this.pendingEquipment(uid),[slot]:this.profile.equipped[slot]}
   }));
  }catch{}
 }
 private confirmEquipmentSave(uid:string,saved:Record<string,string>):void{
  const pending=this.pendingEquipment(uid);
  if(Object.keys(pending).length&&Object.entries(pending).every(([slot,value])=>saved[slot]===value))
   try{sessionStorage.removeItem(EQUIP_PENDING);}catch{}
 }

 private useCloudSnapshot(snapshot:CloudSnapshot){
   if (this.cloud.session?.uid && this.profile['companionOwnerUid'] === this.cloud.session.uid) {
     snapshot.profile['companions'] = mergeCompanions(snapshot.profile['companions'], this.profile['companions']);
   }
   const noticeUid=this.cloud.session?.uid||null;
   snapshot.profile['notifications']=notices.merge(snapshot.profile['notifications'],this.profile.notificationOwner===noticeUid?this.profile.notifications:[]);
   snapshot.profile['notificationOwner']=noticeUid;
   this.notificationsOpen=false;this.celebration=[];
   snapshot.profile['companionOwnerUid'] = this.cloud.session?.uid || null;
   if(!validStudyverse(snapshot.profile))throw Error('Ungültiger Cloud-Spielstand. Der lokale Stand bleibt erhalten.');
   const pending=this.cloud.session?.uid?this.pendingEquipment(this.cloud.session.uid):{};
   if(Object.keys(pending).length)snapshot.profile['equipped']={...snapshot.profile['equipped'] as Record<string,string>,...pending};
   const previous=this.currentBackupSnapshot();
   // A Verse writes its completed lessons locally before returning here.
   // Never overwrite that still-pending bridge with an older Cloud snapshot.
   const pendingBridge=parse(read(BRIDGE));
   const pendingTrainer=isObj(pendingBridge)
     ?TRAINERS.find(t=>t.id===pendingBridge['id']&&t.saveKey===pendingBridge['saveKey'])
     :undefined;
   const pendingState=pendingTrainer?parse(read(pendingTrainer.saveKey)):null;
   const remoteTrainer=pendingTrainer?snapshot.trainers[pendingTrainer.id]:null;
   const preserveReturn=!!pendingTrainer&&isObj(pendingState)
     &&typeof pendingState['xp']==='number'&&typeof pendingState['coins']==='number'
     &&(!isObj(remoteTrainer)||safe(pendingState['xp'])>=safe(remoteTrainer['xp']));
   try{
     write(RESTORE,JSON.stringify(previous));
     write(KEY,JSON.stringify(snapshot.profile));
     for(const trainer of TRAINERS){
       if(preserveReturn&&trainer.id===pendingTrainer?.id)continue;
       const saved=snapshot.trainers[trainer.id];
       if(isObj(saved))write(trainer.saveKey,JSON.stringify(saved));
       else localStorage.removeItem(trainer.saveKey);
     }
     if(snapshot.daily!==undefined)write(CLOUD_DAILY_KEY,JSON.stringify(snapshot.daily));
     else localStorage.removeItem(CLOUD_DAILY_KEY);
     if(preserveReturn)write(BRIDGE,JSON.stringify(pendingBridge));
     else if(isObj(snapshot.bridge))write(BRIDGE,JSON.stringify(snapshot.bridge));
     else localStorage.removeItem(BRIDGE);
     write(INTRO,'1');
   }catch(e){
     this.writeBackupSnapshot(previous);
     throw e;
   }
   this.profile=this.load();this.nicknameEdit=this.profile.nickname;
  this.checkRewardUnlocks();
  this.intro=false;this.importOpen=false;
   this.syncTrainer();
 }
 private queueCloudSave(){
   if(!this.cloudReady||!this.cloud.session||this.cloudHydrating||!this.cloudMaySave)return;
   if(this.cloudTimer!==null)clearTimeout(this.cloudTimer);
   this.cloudStatus='Ungespeicherte Änderungen';
   this.cloudTimer=setTimeout(()=>{this.cloudTimer=null;void this.syncCloudNow();},1000);
 }
 async syncCloudNow():Promise<void>{
   if(!this.cloud.session||this.cloudHydrating||!this.cloudMaySave){
     if(this.cloud.session&&!this.cloudMaySave)this.cloudMessage='Cloud-Stand nicht geladen. Bitte die Seite neu öffnen, bevor du synchronisierst.';
     return;
   }
   if(this.cloudTimer!==null){clearTimeout(this.cloudTimer);this.cloudTimer=null;}
   const uid=this.cloud.session.uid;
   const snapshot=this.cloudSnapshot();
   this.cloudWrites=this.cloudWrites.catch(()=>{}).then(async()=>{
     if(this.cloud.session?.uid!==uid)return;
     await this.cloud.save(snapshot);
     if (this.cloud.session?.uid === uid) {
       this.confirmEquipmentSave(uid,snapshot.profile['equipped'] as Record<string,string>);
       this.mergeLocalNotices();this.profile.notifications=notices.merge(this.profile.notifications,snapshot.profile['notifications']);
       this.profile['companions'] = mergeCompanions(this.profile['companions'], snapshot.profile['companions']);
       write(KEY, JSON.stringify(this.profile));
     }
     this.cloudStatus='✓ Online gespeichert';
     this.changeDetector.markForCheck();
   }).catch(error=>{
     this.cloudStatus='⚠ Speichern fehlgeschlagen';
     this.cloudMessage=cloudError(error);
     this.changeDetector.markForCheck();
   });
   await this.cloudWrites;
 }
 private async startCloud(){
   try{
     await this.cloud.initialize();
     this.cloudConfigured=this.cloud.configured;
     if(this.cloud.session){
       this.cloudHydrating=true;
       const remote=await this.cloud.load();
       if(remote)this.useCloudSnapshot(remote);
       else{this.syncTrainer();this.checkRewardUnlocks();}
       if(this.profile.nickname==='Explorer'&&this.cloud.session?.username){
         this.profile.nickname=this.cloud.session.username;
         this.nicknameEdit=this.profile.nickname;
         write(KEY,JSON.stringify(this.profile));
       }
       this.cloudMaySave=true;
       this.cloudHydrating=false;
       this.cloudStatus='✓ Online geladen';
       this.settleKennyIfExpired();
     }
   }catch(e){
     this.cloudMessage=cloudError(e);this.cloudStatus='⚠ Cloud-Laden fehlgeschlagen';
     this.cloudMaySave=false;this.cloudHydrating=false;
     if(this.cloud.session)this.cloudMode='login';
   }finally{
     this.cloudConfigured=this.cloud.configured;this.cloudReady=true;
     if(this.cloud.session&&this.cloudMaySave){
       void this.checkOwnAccountNotice();
       void this.refreshExclusiveTitle().then(()=>this.publishFriendCard());
       this.queueCloudSave();
     }
     this.changeDetector.markForCheck();
   }
 }
 private freshCloudAccount(){
   // Client-editable browser progress is never a valid initial cloud balance.
   const existing=this.currentBackupSnapshot();
   const hasLocal=this.profile.xp>0||this.profile.tokens>0||this.profile.inventory.length>0
     ||TRAINERS.some(t=>isObj(parse(read(t.saveKey))));
   if(hasLocal)
     write(LOCAL_ARCHIVE,JSON.stringify({savedAt:new Date().toISOString(),profile:existing.profile,trainers:existing.trainers}));
   this.clearDeviceProgress();
   this.profile=initial();
   this.grantChristmasGifts();
   if(this.cloud.session?.username)this.profile.nickname=this.cloud.session.username;
   this.nicknameEdit=this.profile.nickname;
   write(KEY,JSON.stringify(this.profile));
   this.intro=false;write(INTRO,'1');
 }
 get hasLocalArchive(){return isObj(parse(read(LOCAL_ARCHIVE)));}
 exportLocalArchive(){
   const backup=read(LOCAL_ARCHIVE);
   if(!backup){this.alert('Kein früherer lokaler Spielstand archiviert.');return;}
   const blob=new Blob([backup],{type:'application/json'});
   const url=URL.createObjectURL(blob),link=document.createElement('a');
   link.href=url;link.download='studyverse-alter-lokaler-spielstand.json';link.click();
   URL.revokeObjectURL(url);
 }
 async submitCloudAccount(){
   if(this.cloudBusy)return;
   const registering=this.cloudMode==='register';
   const offlineProgress=this.profile.xp>0||this.profile.tokens>0||this.profile.inventory.length>0
     ||TRAINERS.some(t=>isObj(parse(read(t.saveKey))));
   if(registering&&offlineProgress&&!window.confirm(
      'Sicherheitsupdate: Neue Cloud-Accounts starten mit 0 XP und 0 TastyTokens. Dein bisheriger lokaler Stand wird als Offline-Archiv gesichert, aber nicht hochgeladen. Möchtest du fortfahren?'
   ))return;
   this.cloudBusy=true;this.cloudMessage='';this.cloudHydrating=true;this.cloudMaySave=false;
   let authenticated=false;
   try{
     if(registering){
       this.cloudStage='Account wird erstellt …';
       await this.cloud.register(this.cloudUsername,this.cloudPin);
       authenticated=true;
       this.cloudStage='Spielstand wird online gespeichert …';
       this.changeDetector.markForCheck();
       // A new online account must not inherit altered localStorage/JSON values.
       this.freshCloudAccount();
       await this.cloud.save(this.cloudSnapshot());
     }else{
       this.cloudStage='Anmeldedaten werden geprüft …';
       await this.cloud.login(this.cloudUsername,this.cloudPin);
       authenticated=true;
       this.cloudStage='Cloud-Spielstand wird geladen …';
       this.changeDetector.markForCheck();
       const remote=await this.cloud.load();
       if(remote)this.useCloudSnapshot(remote);
       else {
         // Existing credentials without a saved server profile are also new;
         // never seed them from an editable offline snapshot.
         this.freshCloudAccount();
         this.alert('🔒 Neues Cloud-Profil startet mit 0 XP/TT. Der vorherige Browser-Spielstand wurde nur lokal archiviert.');
         await this.cloud.save(this.cloudSnapshot());
       }
     }
     if(this.profile.nickname==='Explorer'&&this.cloud.session?.username){
       this.profile.nickname=this.cloud.session.username;
       this.nicknameEdit=this.profile.nickname;
       write(KEY,JSON.stringify(this.profile));
       await this.cloud.save(this.cloudSnapshot());
     }
     this.cloudMaySave=true;this.cloudStatus='✓ Online gespeichert';this.cloudPin='';this.cloudUsername='';
     this.settleKennyIfExpired();
     // Publishing happens after hydration finishes; otherwise registration
     // inadvertently suppresses creation of the player's friends card.
     void this.checkOwnAccountNotice();
     this.cloudMessage='';
   }catch(e){
     this.cloudMessage=cloudError(e);
     if(registering&&authenticated){
       // Firebase may have created the account even when the first Firestore write fails.
       // Do not delete the session or local progress; a retry is safe and idempotent.
       this.cloudMaySave=true;
       this.cloudStatus='⚠ Cloud-Speichern fehlgeschlagen';
       this.alert('Dein Account wurde erstellt, aber der Spielstand ist noch nicht online bestätigt: '+this.cloudMessage+' Lade die Seite erneut, um die Speicherung zu prüfen.');
     }else if(authenticated){
       // Loading an existing account failed: never overwrite the remote save with a stale local profile.
       this.cloudMaySave=false;
       this.cloudStatus='⚠ Cloud-Laden fehlgeschlagen';
       this.alert('Login erfolgreich, aber Cloud-Spielstand nicht geladen: '+this.cloudMessage+' Lade die Seite erneut.');
     }
   }finally{
     this.cloudHydrating=false;this.cloudBusy=false;this.cloudStage='';
     // Successful registration and login both create/repair the owner's
     // public social card after the private save finished hydrating.
     // Never publish client-editable XP/TT or overwrite legacy levels.
     if(this.cloud.session&&this.cloudMaySave&&this.cloudStatus==='✓ Online gespeichert'){
       this.queueCloudSave();
       void this.refreshExclusiveTitle().then(()=>this.publishFriendCard());
     }
     // Angular's zoneless change detection needs an explicit notification after fetch promises.
     // Notify it when cloud data is loaded, so the login modal closes without an extra click.
     this.changeDetector.markForCheck();
   }
 }
 private clearDeviceProgress(){
   for(const trainer of TRAINERS)localStorage.removeItem(trainer.saveKey);
   for(const key of [KEY,CHEM,BRIDGE,CLOUD_DAILY_KEY,RESTORE])localStorage.removeItem(key);
 }
 async logOutCloud(){
   if(!this.cloud.session)return;
   await this.syncCloudNow();
   if(!this.cloudMaySave||this.cloudStatus==='⚠ Speichern fehlgeschlagen'){
     this.alert('Cloud-Speicherung fehlgeschlagen. Exportiere zur Sicherheit ein Backup und versuche es erneut, bevor du dich abmeldest.');
     return;
   }
   this.notificationsOpen=false;this.celebration=[];this.cloud.signOut();this.cloudMaySave=false;this.publicPlayers=[];this.selectedPlayer=null;this.friendsError='';this.friendProfileStamp='';this.exclusiveCheaterTitle=false;this.moderationNotice=null;this.noticePreview=false;this.noticeError='';this.noticeCheckId++;this.clearDeviceProgress();
   this.profile=initial();this.nicknameEdit=this.profile.nickname;
   this.cloudMode='login';this.cloudStatus='Abgemeldet';this.cloudMessage='';
   this.view='dashboard';this.intro=false;write(INTRO,'1');
   this.changeDetector.markForCheck();
 }

 get level(){return levelFor(this.profile.xp);}
 get levelBegin(){return (this.level-1)**2*110;}
 get levelEnd(){return this.level**2*110;}
 get levelProgress(){return Math.min(100,Math.round(100*(this.profile.xp-this.levelBegin)/(this.levelEnd-this.levelBegin)));}
 get subjectsAll():Subject[]{
   return [...SUBJECTS,...(this.profile.customSubjects||[]).map(s=>({id:s.id,name:s.name,short:s.name.slice(0,4).toUpperCase(),icon:s.emoji,group:'Andere',color:'#c6a7ff',desc:'Deine eigene Lernwelt.'}))];
 }
 get selectedSubject(){return this.subjectsAll.find(s=>s.id===this.selected);}
 // Playable worlds always lead. Chemverse, Dsaiverse and the next-up C# world
 // retain their intended positions; newly registered trainers become visible automatically.
 get orderedSubjects():Subject[]{
   const all=this.subjectsAll;
   const pinned:Record<string,number>={nawi:0,dsai:1,pos:2,mat:3,wmc:4};
   const position=(s:Subject)=>pinned[s.id]??(100+all.indexOf(s));
   return [...all].sort((a,b)=>
     Number(this.subjectHasTrainer(b.id))-Number(this.subjectHasTrainer(a.id))
     ||position(a)-position(b));
 }
 get activeSubjects(){return this.orderedSubjects.filter(s=>this.subjectHasTrainer(s.id));}
 get dashboardResume(){
   return TRAINERS.map(trainer=>{
     const save=this.snapshot(trainer);
     const lessons=this.metricProgress(trainer.id,'academy'),boss=this.metricProgress(trainer.id,'boss');
     const solved=isObj(save['solved'])?Object.values(save['solved']).some(Boolean):false;
     const date=this.profile.activity.find(a=>a.label===trainer.title+' · Lernrunde')?.date||'';
     return {trainer,lessons,boss,started:lessons>0||boss>0||solved||safe(save['xp'])>0,date};
   }).filter(e=>e.started).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0)).slice(0,3);
 }
 trackDashboardTrainer(_index:number,entry:{trainer:TrainerDef}){return entry.trainer.id;}
 get dashboardLearningActivity(){return this.profile.activity.filter(a=>TRAINERS.some(t=>a.label===t.title+' · Lernrunde')).slice(0,2);}

 get filteredSubjects(){return this.orderedSubjects.filter(s=>(this.group==='Alle'||s.group===this.group)&&
 (s.name+' '+s.short+' '+s.desc).toLowerCase().includes(this.search.toLowerCase().trim()));}
 get drops(){return SHOP_DROPS.filter(d=>d.status==='live');}
 get selectedDrop(){return this.drops.find(d=>d.id===this.shopDrop)||this.drops[0];}
 get dropItems(){return this.items.filter(i=>i.drop===this.selectedDrop.id);}
 get dropOwned(){return this.dropItems.filter(i=>this.owns(i)).length;}
 dropItemCount(id:string){return this.items.filter(i=>i.drop===id).length;}
 dropOwnedCount(id:string){return this.items.filter(i=>i.drop===id&&this.owns(i)).length;}
 get shopLoading(){return !this.cloudReady||this.cloudHydrating||(this.cloudConfigured&&(!this.cloud.session||!this.cloudMaySave));}
 get shopUnowned(){return SHOP_ITEMS.filter(i=>i.cost>0&&i.group!=='dinoSkin'&&this.drops.some(d=>d.id===i.drop)&&!this.owns(i));}
 get shopFilterCount(){return Number(this.shopGroup!=='Alle')+Number(this.shopDrop!=='Alle')+Number(this.shopSort!=='default');}
 setShopMode(mode:'buyable'|'discover'){this.shopMode=mode;this.closePreview();}
 resetShopFilters(){this.shopGroup='Alle';this.shopDrop='Alle';this.shopSort='default';this.closePreview();}
 trackShopItem(_index:number,item:ShopItem){return item.id;}
 canShopBuy(item:ShopItem){return !this.shopLoading&&this.shopUnowned.some(i=>i.id===item.id)&&this.isUnlocked(item)&&this.profile.tokens>=item.cost;}
 buyShopItem(item:ShopItem){if(this.canShopBuy(item))this.buyOrEquip(item);}
 itemProgressPercent(item:ShopItem):number{
   if(this.owns(item)||this.isUnlocked(item))return 100;
   if(item.drop==='global')return Math.min(100,Math.floor(100*this.level/(item.level||1)));
   if(!item.requirement)return 0;
   // Verse item progress depends entirely on study achievements; global items use player level.
   return Math.min(100,Math.floor(100*this.metricProgress(item.drop,item.requirement.metric)/item.requirement.value));
 }
 groupLabel(group:string):string{
   const labels:Record<string,string>={theme:'Themes',atm:'Hintergründe',avatar:'Avatare',frame:'Rahmen',font:'Schriften',banner:'Banner',title:'Titel',fx:'Effekte',dinoSkin:'Dino-Skins'};
   return labels[group]||group;
 }
 // The product category belongs in its readable name, not only in tiny metadata.
 // Item IDs and stored base names are deliberately unchanged for old inventories.
 itemTypeName(group:string):string{
   const labels:Record<string,string>={theme:'Theme',atm:'Hintergrund',avatar:'Avatar',frame:'Rahmen',font:'Schriftart',banner:'Banner',title:'Titel',fx:'Effekt',dinoSkin:'Skin'};
   return labels[group]||'Cosmetic';
 }
 itemNameSuffix(item:ShopItem):string{
   if(item.id==='kenny_avatar'||item.id.startsWith('kenny_avatar_')||item.id.startsWith('kenny_skin_'))return '';
   const type=this.itemTypeName(item.group);
   const endings=item.group==='font'?['schrift','schriftart']:[type.toLocaleLowerCase('de')];
   const name=item.name.trim().toLocaleLowerCase('de');
   return endings.some(suffix=>name===suffix||name.endsWith(' '+suffix)||name.endsWith('-'+suffix))?'':type;
 }
 itemDisplayName(item:ShopItem):string{
   const suffix=this.itemNameSuffix(item);
   return suffix?item.name+' '+suffix:item.name;
 }

 get dropUnlocked(){return this.dropItems.filter(i=>this.owns(i)||this.isUnlocked(i)).length;}
 get filteredItems(){return this.shopLoading?[]:this.shopUnowned.filter(i=>(this.shopMode==='discover'||this.isUnlocked(i))&&(this.shopGroup==='Alle'||i.group===this.shopGroup)&&(this.shopDrop==='Alle'||i.drop===this.shopDrop)).sort((a,b)=>this.shopSort==='price'?a.cost-b.cost||a.name.localeCompare(b.name,'de'):this.shopSort==='name'?a.name.localeCompare(b.name,'de'):Number(this.isUnlocked(b))-Number(this.isUnlocked(a))||this.sortRequirement(a)-this.sortRequirement(b)||a.name.localeCompare(b.name,'de'));}
 private sortRequirement(item:ShopItem){return item.drop==='global'?(item.level||1)*10:(item.requirement?.value||0);}
 get shopCategories(){return ['Alle',...new Set(SHOP_ITEMS.filter(i=>i.cost>0&&i.group!=='dinoSkin'&&this.drops.some(d=>d.id===i.drop)).map(i=>i.group))];}
 get selectedCategoryHasItems(){return this.shopGroup==='Alle'||this.dropItems.some(i=>i.group===this.shopGroup);}
 chooseDrop(id:string){if(id!=='Alle'&&!this.drops.some(d=>d.id===id))return;this.shopDrop=id;this.closePreview();}
 metricProgress(drop:string,metric:ShopRequirement['metric']):number{
   const trainer=TRAINERS.find(t=>t.id===drop);if(!trainer)return 0;
   const save=this.snapshot(trainer),solved=isObj(save['solved'])?save['solved']:{};
   if(metric==='fossilQuiz')return drop==='nawi-test-02'?fossilQuizProgress(save):0;
   if(drop==='maths-sa-01'){
    // MathsVerse awards now use whole book exercises, original descriptors and lessons.
    if(metric==='academy'||metric==='book'||metric==='descriptor'||metric==='boss')return mathsProgress(save,metric);
    return 0; // Legacy Maths quiz/draw counters must not unlock items.
   }
   if(metric==='academy')return Object.values(isObj(save['courseDone'])?save['courseDone']:{}).filter(Boolean).length;
   if(metric==='boss')return safe(save['bestBoss']);
   const prefix=({quiz:'q',draw:'d',reaction:'r',sorter:'s',pipeline:'p',forecast:'f'} as Record<ShopRequirement['metric'],string>)[metric]||'';
   return Object.keys(solved).filter(k=>k.startsWith(prefix)&&!!solved[k]).length;
 }
 isUnlocked(item:ShopItem):boolean{
   if(this.owns(item))return true;
   // Only universal cosmetics are gated by the player profile level.
   if(item.drop==='global')return this.level>=(item.level||1);
   if(!item.requirement)return false;
   return this.metricProgress(item.drop,item.requirement.metric)>=item.requirement.value;
 }
 requirementLabel(item:ShopItem):string{
   if(item.drop==='global')return 'Ab Profil-Level '+(item.level||1);
   const r=item.requirement;if(!r)return 'Drop noch nicht verfügbar';
   const value=this.metricProgress(item.drop,r.metric);
   const captions={academy:'Lernlektionen',book:'vollständig gelöste Buchbeispiele',descriptor:'richtig gelöste Deskriptor-Aufgaben',quiz:'Quizfragen',draw:'Code- oder Zeichenaufgaben',reaction:'Reaktionsaufgaben',sorter:'Data-Sorter-Aufgaben',pipeline:'Prozess-Puzzles',forecast:'Festival-Prognosen',fossilQuiz:'Erdöl-Quizfragen',boss:'Boss-Ergebnis'};
   const proof=r.metric==='boss'?'Boss: '+value+'% / '+r.value+'%':value+'/'+r.value+' '+captions[r.metric];
   return proof;
 }
 get dropDescription(){return this.shopDrop==='global'?'Freischaltungen durchs globale Profil-Level':'Freischaltungen durch echten Fortschritt im jeweiligen Test';}
 get shopAchievementStatus(){
   // This shows ONLY rewards that can still be earned, not the lifetime reward pool.
   const trainer=TRAINERS.find(t=>t.id===this.shopDrop) || TRAINERS[0];
   const save=this.snapshot(trainer);
   const open=trainer.achievements.filter(a=>achievementValue(a,save)<a.target);
   return {trainer:trainer.title,total:trainer.achievements.length,
     done:trainer.achievements.length-open.length,remaining:open.length,
     reward:open.reduce((sum,a)=>sum+a.reward,0)};
 }
 get dailyChem(){
   // Global daily budget: 20 quiz payouts and one boss payout shared by all Ver(s)es.
   // Include earlier per-trainer payouts when migrating from the original single-subject daily system.
   const now=new Date();
   const date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
   const global=parse(read('studyverse_shared_daily_v1'));
   const unique=new Set<string>(),valid=isObj(global)&&global['date']===date;
   if(valid&&Array.isArray(global['quizIds']))for(const id of global['quizIds']){
     if(typeof id==='string')unique.add(id);
   }
   let boss=valid&&global['bossPaid']===true;
   for(const trainer of TRAINERS){
     const snap=this.snapshot(trainer),daily=isObj(snap['dailyCoin'])?snap['dailyCoin']:{};
     if(daily['date']!==date)continue;
     if(Array.isArray(daily['quizIds']))for(const id of daily['quizIds']){
       if(typeof id==='string')unique.add(id.includes(':')?id:(trainer.subjectId==='nawi'?'chem:':'dsai:')+id);
     }
     boss=boss||daily['bossPaid']===true;
   }
   const count=Math.min(20,unique.size);
   return {questions:count,boss,quizRemaining:(20-count)*10,bossRemaining:boss?0:100};
 }
 get shopCollectionCost(){return this.dropItems.filter(i=>!this.owns(i)).reduce((n,i)=>n+i.cost,0);}
 get shopTokenGap(){return Math.max(0,this.shopCollectionCost-this.profile.tokens);}
 openKennyVerse(mode:'quiz'|'boss'='quiz'){
   this.kennyClock=Date.now();
   if(!this.kennyPresent){
     this.openCompanions();
     this.alert('Kennyverse ist nur während Kennys Season oder mit Kenny als dauerhaftem Level-5-Begleiter erreichbar.');
     return;
   }
   const url=new URL('kennyverse/index.html',document.baseURI);
   url.searchParams.set('mode',mode);
   window.location.assign(url.href);
 }
 previewPosition = 100;
 preview(item: ShopItem) {
   this.previewPosition = 100;
   this.previewed = item;
 }
 closePreview() {
   this.previewed = null;
 }

 get categories(){return ['Alle','Informatik','Naturwissenschaften','Wirtschaft','Gesellschaft','Andere'];}
 get claimed(){return this.ownedCatalogItems.length;}
 get ownedCatalogItems(){return [...this.items,...LEGACY_OWNED_ITEMS].filter(item=>item.group!=='dinoSkin'&&this.owns(item));}
 get inventoryDrops(){return ['Alle',...new Set(this.ownedCatalogItems.map(item=>item.drop))];}
 get inventoryCategories(){
   return ['Alle',...new Set(this.ownedCatalogItems.filter(item=>this.inventoryDrop==='Alle'||item.drop===this.inventoryDrop).map(item=>item.group))];
 }
 get inventoryItems(){
   const query=this.inventorySearch.trim().toLocaleLowerCase('de');
   return this.ownedCatalogItems.filter(item=>
      (this.inventoryDrop==='Alle'||item.drop===this.inventoryDrop) &&
      (this.inventoryGroup==='Alle'||item.group===this.inventoryGroup) &&
      (!query||(this.itemDisplayName(item)+' '+item.desc+' '+this.groupLabel(item.group)).toLocaleLowerCase('de').includes(query))
   ).sort((a,b)=>Number(this.active(b))-Number(this.active(a))||a.name.localeCompare(b.name,'de'));
 }
 get inventoryCards(): InventoryCard[] {
   return this.ownedCatalogItems.slice().sort((a,b)=>Number(this.active(b))-Number(this.active(a))||a.name.localeCompare(b.name,'de')).map((item) => ({
     item,
     equipped: this.active(item),
     collection: this.dropLabel(item.drop),
     category: this.groupLabel(item.group),
     nameSuffix: this.itemNameSuffix(item),
     sourceLabel: this.isKennyReward(item) ? 'Durch Kenny, den Raptor freigeschaltet' : '',
   }));
 }

 get inventoryDropOptions(): InventoryOption[] {
   return this.inventoryDrops.map((value) => ({
     value,
     label: value === 'Alle' ? 'Alle Verses' : this.dropLabel(value),
   }));
 }

 get inventoryCategoryOptions(): InventoryOption[] {
   return this.inventoryCategories.map((value) => ({
     value,
     label: value === 'Alle' ? 'Alle Kategorien' : this.groupLabel(value),
   }));
 }
 get lockerDefaults(){return defaultEquip();}
 get lockerCompanionItems(){return COMPANION_ITEMS.filter(item=>countItem(this.companionState,item.id)>=50);}
 equipLockerCosmetic(item:ShopItem){if(this.owns(item))this.buyOrEquip(item);}
 get inventoryEquippedCount(){return this.ownedCatalogItems.filter(item=>this.active(item)).length;}
 previewDropLabel(id:string):string {
   const labels:Record<string,string>={
     global:'STUDYVERSE GLOBAL',
     'nawi-test-01':'CHEMVERSE DROP',
     'nawi-test-02':'CHEMVERSE · 2. TEST',
     'dsai-test-01':'DSAIVERSE DROP',
     'pos-pa-01':'SHARPVERSE DROP',
     'maths-sa-01':'MATHSVERSE DROP',
     'wmc-pa-01':'WEBVERSE DROP',
     'christmas-2026':'WEIHNACHTSGESCHENK 2026'
   };
   return labels[id]||(this.dropLabel(id)+' DROP').toLocaleUpperCase('de');
 }
 dropLabel(id:string){
   const names:Record<string,string>={
     'nawi-test-01':'1. NAWI Test','nawi-test-02':'2. NAWI Test','dsai-test-01':'1. DSAI Test',
     'pos-pa-01':'1. POS PA',
     'christmas-2026':'Weihnachten 2026',
     [KENNY_SEASON.id]:`Dinoverse – Season ${KENNY_SEASON.season}`
   };
   return names[id]||this.drops.find(drop=>drop.id===id)?.title||
     (id==='maths-hw-02'?'MathsVerse · Archiv':id==='maths-sa-01'?'MathsVerse · 1. SA':id==='exclusive'?'Exklusiv':id);
 }
 changeInventoryDrop(id:string){this.inventoryDrop=id;this.inventoryGroup='Alle';}
 setShopTab(tab:'catalog'|'inventory'|'kenny'|'designer'){
   this.shopTab=tab;this.previewed=null;this.kennyClock=Date.now();if(tab==='catalog'){this.shopMode='buyable';this.resetShopFilters();}
   if(tab==='inventory'){this.inventoryGroup='Alle';this.inventorySearch='';}
   if(tab==='kenny')this.settleKennyIfExpired();
   window.scrollTo({top:0,behavior:'instant'});
 }
 openInventory(){this.go('shop');this.setShopTab('inventory');}
 openCompanions(){this.go('companions');}
 closeKennyPlatformer(): void {
   this.openCompanions();
   history.replaceState(null, '', window.location.pathname + window.location.search);
 }
 openDinoVerse(){
   this.kennyClock=Date.now();
   if(!this.kennyPresent){this.openCompanions();return;}
   this.go('shop');this.setShopTab('kenny');
 }
 openDinoDesigner(){
   this.kennyClock=Date.now();
   if(!this.kennyPresent){this.openCompanions();return;}
   if(this.view==='shop'&&this.shopTab==='designer')return;
   this.kennyDesignerReturn=this.view==='shop'&&this.shopTab==='inventory'?'inventory':this.view==='shop'&&this.shopTab==='kenny'?'kenny':'companions';
   this.go('shop');this.setShopTab('designer');
 }
 closeDinoDesigner(){
   if(this.kennySkinSaving)return;
   if(this.kennyPanel==='designer'){
     if(window.parent!==window)window.parent.postMessage({type:'studyverse-kenny-designer-close'},window.location.origin);
     else window.location.assign('kennyverse/index.html');
     return;
   }
   if(this.kennyDesignerReturn==='inventory')this.openInventory();
   else if(this.kennyDesignerReturn==='kenny')this.openDinoVerse();
   else this.openCompanions();
 }
 get kennySeason(){return KENNY_SEASON;}
 readonly kennyEventItems=KENNY_EVENT_ITEMS;
 get kennyOwnedEventIds():string[]{return KENNY_EVENT_ITEMS.filter(item=>this.owns(item)).map(item=>item.id);}
 get kennyState():DinoSeasonState{return normalizeDinoState(this.profile.dinoSeasons?.[KENNY_SEASON.id]);}
 get kennyLevel():number{return dinoLevel(this.kennyState.feeds);}
 get kennyVisualLevel():number{return dinoLevel(this.kennyVisibleFeeds??this.kennyState.feeds);}
 get kennyActive():boolean{return isKennyActive(this.kennyClock);}
 get kennyPermanent():boolean{return kennyStaysAfterSeason(this.kennyState);}
 get kennyPresent():boolean{return hasKennyCompanion(this.kennyState,this.kennyClock);}
 get kennyMovedOn():boolean{return !this.kennyPresent;}
 get kennyCountdown():string{return kennyCountdown(this.kennyClock);}
 get kennyRemainingFeeds():number{return Math.max(0,nextDinoLevel(this.kennyState.feeds)-this.kennyState.feeds);}
 get kennyProgress():number{
   if(this.kennyLevel===5)return 100;
   const begin=KENNY_THRESHOLDS[this.kennyLevel-1],end=KENNY_THRESHOLDS[this.kennyLevel];
   return Math.round(100*(this.kennyState.feeds-begin)/(end-begin));
 }
 readonly kennyPortrait=kennyPortrait;
 get kennySkin():DinoSeasonState['skin']{
   const selected=this.kennyState.skin;
   return selected==='blue'||this.profile.inventory.includes('kenny_skin_'+selected)?selected:'blue';
 }
 get kennySkins(){return [{id:'blue',name:'Kenny Blau',icon:'💙',owned:true},
   ...KENNY_EVENT_ITEMS.filter(i=>i.group==='dinoSkin').map(i=>({id:i.equip||'',name:i.name,icon:i.icon,owned:this.owns(i)}))];}
 get kennyPools(){return eligibleDinoItems(SHOP_ITEMS,new Set(this.profile.inventory));}
 get kennyOdds(){return actualDinoOdds(this.kennyLevel,this.kennyPools);}
 get kennyPoolEmpty(){return !Object.values(this.kennyPools).some(items=>items.length);}
 get kennyCanFeed(){return this.kennyActive&&!this.kennyBusy&&!this.kennyReveals.length&&
   this.profile.tokens>=KENNY_SEASON.price&&this.cloudReady&&
   (!this.cloudConfigured||!!this.cloud.session&&this.cloudMaySave);}
 get kennyCashback():number{return cashbackDue(this.kennyState);}
 get kennyAllSkinsOwned():boolean{return this.kennySkins.every(skin=>skin.owned);}
 get kennyRegularExclusivesComplete():boolean{
   return KENNY_EVENT_ITEMS.filter(item=>item.id!=='kenny_skin_zebra'&&item.id!=='kenny_skin_reindeer').every(item=>this.owns(item));
 }
 get kennyZebraChance():number{
   return KENNY_ODDS[Math.max(0,Math.min(4,this.kennyLevel-1))].zebra;
 }
 get kennyZebraChanceLabel():string{
   return this.kennyZebraChance.toLocaleString('de-AT',{maximumFractionDigits:1});
 }
 get kennyPoolPreview() {
   const pools = this.kennyPools;
   const categories = [
     { key: 'event', name: 'Saisonexklusiv' },
      { key: 'reindeer', name: 'Rentier-Kenny' },
     { key: 'large', name: 'Prestige-Items' },
     { key: 'medium', name: 'Mittlere Items' },
     { key: 'small', name: 'Kleine Items' },
   ] as const;

   return categories.map((category) => ({
     ...category,
     items: category.key === 'event' ? [...pools.event, ...pools.zebra] : pools[category.key],
     chance: this.kennyOdds[category.key],
   }));
 }
 get kennyCurrentReveal(): KennyReveal | null {
   return this.kennyReveals[0] ?? null;
 }
 get visibleKennyReveal(): KennyReveal | null {
   return this.shopTab === 'designer' ? null : this.kennyCurrentReveal;
 }
 acknowledgeKennyReveal() {
   this.kennyReveals.shift();
   this.changeDetector.markForCheck();
 }
 equipKennyRewardAvatar() {
   const reveal = this.kennyCurrentReveal;
   const item = reveal?.kind === 'drop' ? reveal.drop.item : reveal?.item;
   if (!item || item.group !== 'avatar' || !this.owns(item)) return;

   this.profile.equipped['avatar'] = this.avatarEquipValue(item);
   this.rememberEquipment('avatar');
   this.save();
   this.acknowledgeKennyReveal();
 }
 showKennyRewardSkin() {
   this.acknowledgeKennyReveal();
   this.openDinoDesigner();
 }
 openKennyRewardInventory() {
   const reveal = this.kennyCurrentReveal;
   const prize = reveal?.kind === 'drop' ? reveal.drop.item : reveal?.item;
   if (!prize) return;

   this.kennyReveals = [];
   this.openInventory();
   this.inventoryDrop = 'Alle';
   this.inventoryGroup = prize.group;
   this.inventorySearch = prize.id;
 }
 async setKennySkin(skin:string){
   if(this.kennySkinSaving||!this.kennyPresent||!this.cloudReady||(this.cloud.session&&!this.cloudMaySave)||
     !['blue','pink','green','red','zebra','reindeer'].includes(skin)||
     skin!=='blue'&&!this.profile.inventory.includes('kenny_skin_'+skin))return;
   const selected=skin as DinoSeasonState['skin'];
   if(this.kennyPanel==='designer'){
     this.kennySkinSaving=true;this.cloudMessage='';
     try{
       if(this.cloud.session)await this.cloud.save(this.cloudSnapshot(),false,selected);
       // The host can have advanced daily progress: re-read only when committing the skin.
       const local=this.load();
       const state=normalizeDinoState(local.dinoSeasons?.[KENNY_SEASON.id]);
       local.dinoSeasons={...(local.dinoSeasons||{}),[KENNY_SEASON.id]:{...state,skin:selected}};
       local.equipped={...local.equipped,dinoSkin:selected};
       write(KEY,JSON.stringify(local));
       const panelState=this.kennyState;
       this.profile.dinoSeasons={...(this.profile.dinoSeasons||{}),[KENNY_SEASON.id]:{...panelState,skin:selected}};
       this.profile.equipped['dinoSkin']=selected;
       this.cloudStatus=this.cloud.session?'✓ Online gespeichert':'Lokal gespeichert';
     }catch(error){this.cloudMessage=cloudError(error);}
     finally{this.kennySkinSaving=false;this.changeDetector.markForCheck();}
     return;
   }
   const state=this.kennyState;
   state.skin=selected;
   this.profile.dinoSeasons={...(this.profile.dinoSeasons||{}),[KENNY_SEASON.id]:state};
   this.profile.equipped['dinoSkin']=skin;
   this.save();this.changeDetector.markForCheck();
 }
 private randomDino():number{
   const bytes=new Uint32Array(1);
   crypto.getRandomValues(bytes);
   return bytes[0]/4294967296;
 }
 async feedKenny():Promise<void>{
   this.kennyClock=Date.now();this.kennyError='';
   if(!this.kennyCanFeed)return;
   const previous=structuredClone(this.profile),before=this.kennyState;
   const priorLevel=dinoLevel(before.feeds);
   const prize=drawDinoReward(priorLevel,this.kennyPools,()=>this.randomDino());
   const avatar = kennyAvatarForSkin(prize.item?.id);
    const winterBanner=prize.item?.id==='kenny_skin_reindeer'?'kenny_winter_banner':null;
   const next={...before,feeds:before.feeds+1};
   const reachedLevelFive=priorLevel<5&&dinoLevel(next.feeds)===5;
   if(priorLevel===5){next.overfeeds++;next.overTokenWins+=prize.tokens;}
   this.kennyBusy=true;this.kennyFeeding=true;this.kennyVisibleFeeds=before.feeds;this.changeDetector.markForCheck();
   const feedingAnimation=new Promise<void>(resolve=>window.setTimeout(resolve,3200));
   const flavor=['Kenny hat das Futter verputzt.','Kenny schnappt zufrieden zu.','Kenny hat sich das Fleisch schmecken lassen.','Kenny schaut dich erwartungsvoll an.'];
   const line=flavor[Math.floor(this.randomDino()*flavor.length)];
   this.profile.tokens=this.profile.tokens-KENNY_SEASON.price+prize.tokens;
   this.profile.dinoSeasons={...(this.profile.dinoSeasons||{}),[KENNY_SEASON.id]:next};
   if(prize.item){
     const firstColor=!!avatar&&!previous.inventory.includes(KENNY_BLUE_SKIN.id);
     this.profile.inventory=[...new Set([...this.profile.inventory,
       ...(firstColor?[KENNY_BLUE_SKIN.id]:[]),prize.item.id,...(avatar?[avatar.id]:[]),...(winterBanner?[winterBanner]:[])])];
     this.profile.kennyWonItems={...(this.profile.kennyWonItems||{}),[prize.item.id]:true,
       ...(avatar?{[avatar.id]:true}:{})};
   }
   if(reachedLevelFive)this.profile.inventory=[...new Set([...this.profile.inventory,KENNY_BLUE_AVATAR.id])];
   this.profile.activity=[{label:'🦖 Kenny gefüttert · '+(prize.item?.name||prize.tokens+' TT'),
     date:new Date().toISOString(),amount:prize.tokens-KENNY_SEASON.price},...this.profile.activity].slice(0,30);
   const group='feed:'+KENNY_SEASON.id+':'+next.feeds;
   if(prize.tokens)this.recordNotice({id:group+':tt',group,title:'Kenny hat TT gefunden',detail:'+'+prize.tokens+' TT',importance:prize.tokens>=1000?'special':'normal',target:'season',icon:'🪙'});
   for(const id of this.profile.inventory.filter(id=>!previous.inventory.includes(id))){
     const item=this.items.find(i=>i.id===id);if(!item)continue;
     this.recordNotice({id:'item:'+id,group,title:item.group==='dinoSkin'?'Kenny-Skin erhalten':'Kenny-Belohnung erhalten',detail:item.name,importance:item.group==='dinoSkin'&&!['zebra','reindeer'].includes(item.equip||'')?'normal':'special',target:item.group==='dinoSkin'?'designer':'locker',item:id,icon:item.icon});
   }
   if(dinoLevel(next.feeds)>priorLevel)this.recordNotice({id:group+':level',group,title:reachedLevelFive?'Kenny bleibt für immer!':'Kenny · Level '+dinoLevel(next.feeds),detail:reachedLevelFive?'Permanenter Begleiter freigeschaltet':'Neues Kenny-Level',importance:'special',target:'companions',icon:'🦖'});
   this.mergeLocalNotices();write(KEY,JSON.stringify(this.profile));
   if(this.cloudConfigured&&this.cloud.session){
     await Promise.all([this.syncCloudNow(),feedingAnimation]);
     if(this.cloudStatus!=='✓ Online gespeichert'){
       this.profile=previous;write(KEY,JSON.stringify(previous));
       this.kennyError='Fütterung nicht gespeichert. Deine 300 TT wurden wiederhergestellt. Versuch es erneut.';
       this.kennyFeeding=false;this.kennyVisibleFeeds=null;this.kennyBusy=false;this.changeDetector.markForCheck();return;
     }
   }else await feedingAnimation;
   // The private save confirms the feed first; only then publish its level to the player card.
   void this.publishFriendCard();
   this.kennyFeeding=false;this.kennyVisibleFeeds=null;

   this.showNoticeGroup(group);
   this.kennyBusy=false;this.changeDetector.markForCheck();
 }
 private settleKennyIfExpired():void{
   if(!this.cloudReady)return;
   if(this.cloudConfigured&&!this.cloudMaySave)return;
   const result=settleDinoSeason(this.kennyState,Date.now());
   if(!result)return;
   this.profile.dinoSeasons={...(this.profile.dinoSeasons||{}),[KENNY_SEASON.id]:result.state};
   if(result.tokens)this.profile.tokens+=result.tokens;
   if(result.item)this.profile.inventory=[...new Set([...this.profile.inventory,result.item.id])];
   if(result.tokens||result.item){
     this.profile.activity=[{label:'🦖 Kennys Season beendet · Cashback und Finale',
       date:new Date().toISOString(),amount:result.tokens},...this.profile.activity].slice(0,30);
     const group='season:'+KENNY_SEASON.id;
     if(result.tokens)this.recordNotice({id:group+':refund',group,title:'Season-Rückerstattung',detail:'+'+result.tokens+' TT',importance:'normal',target:'season',icon:'🪙'});
     if(result.item)this.recordNotice({id:group+':item',group,title:'Season-Belohnung',detail:result.item.name,importance:'special',target:'locker',item:result.item.id,icon:result.item.icon});
     this.showNoticeGroup(group);
   }
   this.save();
 }
 get trainers(){return TRAINERS;}
 get companionAchievementCards() {
   const state=this.companionState;
   const items=COMPANION_ITEMS.map(item=>{
     const value=countItem(state,item.id);
     return {id:item.id,title:item.achievement,description:item.quip,value,target:50,
       done:value>=50,percent:Math.min(100,Math.round(value/50*100)),reward:0,
       asset:`kenny/hornweide/drops/${item.id==='stegosaurus-spikes'?'stegosaurus-spikes-lowres':item.id}.png`,
       category:'50 originale Pickups'};
   });
   const fusions=COMPANION_SKILL_TREE.filter(node=>node.tier>1).map(node=>{
     const target=FUSION_GOALS[node.id as FusionId].runs;
     const value=countFusionRuns(state,node.id as FusionId);
     return {id:node.id,title:node.title,description:'Spiele die Expedition mit beiden Gegenständen ausgerüstet.',
       value,target,done:value>=target,percent:Math.min(100,Math.round(value/target*100)),reward:0,
       asset:`kenny/skins/kenny-${this.kennySkin}-portrait.png`,category:`${target} Kombinations-Runs`};
   });
   return [...items,...fusions];
 }
 get achievementGroups(){
   return TRAINERS.map(trainer=>{
     const snapshot=this.snapshot(trainer);
     const items=trainer.achievements.map(a=>{
       const value=achievementValue(a,snapshot);
       return {...a,value,done:value>=a.target,percent:Math.min(100,Math.round(value/a.target*100))};
     });
     return {trainer,items};
   });
 }
 get achievementTotals(){const gs=this.achievementGroups;const extra=this.companionAchievementCards;return {total:gs.reduce((n,g)=>n+g.items.length,0)+extra.length,done:gs.reduce((n,g)=>n+g.items.filter(a=>a.done).length,0)+extra.filter(a=>a.done).length};}
 private visibleAchievement(done:boolean){return this.achievementStatus==='all'||(this.achievementStatus==='done')===done;}
 private sortAchievements(a:{done:boolean;percent:number;reward:number;title:string},b:{done:boolean;percent:number;reward:number;title:string}):number{
   switch(this.achievementSort){
     case 'done':return Number(b.done)-Number(a.done)||b.percent-a.percent;
     case 'progress':return b.percent-a.percent;
     case 'reward':return b.reward-a.reward;
     case 'title':return a.title.localeCompare(b.title,'de');
     default:return Number(a.done)-Number(b.done)||b.percent-a.percent;
   }
 }
 get visibleAchievementGroups(){return this.achievementGroups.map(g=>({...g,items:g.items.filter(a=>this.visibleAchievement(a.done)).sort((a,b)=>this.sortAchievements(a,b))})).filter(g=>g.items.length);}
 get visibleCompanionAchievements(){return this.companionAchievementCards.filter(a=>this.visibleAchievement(a.done)).sort((a,b)=>this.sortAchievements(a,b));}
 get recentProfileAchievements(){
   const dated=this.achievementGroups.flatMap(g=>g.items.filter(a=>a.done).map(a=>({
     title:a.title,icon:a.icon,asset:'',date:this.profile.activity.find(e=>e.label==='🏆 '+a.title+' · '+g.trainer.title)?.date||''
   })));
   const companions=this.companionAchievementCards.filter(a=>a.done).map(a=>({title:a.title,icon:'',asset:a.asset,date:''}));
   return [...dated,...companions].sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0)).slice(0,4);
 }
 get ownProfileEffect(){return this.items.find(item=>item.group==='fx'&&(item.equip||item.id)===this.profile.equipped['fx']);}
 openProfileSettings(){this.go('profile');this.profileTab='settings';this.nicknameEdit=this.profile.nickname;}
 getTrainerForSubject(id:string){return TRAINERS.filter(t=>t.subjectId===id);}
 subjectHasTrainer(id:string):boolean{return TRAINERS.some(t=>t.subjectId===id && !!t.path);}
 subjectCountLabel(id:string):string{
   const count=this.getTrainerForSubject(id).length;
   return count===1?'1 Test spielbereit':count>1?count+' Tests spielbereit':'Noch nicht verfügbar';
 }
 private snapshot(t:TrainerDef):Record<string,unknown>{const local=parse(read(t.saveKey));if(isObj(local))return local;const saved=this.profile.trainerSaves?.[t.id];if(isObj(saved))return saved;if(t.id==='nawi-test-01'&&isObj(this.profile.chemverseSave))return this.profile.chemverseSave;return {};}
 private grantAchievementTokens():number{
   const ledger:Record<string,boolean>=this.profile.achievementTokenClaims || {};
   let paid=0;
   for(const trainer of TRAINERS){
     const state=this.snapshot(trainer);
     for(const badge of trainer.achievements){
       const key=trainer.id+':'+badge.id;
       if(ledger[key]||achievementValue(badge,state)<badge.target)continue;
       ledger[key]=true;paid+=badge.reward;
       if(this.noticeGroup)this.recordNotice({id:'achievement:'+key,title:'Achievement freigeschaltet',detail:badge.title+' · +'+badge.reward+' TT',importance:'special',target:'profile',icon:badge.icon});
       this.profile.activity=[{label:'🏆 '+badge.title+' · '+trainer.title,date:new Date().toISOString(),amount:badge.reward},...this.profile.activity].slice(0,30);
     }
   }
   this.profile.achievementTokenClaims=ledger;
   if(paid){
     this.profile.tokens+=paid;
     this.save();
   }
   return paid;
 }
 /** Persistent per-user reward notifications. Previously earned items appear in the
  * catalog without generating a wall of retroactive popups on first upgrade. */
 private grantChristmasGifts(){
   if(!this.cloud.session || Date.now()<Date.parse('2026-11-24T00:00:00+01:00') || Date.now()>=Date.parse('2027-02-01T00:00:00+01:00'))return;
   this.profile.inventory=[...new Set([...this.profile.inventory,'christmas_candy','christmas_snowflakes','christmas_icicles','christmas_fireplace','christmas_gluhwein_title'])];
   this.profile.christmas2026Granted=true;
 }
 private checkRewardUnlocks(){
   const giftWasGranted=this.profile.christmas2026Granted===true;
   this.grantChristmasGifts();
   if(!giftWasGranted&&this.profile.christmas2026Granted)this.recordNotice({id:'christmas:2026',title:'Weihnachtsgeschenke erhalten',detail:'5 Cosmetics im Spind',importance:'special',target:'locker',icon:'🎄'});
   const unlocked=this.items.filter(i=>i.drop!=='global'&&this.isUnlocked(i)&&!this.owns(i));
   const seen=isObj(this.profile.rewardSeen)?this.profile.rewardSeen as Record<string,boolean>:{};
   // Migrate old queues without replaying old notifications; free items are granted now.
   for(const item of unlocked){
     if(!seen[item.id]&&this.noticeGroup)this.recordNotice({id:'unlock:'+item.id,title:item.cost===0?'Neuer Gegenstand erhalten':'Item zum Kauf freigeschaltet',detail:item.name,importance:item.cost===0?'special':'normal',target:item.cost===0?'locker':'shop',item:item.id,icon:item.icon});
     seen[item.id]=true;
     if(item.cost===0)this.profile.inventory=[...new Set([...this.profile.inventory,item.id])];
   }
   this.profile.rewardSeen=seen;this.profile.rewardQueue=[];this.profile.rewardBatchTotal=0;this.profile.rewardBatchPosition=0;
   this.save();this.changeDetector.markForCheck();
 }
 get christmasGiftItems():ShopItem[]{
   return ['christmas_candy','christmas_snowflakes','christmas_icicles','christmas_fireplace','christmas_gluhwein_title']
     .map(id=>this.items.find(item=>item.id===id)).filter((item):item is ShopItem=>!!item);
 }
 get showChristmasGift():boolean{
   return this.cloudReady&&!!this.cloud.session&&this.cloudMaySave&&!this.cloudBusy&&!this.cloudHydrating
     &&!this.moderationNotice&&!this.noticePreview&&this.profile.christmas2026Granted===true&&!this.profile.christmas2026PopupSeen
     &&Date.now()>=Date.parse('2026-11-24T00:00:00+01:00')&&Date.now()<Date.parse('2027-02-01T00:00:00+01:00')
     &&this.christmasGiftItems.length===5&&this.christmasGiftItems.every(item=>this.owns(item));
 }
 acknowledgeChristmasGift(){
   if(!this.showChristmasGift)return;
   this.profile.christmas2026PopupSeen=true;
   this.save();
   this.changeDetector.markForCheck();
 }
 get title(){return [...this.items,...LEGACY_OWNED_ITEMS].find(i=>
   i.id===this.profile.equipped['title']&&(i.id!=='exclusive_title_cheater'||this.exclusiveCheaterTitle)
 )?.name || 'Weltenentdecker';}
 get currentTheme(){return this.profile.equipped['theme'] || 'base';}
 // Keep the equipped design on the real homepage; only the modal showcases a candidate item.
 get previewTheme(){return this.currentTheme;}
 previewSlot(k:string){return this.profile.equipped[k] || (k==='font'?'standard':'none');}
 previewValue(slot: string, item: ShopItem, after = true): string {
   if (after && item.group === slot) return this.avatarEquipValue(item);
   const defaults = defaultEquip();
   return (
     this.profile.equipped[slot] ||
     defaults[slot as keyof typeof defaults] ||
     'none'
   );
 }
 previewEffect(item: ShopItem, after: boolean): ShopItem | undefined {
   const effect = this.previewValue('fx', item, after);
   return this.items.find((candidate) => candidate.group === 'fx' && candidate.equip === effect);
 }
 previewParticle(item:ShopItem,index=0):string{
   if(item.id==='web_signal_fx')return ['⚡','{ }','↗','✦'][index%4];
   if(item.id==='maths_chalk_fx')return ['∂','f′','∫','·','dx','∑'][index%6];
   if(item.id==='maths_delta_fx')return ['Δ','∫','Δx','∂','π','∑'][index%6];
   if(item.id==='effect_coinrain')return '🪙';
   if(item.id==='effect_discoin')return '🪩';
   if(item.id==='dsai_fx')return '✧';
   if(item.id==='g_thread_sparks')return '⚡';
   if(item.id==='g_pulse_rings')return '◯';
   return '🎊';
 }
 get previewParticleSlots(){return [0,1,2,3,4,5,6,7,8,9,10,11];}
 get currentAvatar(){return this.profile.equipped['avatar'] || '🧪';}
 kennyAvatarSkin(value:string):ReturnType<typeof kennyAvatarSkin>{return kennyAvatarSkin(value);}
 kennyAvatarForSkin(id:string|undefined){return kennyAvatarForSkin(id);}
 kennyRewardSkin(id:string|undefined){return id===KENNY_BLUE_SKIN.id?'blue':kennyAvatarSkin(id?.startsWith('kenny_skin_')?id.replace('kenny_skin_','kenny_avatar_'):id||'');}
 avatarEquipValue(item:ShopItem):string{return item.group==='avatar'?(kennyAvatarSkin(item.id)||item.id==='maths_avatar_pi'||item.id==='maths_owl'||item.id==='web_avatar_bug'?item.id:item.icon):(item.equip||item.id);}
 go(page:View){if(page==='achievements'||page==='shop'||page==='profile')this.syncTrainer();this.profileTab=page==='achievements'?'achievements':'overview';if(page==='achievements')this.achievementStatus='all';this.view=page==='achievements'?'profile':page;this.selected=null;this.previewed=null;if(page==='shop'){this.shopTab='catalog';this.shopMode='buyable';this.resetShopFilters();}if(page==='companions'){this.kennyClock=Date.now();this.settleKennyIfExpired();}if(page==='friends')void this.refreshFriends();document.querySelector('.ux-shell > .workspace > main')?.scrollTo({top:0,behavior:'instant'});window.scrollTo({top:0,behavior:'smooth'});}
 choose(id:string){if(!this.subjectHasTrainer(id))return;this.selected=id;this.view='subjects';document.querySelector('.ux-shell > .workspace > main')?.scrollTo({top:0,behavior:'instant'});window.scrollTo({top:0,behavior:'smooth'});}
 startImport(){if(this.rejectUnsafeBackupRestore())return;this.intro=false;this.importOpen=true;write(INTRO,'1');}
 skipIntro(){this.intro=false;write(INTRO,'1');}
 // JSON backups are for personal offline recovery, not authoritative cloud scores.
 get canRestoreBackup(){return this.cloudReady&&!this.cloudConfigured&&!this.cloud.session;}
 get canImport(){return this.canRestoreBackup&&!this.profile.legacyImportedAt;}
 private rejectUnsafeBackupRestore():boolean{
   if(this.canRestoreBackup)return false;
   this.alert('🔒 JSON-Import für Cloud-Accounts deaktiviert. Bearbeitete Backups könnten XP und TastyTokens beliebig erhöhen. Deine Cloud-Sicherung bleibt erhalten.');
   return true;
 }
 get canUndoRestore(){return this.canRestoreBackup&&isObj(parse(read(RESTORE)));}
 importBrowser(){if(this.rejectUnsafeBackupRestore())return;this.applyImport(parse(read(CHEM)));}
 async importFile(event:Event){
   const input=event.target as HTMLInputElement;const file=input.files?.[0];if(!file)return;
   if(this.rejectUnsafeBackupRestore()){input.value='';return;}
   try{
     if(file.size>10_000_000){this.alert('Datei zu groß (max. 10 MB).');return;}
     let data:unknown;
     try{data=JSON.parse(await file.text());}
     catch{this.alert('Die Datei ist kein gültiges JSON. Bitte das Original-Backup wählen.');return;}
     // Works for both classic raw STUDYVERSE backups and a future versioned backup envelope.
     const candidate=isObj(data)&&isObj(data['profile'])?data['profile']:data;
     if(validStudyverse(candidate)){this.restoreStudyverseBackup(candidate);return;}
     if(validChem(candidate)){this.applyImport(candidate);return;}
     this.alert('Dateiformat nicht erkannt. Bitte STUDYVERSE-Backup oder CHEMVERSE-Spielstand (.json) auswählen.');
   }finally{input.value='';}
 }
 private currentBackupSnapshot():{profile:string|null;trainers:Record<string,string|null>}{
   const trainers:Record<string,string|null>={};
   for(const trainer of TRAINERS)trainers[trainer.id]=read(trainer.saveKey);
   return {profile:read(KEY),trainers};
 }
 private writeBackupSnapshot(snapshot:{profile:string|null;trainers:Record<string,string|null>}):void{
   if(snapshot.profile===null)localStorage.removeItem(KEY);
   else localStorage.setItem(KEY,snapshot.profile);
   for(const trainer of TRAINERS){
     const value=snapshot.trainers[trainer.id];
     if(typeof value==='string')localStorage.setItem(trainer.saveKey,value);
     else localStorage.removeItem(trainer.saveKey);
   }
 }
 private restoreStudyverseBackup(data:Record<string,unknown>){
   if(this.rejectUnsafeBackupRestore())return;
   // Restore is a replacement, not an addition: importing the same file twice must NEVER duplicate XP/TT.
   const hasLocalProgress=this.profile.xp>0||this.profile.tokens>0||this.profile.inventory.length>0
     ||TRAINERS.some(tr=>isObj(parse(read(tr.saveKey)))&&Object.keys(parse(read(tr.saveKey)) as Record<string,unknown>).length>0);
   if(hasLocalProgress&&!window.confirm('STUDYVERSE-Backup wiederherstellen? Der aktuelle Spielstand auf diesem Gerät wird ersetzt. Zur Sicherheit bleibt eine Rückfallkopie lokal gespeichert.'))return;
   const snapshots:Record<string,Record<string,unknown>>={};
   const provided=isObj(data['trainerSaves'])?data['trainerSaves']:{};
   for(const trainer of TRAINERS){
     const raw=provided[trainer.id];
     if(isObj(raw))snapshots[trainer.id]=raw;
     else if(trainer.id==='nawi-test-01'&&isObj(data['chemverseSave']))snapshots[trainer.id]=data['chemverseSave'] as Record<string,unknown>;
   }
   const incoming:Profile={
     ...initial(),...data,
     xp:safe(data['xp']),tokens:safe(data['tokens']),
     nickname:(data['nickname'] as string).trim().slice(0,24),
     inventory:[...new Set(data['inventory'] as string[])],
     equipped:{...defaultEquip(),...data['equipped'] as Record<string,string>},
     claimedLevels:isObj(data['claimedLevels'])?data['claimedLevels'] as Record<string,boolean>:{},
     activity:Array.isArray(data['activity'])?data['activity'] as Activity[]:[],
     trainerSaves:snapshots,
     shopDropMigrationV1:data['shopDropMigrationV1']===true
   };
   if(snapshots['nawi-test-01']){
     incoming.chemverseSave=snapshots['nawi-test-01'];
     if(!incoming.legacyImportedAt)incoming.legacyImportedAt='Aus STUDYVERSE-Backup';
   }
   const next:{profile:string|null;trainers:Record<string,string|null>}={profile:JSON.stringify(incoming),trainers:{}};
   for(const trainer of TRAINERS)next.trainers[trainer.id]=snapshots[trainer.id]?JSON.stringify(snapshots[trainer.id]):null;
   const previous=this.currentBackupSnapshot();
   try{
     localStorage.setItem(RESTORE,JSON.stringify(previous));
     this.writeBackupSnapshot(next);
     localStorage.removeItem(BRIDGE); // A pending old trainer bridge must never add phantom XP after restoration.
     localStorage.setItem(INTRO,'1');
   }catch{
     try{this.writeBackupSnapshot(previous);}catch{}
     this.alert('Backup konnte nicht gespeichert werden (Browser-Speicher prüfen). Dein bisheriger Stand wurde beibehalten.');
     return;
   }
   this.profile=this.load();this.nicknameEdit=this.profile.nickname;
   this.intro=false;this.importOpen=false;this.view='profile';this.queueCloudSave();
   this.alert('✅ STUDYVERSE-Backup wiederhergestellt! '+this.profile.xp+' XP, '+this.profile.tokens+' TT und '+this.profile.inventory.length+' Items sind da.'+
     (Object.keys(snapshots).length?' Lernstände wurden ebenfalls übertragen.':' Achtung: Diese Datei enthält keine gespeicherten Lernwelten.'));
 }
 undoStudyverseRestore(){
   if(this.rejectUnsafeBackupRestore())return;
   const raw=parse(read(RESTORE));
   if(!isObj(raw)||(raw['profile']!==null&&typeof raw['profile']!=='string')||!isObj(raw['trainers'])){
     this.alert('Keine gültige Rückfallkopie vorhanden.');return;
   }
   if(!window.confirm('Vorherigen lokalen PC-Stand wiederherstellen? Der aktuell importierte Stand wird dadurch ersetzt.'))return;
   const earlier={profile:raw['profile'] as string|null,trainers:raw['trainers'] as Record<string,string|null>};
   const current=this.currentBackupSnapshot();
   try{
     this.writeBackupSnapshot(earlier);
     localStorage.removeItem(BRIDGE);
     localStorage.removeItem(RESTORE);
   }catch{
     try{this.writeBackupSnapshot(current);}catch{}
     this.alert('Rückgängig machen fehlgeschlagen. Der aktuelle Stand bleibt erhalten.');return;
   }
   this.profile=this.load();this.nicknameEdit=this.profile.nickname;this.importOpen=false;this.queueCloudSave();
   this.alert('↶ Vorherigen PC-Spielstand wiederhergestellt.');
 }
 private applyImport(data:unknown){
   if(this.rejectUnsafeBackupRestore())return;
   if(!this.canImport){this.alert('CHEMVERSE wurde bereits einmal importiert.');return;}
   if(!validChem(data)){this.alert('Ungültiger CHEMVERSE-Export: XP, TastyTokens oder Fortschrittsdaten fehlen.');return;}
   const purchased=data['purchased'] as Record<string,unknown>;
   this.profile.xp+=safe(data['xp']);this.profile.tokens+=safe(data['coins']);
   const importedLevel=levelFor(safe(data['xp']));
   const legacyFree=[{id:'avatar_atom',level:2},{id:'ionstorm',level:3},{id:'blueprint',level:4},{id:'legend',level:5}];
   this.profile.inventory=[...new Set([...this.profile.inventory,...Object.keys(purchased).filter(k=>!!purchased[k]),
     ...legacyFree.filter(i=>importedLevel>=i.level).map(i=>i.id)])];
   if(isObj(data['claimedLevels']))this.profile.claimedLevels={...this.profile.claimedLevels,...data['claimedLevels'] as Record<string,boolean>};
   const loadout=isObj(data['loadout'])?data['loadout']:{};
   this.profile.equipped={...this.profile.equipped,...loadout as Record<string,string>};
   if(this.profile.equipped['avatar']==='🐸')this.profile.equipped['avatar']='🐟';
   if(typeof data['theme']==='string')this.profile.equipped['theme']=data['theme'];
   this.profile.legacyImportedAt=new Date().toISOString();
   this.profile.chemverseSave=data;
   this.profile.trainerSaves={...(this.profile.trainerSaves||{}),'nawi-test-01':data};
   this.profile.activity=[{label:'CHEMVERSE importiert',date:new Date().toISOString(),amount:safe(data['xp'])},...this.profile.activity].slice(0,30);
   this.awardGlobalLevelRewards();this.awardLevelFreebies();this.save();write(CHEM,JSON.stringify(data));
   const achievedBonus=this.grantAchievementTokens();
   this.importOpen=false;this.intro=false;write(INTRO,'1');
   this.alert('CHEMVERSE übertragen! '+(achievedBonus?'+ '+achievedBonus+' Achievement-TT rückwirkend! 🎉':'XP, TastyTokens und Items sind angekommen. 🎉'));
 }
 private awardGlobalLevelRewards():number {
   let total=0;
   for(let lvl=2;lvl<=this.level;lvl++){
     const k=String(lvl);
     if(this.profile.claimedLevels[k])continue;
     this.profile.claimedLevels[k]=true;
     const bonus=60+(lvl-1)*60;
     this.profile.tokens+=bonus;
     if(this.noticeGroup)this.recordNotice({id:'level:'+lvl,title:'Level '+lvl+' erreicht!',detail:'+'+bonus+' TT',importance:'special',target:'profile',icon:'⚡'});
     total+=bonus;
     this.profile.activity=[{label:'Level '+lvl+' erreicht · TT-Bonus',date:new Date().toISOString(),amount:bonus},...this.profile.activity].slice(0,30);
   }
   return total;
 }
 private awardLevelFreebies(){
   const free=this.items.filter(i=>i.drop==='global'&&i.cost===0&&(i.level||1)<=this.level);
   if(this.noticeGroup)for(const item of free)if(!this.owns(item))this.recordNotice({id:'item:'+item.id,title:'Level-Belohnung erhalten',detail:item.name,importance:'special',target:'locker',item:item.id,icon:item.icon});
   this.profile.inventory=[...new Set([...this.profile.inventory,...free.map(i=>i.id)])];
 }
 owns(item:ShopItem){
   if(item.id==='exclusive_title_cheater')return this.exclusiveCheaterTitle;
   if(this.profile.inventory.includes(item.id))return true;
   return KENNY_SKIN_AVATARS.some(avatar=>avatar.id===item.id&&
     this.profile.inventory.includes('kenny_skin_'+avatar.id.slice('kenny_avatar_'.length)));
 }
 isKennyReward(item:ShopItem):boolean{
   if(!this.owns(item))return false;
   if(item.drop===KENNY_SEASON.id)return true;
   if(this.profile.kennySharpRefundedIds?.[item.id])return false;
   if(this.profile.kennyWonItems?.[item.id])return true;
   if(this.profile.activity.some(entry=>entry.label==='🦖 Kenny gefüttert · '+item.name))return true;
   return item.drop!=='global'&&!!item.requirement&&
     this.metricProgress(item.drop,item.requirement.metric)<item.requirement.value;
 }
 active(item:ShopItem){
   if(item.group==='dinoSkin')return this.kennySkin===item.equip;
   const key=item.group,value=this.avatarEquipValue(item);
   return this.profile.equipped[key]===value ||
     (item.group==='avatar'&&(item.id==='maths_avatar_pi'||item.id==='maths_owl')&&this.profile.equipped[key]===item.icon) ||
     item.id==='kenny_avatar'&&this.profile.equipped[key]==='🦖';
 }
 priceLabel(item:ShopItem){
  if(this.owns(item))return this.active(item)?'✓ Ausgerüstet':'Ausrüsten';
  if(!this.isUnlocked(item))return item.drop==='global'?'🔒 Level '+item.level+' nötig':'🔒 Lernziel fehlt';
  return item.cost+' TT kaufen';
 }
 buyOrEquip(item:ShopItem){
  if(item.group==='dinoSkin'){
   if(this.owns(item))this.setKennySkin(this.active(item)?'blue':item.equip||'blue');
   return;
  }
  if(!this.owns(item)){
   if(!this.isUnlocked(item)){this.alert('Erst freischalten: '+this.requirementLabel(item));return;}
   if(this.profile.tokens<item.cost){this.alert('Nicht genug TastyTokens, Bruder. 💀');return;}
   this.profile.tokens-=item.cost;
   this.profile.inventory=[...new Set([...this.profile.inventory,item.id])];
   this.profile.activity=[{
    label:'Gekauft: '+item.name,
    date:new Date().toISOString(),amount:-item.cost
   },...this.profile.activity].slice(0,30);
   this.recordNotice({id:'purchase:'+item.id,title:'Item gekauft',detail:item.name+' · '+item.cost+' TT',importance:'normal',target:'locker',item:item.id,icon:item.icon});
   this.toastNotice(item.icon+' '+this.itemDisplayName(item)+' gekauft!');
   // Modal completion owns queue advancement; direct shop buys remove their item.
   if(this.profile.rewardQueue?.[0]!==item.id)
    this.profile.rewardQueue=(this.profile.rewardQueue||[]).filter(id=>id!==item.id);
  }else{
   const key=item.group,value=this.avatarEquipValue(item);
   this.profile.equipped[key]=this.active(item)?this.equipDefault(key):value;
   this.rememberEquipment(key);
   this.alert(this.itemDisplayName(item)+' – Ausrüstung geändert.');
  }
  this.previewed=null;this.spotlightRewardId='';this.save();
 }
 private equipDefault(k:string){return defaultEquip()[k as keyof ReturnType<typeof defaultEquip>] || 'none';}
 themeStyle(item:ShopItem){return item.bg || 'linear-gradient(130deg,#212a47,#504193)';}
 addSubject(){
   const name=prompt('Wie heißt das neue Fach?')?.trim();
   if(!name||name.length>40)return;
   if(this.subjectsAll.some(s=>s.name.toLowerCase()===name.toLowerCase())){this.alert('Dieses Fach gibt es schon.');return;}
   const custom=this.profile.customSubjects||[];
   const id='custom-'+Date.now();
   this.profile.customSubjects=[...custom,{id,name,emoji:'📚'}];
   this.save();this.choose(id);
 }
 saveNickname(){
   const name=this.nicknameEdit.trim();
   if(!isAllowedNickname(name)){this.alert('Bitte wähle einen unbedenklichen Anzeigenamen (2–24 Zeichen, ohne Sonderzeichen oder beleidigende Begriffe).');return;}
   this.profile.nickname=name;this.save();void this.publishFriendCard(true);this.alert('Profil aktualisiert.');
 }
 exportProfile(){
   // Include the most recent per-test save, not just the global wallet and appearance.
   this.syncTrainer();
   const snapshots:Record<string,Record<string,unknown>>={...(this.profile.trainerSaves||{})};
   for(const trainer of TRAINERS){
     const local=parse(read(trainer.saveKey));
     const prior=snapshots[trainer.id];
     if(isObj(local)&&(!isObj(prior)||safe(local['xp'])>=safe(prior['xp'])))snapshots[trainer.id]=local;
   }
   this.profile.trainerSaves=snapshots;
   if(isObj(snapshots['nawi-test-01']))this.profile.chemverseSave=snapshots['nawi-test-01'];
   this.save();
   const blob=new Blob([JSON.stringify(this.profile,null,2)],{type:'application/json'});
   const url=URL.createObjectURL(blob);const link=document.createElement('a');
   link.href=url;link.download='studyverse-backup.json';link.click();
   URL.revokeObjectURL(url);
 }
 openChemverse(){this.openTrainer('nawi-test-01');}
 openTrainer(id:string,mode?:'quiz'|'boss'){
   const trainer=TRAINERS.find(t=>t.id===id);if(!trainer){this.alert('Diese Lernwelt ist noch nicht verfügbar.');return;}
   const oldRaw=parse(read(trainer.saveKey));
   const old:Record<string,unknown>=isObj(oldRaw)?{...oldRaw}:isObj(this.profile.trainerSaves?.[id])?{...this.profile.trainerSaves![id]}:id==='nawi-test-01'&&validChem(this.profile.chemverseSave)?{...this.profile.chemverseSave}:{xp:0,coins:0,purchased:{},earned:{},solved:{},learned:{}};
   const purchased=isObj(old['purchased'])?old['purchased']:{};
   for(const item of this.profile.inventory)purchased[item]=true;
   old['purchased']=purchased;old['coins']=this.profile.tokens;old['theme']=this.currentTheme;
   old['loadout']={...(isObj(old['loadout'])?old['loadout']:{}),...this.profile.equipped};
   write(trainer.saveKey,JSON.stringify(old));
   write(BRIDGE,JSON.stringify({id:trainer.id,saveKey:trainer.saveKey,xp:safe(old['xp'])}));
   const link=new URL(trainer.path,document.baseURI);if(mode)link.hash=mode;
   window.location.assign(link.href);
 }
 private syncChemverse(){this.syncTrainer();}
 private syncTrainer(){
   const launch=parse(read(BRIDGE));if(!isObj(launch))return;
   const trainer=TRAINERS.find(t=>t.id===launch['id']);if(!trainer||launch['saveKey']!==trainer.saveKey)return;
   const state=parse(read(trainer.saveKey));
   if(!isObj(state)||typeof state['xp']!=='number'||typeof state['coins']!=='number')return;
   const gained=Math.max(0,safe(state['xp'])-safe(launch['xp']));
   this.noticeGroup='trainer:'+trainer.id+':'+crypto.randomUUID();
   this.profile.xp+=gained;this.profile.tokens=safe(state['coins']);
   const purchased=isObj(state['purchased'])?state['purchased']:{};
   this.profile.inventory=[...new Set([...this.profile.inventory,...Object.entries(purchased).filter(([,v])=>!!v).map(([k])=>k)])];
   this.profile.trainerSaves={...(this.profile.trainerSaves||{}),[trainer.id]:state};
   if(trainer.id==='nawi-test-01')this.profile.chemverseSave=state;
   const levelBonus=this.awardGlobalLevelRewards();
   this.awardLevelFreebies();
   if(gained)this.profile.activity=[{label:trainer.title+' · Lernrunde',date:new Date().toISOString(),amount:gained},...this.profile.activity].slice(0,30);
   this.save();try{localStorage.removeItem(BRIDGE)}catch{}
  this.checkRewardUnlocks();
  const achievementBonus=this.grantAchievementTokens();
   if(this.notificationEvents.some(e=>e.group===this.noticeGroup)){
     if(gained)this.recordNotice({id:this.noticeGroup+':xp',title:'Lernrunde abgeschlossen',detail:'+'+gained+' XP',importance:'normal',target:'none',icon:'✦'});
     this.save();this.showNoticeGroup(this.noticeGroup);
   }else if(gained||levelBonus||achievementBonus)this.toastNotice('Willkommen zurück! '+(gained?'+'+gained+' XP ':'')+(levelBonus?'· +'+levelBonus+' Level-TT':'')+(achievementBonus?' · 🏆 +'+achievementBonus+' Achievement-TT':'')+' synchronisiert.');
   this.noticeGroup='';
 }
}
