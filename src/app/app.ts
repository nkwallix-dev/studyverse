import { advanceFischer, FISCHER_ACHIEVEMENT, FISCHER_HINT, sharedFischerProgress, itemInChemDrop } from './fischer-rewards';
import { notices, NoticeEvent, NoticeInput } from './notifications';
import { NotificationsComponent } from './features/notifications/notifications.component';
import { CompanionEquipmentComponent } from './features/dinoverse/equipment/companion-equipment.component';
import { COMPANION_SKILL_TREE } from './features/dinoverse/equipment/companion-skill-tree';
import { CompanionState, EquipmentSlots, FusionId, FUSION_GOALS, ItemId, ItemSlot, COMPANION_ITEMS, amberTotal, recordAmber, normalizeCompanions, mergeCompanions, countItem, countFusionRuns, recordPickup, recordFusionRun, equipCompanion, equipCompanionKit } from './features/dinoverse/equipment/companion-equipment.model';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, OnInit, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { SidebarComponent } from './layout/sidebar.component';
import { TopbarComponent } from './layout/topbar.component';
import { Subscription } from 'rxjs';
import { View, PageRoute, resolvePage, VIEW_PATH, normalizeLegacyHash } from './layout/page-routes';
import { DashboardPageComponent } from './features/dashboard/dashboard-page.component';
import { dashboardModel, DashboardState, resumeEntries, dailyStatus, localDay, dashboardMissions, dashboardEvent, currentNews } from './features/dashboard/dashboard.model';
import { DASHBOARD_NEWS, publishedPatches } from './features/dashboard/dashboard-news';
import { CompanionHubComponent } from './features/companions/companion-hub.component';
import { COMPANIONS, CompanionSection, companionById, availableCompanions, ownedSkinChoices } from './features/companions/companion-registry';
import { readCompanion, readCompanionEquipment } from './features/companions/companion-access';
import { SeasonPageComponent } from './features/seasons/season-page.component';
import { activeSeason, seasonById, seasonStatus, SEASONS } from './features/seasons/season-registry';
import { SeasonProgressService } from './features/seasons/season-progress.service';
import { DinoDesignerComponent } from './features/dinoverse/dino-designer/dino-designer.component';
import { KennyPlatformerComponent } from './features/dinoverse/platformer/kenny-platformer.component';
import { defaultPlayerEquipment, isPlayerCosmeticSlot, ownedPlayerCosmetics, planCosmeticEquip } from './features/inventory/cosmetic-equip.service';
import { InventoryComponent } from './features/inventory/inventory.component';
import type { InventoryCard } from './features/inventory/inventory.component';
import { KennyPoolDialogComponent } from './features/dinoverse/rewards/kenny-pool-dialog.component';
import { CosmeticIconComponent } from './cosmetic-icon.component';
import { CosmeticBannerComponent } from './cosmetic-banner.component';
import { CosmeticArtComponent } from './cosmetic-art.component';
import { FitCosmeticTextDirective } from './fit-cosmetic-text.directive';
import { SHOP_ITEMS, SHOP_DROPS, ShopItem, ShopRequirement } from './shop-items';
import { cosmeticGroupLabel, cosmeticNameSuffix, cosmeticDisplayName } from './features/shop/cosmetic-labels';
import { LEGACY_OWNED_ITEMS } from './legacy-owned-items';
import { TRAINERS, TrainerDef, achievementValue, mathsProgress, fossilQuizProgress, chemProgress } from './trainer-registry';
import { StudyverseCloud, CloudSnapshot, PublicPlayer, PublicShowcase, AccountNotice, CLOUD_DAILY_KEY, CLOUD_SESSION_KEY, cloudError, isAllowedNickname } from './cloud';
import { KENNY_SEASON, KENNY_THRESHOLDS, KENNY_ODDS, KENNY_ITEMS, KENNY_EVENT_ITEMS, KENNY_ZEBRA_SKIN, KENNY_BLUE_SKIN, KENNY_BLUE_AVATAR, KENNY_SKIN_AVATARS, DinoSeasonState,
  freshDinoState, normalizeDinoState, dinoLevel, nextDinoLevel, isKennyActive, cashbackDue, kennyCountdown,
  eligibleDinoItems, actualDinoOdds, drawDinoReward, settleDinoSeason, hasKennyCompanion, kennyStaysAfterSeason, kennyAvatarForSkin, kennyAvatarSkin, kennyPortrait } from './dino-season';

import { SUBJECTS, Subject, learningPackageMetadata, packagesForWorld, findLearningTrainer, orderLearningWorlds, filterLearningWorlds, hasLearningWorld } from './features/learning/learning-registry';
import { LearningWorldsPage, LearningWorldDetailPage } from './features/learning/learning-pages.component';
import type { LearningDetailCard } from './features/learning/learning-pages.component';
import { trainerProgress } from './features/learning/learning-progress';
import { assessmentProgress, collectAssessmentProgress, showcaseAssessments } from './features/learning/assessment-progress.mjs';
export { SUBJECTS } from './features/learning/learning-registry';
interface Activity {label:string;date:string;amount?:number}
interface Profile {
  xp:number; tokens:number; nickname:string; inventory:string[];
  equipped:Record<string,string>; legacyImportedAt?:string;
  chemverseSave?:Record<string,unknown>; claimedLevels:Record<string,boolean>;
  activity:Activity[]; customSubjects?:{id:string;name:string;emoji:string}[];
  trainerSaves?:Record<string,Record<string,unknown>>; shopDropMigrationV1?:boolean; achievementTokenClaims?:Record<string,boolean>;
 fischerEasterEggUnlocked?:boolean; fischerEasterEggCompleted?:boolean; fischerEasterEggHintSeen?:boolean;
 christmas2026Granted?:boolean; christmas2026PopupSeen?:boolean;
 notifications?:NoticeEvent[]; notificationOwner?:string|null; noticeBackfillV1?:boolean;
 rewardSeen?:Record<string,boolean>; rewardQueue?:string[]; rewardBatchTotal?:number; rewardBatchPosition?:number;
 dinoSeasons?:Record<string,DinoSeasonState>; kennyWonItems?:Record<string,boolean>;
 kennySharpRefundedIds?:Record<string,boolean>;
  [key:string]:unknown;
}
const KEY='studyverse_profile_v1', INTRO='studyverse_import_prompt_seen_v1', EQUIP_PENDING='studyverse_equipment_pending_v1';
const CHEM='chemverse_niklas_v1', BRIDGE='studyverse_trainer_launch_v2', RESTORE='studyverse_before_restore_v1', LOCAL_ARCHIVE='studyverse_before_first_cloud_login_v1';
const defaultEquip=defaultPlayerEquipment;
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


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    KennyPlatformerComponent,
    CommonModule,
    FormsModule,
    RouterOutlet, SidebarComponent, TopbarComponent,
    SeasonPageComponent, CompanionHubComponent, DashboardPageComponent, LearningWorldsPage, LearningWorldDetailPage,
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
 private readonly changeDetector=inject(ChangeDetectorRef);
 private readonly router=inject(Router);
 private routeSubscription?:Subscription;
 private routePath='';
 private companionAccess(id:string){const definition=companionById(id);return definition?readCompanion(definition,{dinoSeasons:this.profile.dinoSeasons,inventory:this.profile.inventory,companions:this.profile['companions']},this.kennyClock):null;}
 get companionCards(){return availableCompanions(COMPANIONS,id=>this.companionAccess(id));}
 private canAccessCompanion(id:string|null){return !id||this.companionAccess(id)?.available===true;}
 openCompanion(id:string){if(this.canAccessCompanion(id))this.navigate('/companions/'+id);else this.openCompanions();}
 openCompanionSection(event:{id:string;section:CompanionSection}){
   const definition=companionById(event.id);
   if(!definition||!definition.capabilities[event.section]||!this.canAccessCompanion(event.id)){this.openCompanions();return;}
   if(event.id==='kenny'&&event.section==='skins'){this.openDinoDesigner();return;}
   this.navigate('/companions/'+event.id+'/'+event.section);
 }
 openCurrentCompanion(){const id=this.currentPage.companionId||'kenny';this.openCompanion(id);}
 playCompanion(id:string){if(id==='kenny')this.openKennyVerse();}
 playCompanionExpedition(id:string){if(companionById(id)?.capabilities.expeditions&&this.canAccessCompanion(id))this.navigate('/play/'+id+'/expeditions');}
 get companionSection(){return this.currentPage.companionSection==='equipment'?'equipment':this.currentPage.companionSection==='achievements'?'achievements':'skills';}
 private readonly seasonProgress=new SeasonProgressService();
 get currentSeason(){return activeSeason(this.kennyClock);}
 get selectedSeason(){const id=this.currentPage.path.split('/')[2];return id?seasonById(id):this.currentSeason;}
 get selectedSeasonStatus(){return this.selectedSeason?seasonStatus(this.selectedSeason,this.kennyClock):null;}
 openSeasonCompanion(){this.navigate(this.kennyPresent?'/companions/kenny':'/companions');}
 private routeNoticeId=new URLSearchParams(normalizeLegacyHash(window.location.hash).split('?')[1]||'').get('notice');
 currentPage:PageRoute=resolvePage('/',()=>false,()=>false,KENNY_SEASON.id);
 get routeTitle(){return this.currentPage.title;}
 private pageFor(url:string){return resolvePage(url,id=>this.subjectHasTrainer(id),(world,id)=>TRAINERS.some(t=>t.id===id&&t.subjectId===world),SEASONS.map(s=>s.id),id=>!!companionById(id));}
 private applyRoute(url:string,force=false):void{
   let page=this.pageFor(url);
   if(page.companionId&&page.view!=='platformer'&&this.cloudReady&&!this.canAccessCompanion(page.companionId))page=this.pageFor('/companions');
   if(page.companionSection&&page.companionId&&!companionById(page.companionId)?.capabilities[page.companionSection])page=this.pageFor('/companions/'+page.companionId);
   if(!force&&this.routePath===page.path)return;
   if(page.view==='companion-designer'&&this.currentPage.view!=='companion-designer')this.designerReturnPath=this.currentPage.view==='locker'||this.currentPage.view==='season'?this.currentPage.path:'/companions/'+(page.companionId||'kenny');
   this.routePath=page.path;this.currentPage=page;if(page.view!=='season')this.kennyPoolOpen=false;
   this.view=page.view;this.profileTab=page.profileTab;
   this.kennyAutoTutorial=page.tutorial;this.previewed=null;
   if(page.path==='/shop'){this.shopMode='buyable';this.resetShopFilters();}
   if(page.view==='locker'){
     const itemId=new URLSearchParams(page.path.split('?')[1]||'').get('item')||'';
     this.inventoryGroup=page.category;this.inventorySearch=itemId;
   }
   if(page.profileTab==='achievements')this.achievementStatus='all';
   if(page.profileTab==='settings')this.nicknameEdit=this.profile.nickname;
   if(page.view==='friends'&&this.cloudReady&&!this.cloudHydrating)void this.refreshFriends();
   document.querySelector('.ux-shell > .workspace > main')?.scrollTo({top:0,behavior:'instant'});
   window.scrollTo({top:0,behavior:'instant'});
   this.changeDetector.markForCheck();
 }
 private navigate(path:string,replaceUrl=false):void{
   this.applyRoute(path,true);
   void this.router.navigateByUrl(this.currentPage.path,{replaceUrl});
 }
 private onRoute(url:string):void{
   if(this.kennyPanel)return;
   this.applyRoute(url);
   if(url.includes('?notice='))return;
   if(this.currentPage.path!==url)void this.router.navigateByUrl(this.currentPage.path,{replaceUrl:true});
 }
 openLockerCategory(category:string):void{
   const path=category?'/locker/'+encodeURIComponent(category):'/locker';
   if(this.currentPage.path!==path)this.navigate(path);
 }
 openCompanionTab(tab:'inventory'|'achievements'):void{this.navigate('/companions/kenny/'+(tab==='inventory'?'skills':'achievements'));}

 readonly subjects=SUBJECTS;
 readonly items=[...SHOP_ITEMS,...KENNY_ITEMS];
 view:View='dashboard'; search=''; group='Alle'; shopGroup='Alle';
 shopDrop='Alle'; shopMode:'buyable'|'discover'='buyable'; shopSort='default'; inventoryGroup='Alle'; inventorySearch=''; previewed:ShopItem|null=null; profileTab:'overview'|'achievements'|'settings'='overview';
 kennyAutoTutorial = false;
  kennyClock=Date.now();kennyBusy=false;kennyFeeding=false;kennyVisibleFeeds:number|null=null;kennyError='';private designerReturnPath='/companions/kenny';kennySkinSaving=false;kennyPoolOpen=false;
 notificationsOpen=false; notificationTab:'events'|'patches'='events'; selectedPatch=''; noticeSaveError=''; celebration:NoticeEvent[]=[]; private noticeGroup=''; private toastTimer:ReturnType<typeof setTimeout>|null=null;
 private kennyTimer:ReturnType<typeof setInterval>|null=null;
 intro=!read(INTRO); importOpen=false; info=''; toastTokens=0; nicknameEdit='';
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
   if (!this.kennyPanel || this.kennyPanel==='designer' || window.parent===window || event.origin !== window.location.origin || event.source !== window.parent ||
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
     this.kennyClock=Date.now();if(!this.currentSeason)this.kennyPoolOpen=false;this.settleKennyIfExpired();
     if(this.view==='friends'&&!this.cloud.session)void this.refreshFriends();
     if(this.currentPage.companionId&&this.currentPage.view!=='platformer'&&!this.canAccessCompanion(this.currentPage.companionId))this.navigate('/companions',true);
     this.changeDetector.markForCheck();
   },60_000);
   this.nicknameEdit=this.profile.nickname;
   this.applyRoute(normalizeLegacyHash(window.location.hash),true);
   this.routeSubscription=this.router.events.subscribe(event=>{if(event instanceof NavigationEnd)this.onRoute(event.urlAfterRedirects);});
   // Only offline profiles sync immediately. For signed-in profiles the remote
   // save must load before the Verse bridge is consumed and rewards are queued.
   if(!read(CLOUD_SESSION_KEY)){
     this.syncChemverse();
     this.checkRewardUnlocks();
     const bonus=this.grantAchievementTokens();
     if(bonus)this.alert('🏆 Deine bereits erreichten Achievements bringen dir rückwirkend +'+bonus+' TT!');
     this.backfillNotices();
   }
   window.addEventListener('pageshow',this.onReturn);
   window.addEventListener('storage',this.onNoticeStorage);
   void this.startCloud();
 }
 ngOnDestroy(){
   this.routeSubscription?.unsubscribe();
   window.removeEventListener('storage',this.onNoticeStorage);
   window.removeEventListener('message',this.onKennyTab);
   window.removeEventListener('pageshow',this.onReturn);
   if(this.toastTimer!==null){clearTimeout(this.toastTimer);this.toastTimer=null;}
   if(this.kennyTimer!==null){clearInterval(this.kennyTimer);this.kennyTimer=null;}
   // Flush a pending authorized save through the existing guarded queue; do not
   // leave a delayed callback running after the root is destroyed.
   if(this.cloudTimer!==null){clearTimeout(this.cloudTimer);this.cloudTimer=null;void this.syncCloudNow();}
 }
 private load():Profile {
   const raw=parse(read(KEY));const fresh=initial();
   if(!isObj(raw))return fresh;
   const restored:Profile={...fresh,...raw,xp:safe(raw['xp']),tokens:safe(raw['tokens']),
    nickname:typeof raw['nickname']==='string'?raw['nickname']:'Explorer',
    inventory:Array.isArray(raw['inventory'])?raw['inventory'].filter(v=>typeof v==='string') as string[]:[],
    claimedLevels:isObj(raw['claimedLevels'])?raw['claimedLevels'] as Record<string,boolean>:{},
    equipped:{...defaultEquip(),...(isObj(raw['equipped'])?raw['equipped']:{} as Record<string,string>)},
    activity:Array.isArray(raw['activity'])?raw['activity'] as Activity[]:[],
    notifications:notices.merge(raw['notifications']),
    dinoSeasons:{...(isObj(raw['dinoSeasons'])?raw['dinoSeasons'] as Record<string,DinoSeasonState>:{}),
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
   profile.activity=[{label:`🦖 Kenny · ${revoked.length} SharpVerse-${revoked.length===1?'Item':'Items'} zurückgegeben`,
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
 get companionState(): CompanionState { return readCompanionEquipment('kenny',{inventory:this.profile.inventory,companions:this.profile['companions']})!; }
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
   if (!this.kennyPresent || !this.cloudReady || (this.cloud.session && !this.cloudMaySave)) return;
   this.profile['companions'] = equipCompanionKit(this.companionState, slots);
   this.saveCompanionProgress();
 }
 equipCompanionItem(event: { item: ItemId | null; slot: ItemSlot }): void {
   if (this.kennyPanel) this.profile = this.load();
   if (!this.kennyPresent || !this.cloudReady || (this.cloud.session && !this.cloudMaySave)) return;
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
 get patchNotes(){return publishedPatches(localDay(new Date()));}
 get patchEvents():NoticeEvent[]{const saved=new Map(this.notificationEvents.filter(e=>e.id.startsWith('patch:')).map(e=>[e.id,e]));return this.patchNotes.map(p=>({id:'patch:'+p.id,date:p.published+'T12:00:00Z',title:p.title,detail:p.body,group:'patch',importance:'normal',target:'none',item:'',icon:'✦',read:saved.get('patch:'+p.id)?.read===true}));}
 get inboxEvents(){return [...this.notificationEvents.filter(e=>!e.id.startsWith('patch:')),...this.patchEvents];}
 get unreadNotifications(){return this.inboxEvents.filter(e=>!e.read).length;}
 toggleNotifications(){this.notificationsOpen=!this.notificationsOpen;if(this.notificationsOpen){this.notificationTab='events';this.selectedPatch='';this.syncNoticeHistory();}}
 @HostListener('document:click',['$event'])
 closeNotificationsOutside(event:MouseEvent){
   if(!this.notificationsOpen)return;
   // The original event path survives tab rerenders and removed read buttons.
   if(event.composedPath().some(node=>node instanceof Element&&node.matches('.notification-panel,.notification-anchor,.notification-bell,.dashboard-news button')))return;
   this.notificationsOpen=false;
 }
 selectNotificationTab(tab:'events'|'patches'){this.notificationTab=tab;this.selectedPatch='';}
 get notificationError(){return this.noticeSaveError;}
 private mergeLocalNotices(){
   const local=parse(read(KEY)),uid=this.cloud.session?.uid||null;
   const own=this.profile.notificationOwner===uid||(uid===null&&!this.profile.notificationOwner);
   this.profile.notifications=notices.merge(own?this.profile.notifications:[],isObj(local)&&(local['notificationOwner']||null)===uid?local['notifications']:[]);
   this.profile.notificationOwner=uid;
 }
 private backfillNotices(){
   if(!notices.backfill)return;
   if(this.profile.noticeBackfillV1){this.restoreNoticeDates();return;}
   this.mergeLocalNotices();
   const events:NoticeInput[]=[];
   const add=(id:string,title:string,detail:string,target:NoticeInput['target'],icon:string,item?:string)=>events.push({id,title,detail,target,icon,item,importance:'normal'});
   for(const [key,claimed] of Object.entries(this.profile.claimedLevels))if(claimed&&Number(key)>=2&&Number(key)<=this.level)add('level:'+key,'Level '+key+' erreicht','Profilfortschritt','profile','⚡');
   for(const g of this.achievementGroups)for(const a of g.items)if(a.done)add('achievement:'+g.trainer.id+':'+a.id,'Achievement freigeschaltet',a.title,'profile',a.icon);
   for(const a of this.companionAchievementCards)if(a.done)add((COMPANION_ITEMS.some(i=>i.id===a.id)?'companion:':'fusion:')+a.id,'Begleiter-Achievement',a.title,'skill','🦖');
   for(const i of this.items){
     if(this.profile.inventory.includes(i.id))add('item:'+i.id,'Gegenstand erhalten',i.name,i.group==='dinoSkin'?'designer':'locker',i.icon,i.id);
     else if(this.shopUnowned.some(x=>x.id===i.id)&&this.isUnlocked(i)&&(i.drop!=='global'||(i.level||1)>1))add('unlock:'+i.id,'Item zum Kauf freigeschaltet',i.name,'shop',i.icon,i.id);
   }
   if(this.profile.christmas2026Granted)add('christmas:2026','Weihnachtsgeschenke erhalten','Saison-Cosmetics','locker','🎄');
   const state=this.kennyState;
   for(let l=2;l<=dinoLevel(state.feeds);l++)add('feed:'+KENNY_SEASON.id+':'+KENNY_THRESHOLDS[l-1]+':level','Kenny · Level '+l,l===5?'Permanenter Begleiter':'Season-Fortschritt','companions','🦖');
   if(state.settled&&state.settlement>0)add('season:'+KENNY_SEASON.id+':refund','Season-Rückerstattung','+'+state.settlement+' TT','season','🪙');
   this.profile.notifications=notices.backfill(this.profile.notifications,events);
   this.profile.noticeBackfillV1=true;
   this.restoreNoticeDates();
   this.save();
 }
 private restoreNoticeDates(){
   const current=this.profile.notifications;
   const restored=notices.restoreDates?.(current,this.profile.activity);
   if(restored&&JSON.stringify(current)!==JSON.stringify(restored)){this.profile.notifications=restored;this.save();}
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
 private toastNotice(message:string){this.alert(message);}
 private persistNoticeHistory(){
   const local=parse(read(KEY)),uid=this.cloud.session?.uid||null;
   if(isObj(local)&&(local['notificationOwner']||null)===uid)write(KEY,JSON.stringify({...local,notifications:notices.merge(local['notifications'],this.profile.notifications),notificationOwner:uid}));
 }
 markNotice(id:string|null){
   this.mergeLocalNotices();
   const patches=this.patchEvents.filter(e=>id===null||e.id===id);
   this.profile.notifications=notices.mark(notices.merge(this.profile.notifications,patches),id);this.persistNoticeHistory();
   this.syncNoticeHistory();
 }
 syncNoticeHistory(){
   const uid=this.cloud.session?.uid;if(!uid||!this.cloudMaySave||this.cloudHydrating)return;
   this.mergeLocalNotices();
   const snapshot=this.cloudSnapshot();
   this.cloudWrites=this.cloudWrites.catch(()=>{}).then(async()=>{
     if(this.cloud.session?.uid!==uid)return;
     await this.cloud.save(snapshot,false,undefined,true);
     if(this.cloud.session?.uid!==uid)return;
     this.profile.notifications=notices.merge(this.profile.notifications,snapshot.profile['notifications']);this.persistNoticeHistory();this.noticeSaveError='';
   }).catch(error=>{if(this.cloud.session?.uid===uid){console.warn('Studyverse notification sync:',error);this.noticeSaveError='Benachrichtigungen konnten nicht mit deinem Konto synchronisiert werden.';}}).finally(()=>this.changeDetector.markForCheck());
 }
 openNotice(event:NoticeEvent){
   this.markNotice(event.id);this.notificationsOpen=false;
   const item=[...this.items,...LEGACY_OWNED_ITEMS].find(i=>i.id===event.item);
   if(event.target==='designer'){if(this.kennyPresent)this.openDinoDesigner();else this.openCompanions();return;}
   if(event.target==='season'){const id=event.id.split(':')[1];this.navigate(event.id.startsWith('season:')&&seasonById(id)?'/season/'+id:this.currentSeason?'/season/'+this.currentSeason.id:'/season');return;}
   if(event.target==='companions'){this.openCompanion('kenny');return;}
   if(event.target==='skill'){this.openCompanionSection({id:'kenny',section:'skills'});return;}
   if(item&&this.owns(item)){
     if(item.group==='dinoSkin'){this.openDinoDesigner();return;}
     if(isPlayerCosmeticSlot(item.group)){
       this.navigate('/locker/'+item.group+'?item='+encodeURIComponent(item.id));return;
     }
   }
   if(event.target==='shop'){this.go('shop');this.shopMode='discover';if(item&&this.shopUnowned.some(i=>i.id===item.id))this.preview(item);return;}
   if(event.target==='locker'){this.openInventory();return;}
   if(event.target==='none'&&event.id.startsWith('trainer:')){const trainer=findLearningTrainer(TRAINERS,event.id.split(':')[1]);if(trainer){this.navigate('/learning/'+trainer.subjectId);return;}}
   if(event.id.startsWith('level:'))this.go('profile');else this.go('achievements');
 }
 private readonly onNoticeStorage=(event:StorageEvent)=>{
   if(event.key!==KEY||!event.newValue)return;
   const uid=this.cloud.session?.uid||null,local=parse(event.newValue);
   if(isObj(local)&&(local['notificationOwner']||null)===uid){
     this.profile.notifications=notices.merge(this.profile.notifications,local['notifications']);this.changeDetector.markForCheck();
   }
 };
 private alert(message:string,tokens=0){this.info=message;this.toastTokens=tokens;if(this.toastTimer)clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>{this.info='';this.toastTokens=0;this.changeDetector.markForCheck();},5000);}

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
   this.friendSync=this.friendSync.catch(()=>{}).then(async()=>{
     if(this.cloud.session?.uid!==uid||!this.cloudMaySave||this.cloudHydrating)return;
     // Deduplicate after earlier writes, not before: rapid A→B→A equipment changes
     // must publish the final A even if the previous confirmed stamp was A.
     if(!rename&&stamp===this.friendProfileStamp)return;
     await this.cloud.publishFriendProfile(nickname,avatar,title,rename,showcase);
     if(this.cloud.session?.uid===uid)this.friendProfileStamp=stamp;
   }).catch(error=>{
     // Directory errors must never prevent saving personal learning progress.
     if(this.view==='friends'){
       this.friendsError='Öffentliches Profil konnte nicht synchronisiert werden: '+cloudError(error);
       this.changeDetector.markForCheck();
     }
   });
   return this.friendSync;
 }

 /** Only publish aggregated assessment results, never raw saves, tokens, XP or exercise answers. */
 private ownPublicShowcase():PublicShowcase {
   const equipped=this.profile.equipped;
   const cosmetics={
     theme:equipped['theme']||'base',frame:equipped['frame']||'none',
     banner:equipped['banner']||'default',font:equipped['font']||'standard',
     atm:equipped['atm']||'none',fx:equipped['fx']||'none'
   };
   const courses=collectAssessmentProgress(TRAINERS,trainer=>this.snapshot(trainer));
   const dino=this.kennyState;
   return {...cosmetics,courses,
     ...(dino.feeds>0?{dino:{id:KENNY_SEASON.id,level:dinoLevel(dino.feeds)}}:{})};
 }
 playerCompletedOnly=true;
 setPlayerCompletedOnly(checked:boolean):void{
   this.playerCompletedOnly=checked;
   this.changeDetector.markForCheck();
 }
 get visiblePlayerCourses(){return showcaseAssessments(TRAINERS,this.selectedPlayer?.showcase.courses??[],this.playerCompletedOnly);}
 trackPlayerCourse(_index:number,course:{id:string}){return course.id;}
 openPlayerProfile(player:PublicPlayer):void {
   this.playerCompletedOnly=true;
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
   return {name:trainer?.title||'Lernwelt',icon:SUBJECTS.find(s=>s.id===trainer?.subjectId)?.icon||'🎓'};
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
   return this.publicPlayers.map(player=>this.isOwnPlayer(player)?{...player,avatar:this.currentAvatar}:player).sort((a,b)=>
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
  this.intro=false;this.importOpen=false;
   this.syncTrainer();
   this.checkRewardUnlocks();
   this.grantAchievementTokens();
   this.backfillNotices();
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
     this.kennyClock=Date.now();this.settleKennyIfExpired();
     if(this.cloud.session&&this.cloudMaySave){
       void this.checkOwnAccountNotice();
       if(this.view==='friends')void this.refreshFriends();
       else void this.refreshExclusiveTitle().then(()=>this.publishFriendCard());
       this.queueCloudSave();
     }
     if(this.currentPage.companionId&&this.currentPage.view!=='platformer'&&!this.canAccessCompanion(this.currentPage.companionId))this.navigate('/companions',true);
     if(this.routeNoticeId&&(!this.cloudConfigured||this.cloudMaySave)){
       const event=this.notificationEvents.find(e=>e.id===this.routeNoticeId);
       this.routeNoticeId=null;
       if(event)this.openNotice(event);else this.navigate('/',true);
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
       if(this.view==='friends')void this.refreshFriends();
       else void this.refreshExclusiveTitle().then(()=>this.publishFriendCard());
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
   this.navigate('/',true);this.intro=false;write(INTRO,'1');
   this.changeDetector.markForCheck();
 }

 get level(){return levelFor(this.profile.xp);}
 get levelBegin(){return (this.level-1)**2*110;}
 get levelEnd(){return this.level**2*110;}
 get levelProgress(){return Math.min(100,Math.round(100*(this.profile.xp-this.levelBegin)/(this.levelEnd-this.levelBegin)));}
 get subjectsAll():Subject[]{
   return [...SUBJECTS,...(this.profile.customSubjects||[]).map(s=>({id:s.id,name:s.name,short:s.name.slice(0,4).toUpperCase(),icon:s.emoji,group:'Andere',color:'#c6a7ff',desc:'Deine eigene Lernwelt.'}))];
 }
 get selected(){return this.currentPage.world;}
 get selectedSubject(){return this.subjectsAll.find(s=>s.id===this.selected);}
 get learningCounts(){return Object.fromEntries(this.subjectsAll.map(s=>[s.id,this.getTrainerForSubject(s.id).length]));}
 get learningDetailCards():LearningDetailCard[]{return this.getTrainerForSubject(this.selected||'').map(trainer=>({trainer,topic:learningPackageMetadata(trainer).topic,course:this.accountDataPending?null:assessmentProgress(trainer.id,this.snapshot(trainer))}));}
 get orderedSubjects():Subject[]{return orderLearningWorlds(this.subjectsAll,TRAINERS);}
 get dashboard(){
   const state:DashboardState=!this.cloudReady||this.cloudHydrating?'loading':this.cloudConfigured&&!this.cloud.session?'signed-out':this.cloudConfigured&&!this.cloudMaySave?'error':'ready';
   const day=localDay(new Date()),news=currentNews(DASHBOARD_NEWS,day);
   if(state!=='ready')return dashboardModel({state,nickname:'',resume:[],missions:[],event:null,news});
   const cards=this.companionCards;
   const sources=[['chem','nawi-test-01'],['chem2','nawi-test-02'],['dsai','dsai-test-01']] as const;
   const status=dailyStatus(day,parse(read(CLOUD_DAILY_KEY)),sources.map(([prefix,id])=>({prefix,save:this.snapshot(TRAINERS.find(t=>t.id===id)!)})));
   return dashboardModel({state,nickname:this.profile.nickname,resume:resumeEntries(TRAINERS,t=>this.snapshot(t),this.profile.activity),missions:dashboardMissions(cards,status),event:dashboardEvent(this.currentSeason,cards,this.kennyClock),news});
 }
 openDashboardMission(event:{id:string;mode:'quiz'|'boss'|'missions'}){
   const def=companionById(event.id);
   if(!def?.dailyMissions||!this.canAccessCompanion(event.id)||!this.cloudReady||(this.cloudConfigured&&!this.cloudMaySave))return;
   const url=new URL(def.world.path,document.baseURI);url.searchParams.set('mode',event.mode);window.location.assign(url.href);
 }
 openDashboardSeason(id:string){if(this.currentSeason?.id===id)this.navigate('/season/'+id);}
 openDashboardNews(id:string){if(!this.patchNotes.some(p=>p.id===id))return;this.notificationTab='patches';this.selectedPatch=id;this.notificationsOpen=true;if(!this.accountDataPending)this.markNotice('patch:'+id);}

 get filteredSubjects(){return filterLearningWorlds(this.orderedSubjects,this.group,this.search);}
 get drops(){return SHOP_DROPS.filter(d=>d.status==='live');}
 private get accountDataPending(){return !this.cloudReady||this.cloudHydrating||(this.cloudConfigured&&(!this.cloud.session||!this.cloudMaySave));}
 get shopLoading(){return this.accountDataPending;}
 get shopUnowned(){return SHOP_ITEMS.filter(i=>i.cost>0&&isPlayerCosmeticSlot(i.group)&&this.drops.some(d=>d.id===i.drop)&&!this.owns(i));}
 get shopFilterCount(){return Number(this.shopGroup!=='Alle')+Number(this.shopDrop!=='Alle')+Number(this.shopSort!=='default');}
 setShopMode(mode:'buyable'|'discover'){this.shopMode=mode;this.closePreview();}
 resetShopFilters(){this.shopGroup='Alle';this.shopDrop='Alle';this.shopSort='default';this.closePreview();}
 trackShopItem(_index:number,item:ShopItem){return item.id;}
 canShopBuy(item:ShopItem){return !this.shopLoading&&this.shopUnowned.some(i=>i.id===item.id)&&this.isUnlocked(item)&&this.profile.tokens>=item.cost;}
 buyShopItem(item:ShopItem){
   // Resolve the canonical offer and recheck ownership at command time.
   const offer=this.shopUnowned.find(i=>i.id===item.id);
   if(!offer||!this.canShopBuy(offer))return;
   this.purchaseCosmetic(offer);
 }
 itemProgressPercent(item:ShopItem):number{
   if(this.owns(item)||this.isUnlocked(item))return 100;
   if(item.drop==='global')return Math.min(100,Math.floor(100*this.level/(item.level||1)));
   if(!item.requirement)return 0;
   // Verse item progress depends entirely on study achievements; global items use player level.
   return Math.min(100,Math.floor(100*this.itemMetricProgress(item)/item.requirement.value));
 }
 readonly groupLabel=cosmeticGroupLabel;
 readonly itemNameSuffix=cosmeticNameSuffix;
 readonly itemDisplayName=cosmeticDisplayName;

 get filteredItems(){return this.shopLoading?[]:this.shopUnowned.filter(i=>(this.shopMode==='discover'||this.isUnlocked(i))&&(this.shopGroup==='Alle'||i.group===this.shopGroup)&&(this.shopDrop==='Alle'||itemInChemDrop(i,this.shopDrop))).sort((a,b)=>this.shopSort==='price'?a.cost-b.cost||a.name.localeCompare(b.name,'de'):this.shopSort==='name'?a.name.localeCompare(b.name,'de'):Number(this.isUnlocked(b))-Number(this.isUnlocked(a))||this.sortRequirement(a)-this.sortRequirement(b)||a.name.localeCompare(b.name,'de'));}
 private sortRequirement(item:ShopItem){return item.drop==='global'?(item.level||1)*10:(item.requirement?.value||0);}
 get shopCategories(){return ['Alle',...new Set(SHOP_ITEMS.filter(i=>i.cost>0&&i.group!=='dinoSkin'&&this.drops.some(d=>d.id===i.drop)).map(i=>i.group))];}
 chooseDrop(id:string){if(id!=='Alle'&&!this.drops.some(d=>d.id===id))return;this.shopDrop=id;this.closePreview();}
 private itemMetricProgress(item:ShopItem):number{
   if(item.id==='title_chaos')return sharedFischerProgress(TRAINERS.filter(t=>t.subjectId==='nawi').map(t=>this.snapshot(t)));
   return item.requirement?this.metricProgress(item.drop,item.requirement.metric):0;
 }
 metricProgress(drop:string,metric:ShopRequirement['metric']):number{
   const trainer=TRAINERS.find(t=>t.id===drop);if(!trainer)return 0;
   const save=this.snapshot(trainer),solved=isObj(save['solved'])?save['solved']:{};
   if(metric==='chemLesson'||metric==='chemQuiz'||metric==='chemWorkshop'||metric==='chemLab')return drop==='nawi-test-02'?chemProgress(save,metric):0;
   if(metric==='fossilQuiz')return drop==='nawi-test-02'?fossilQuizProgress(save):0;
   if(drop==='wmc-pa-01'&&(metric==='webFix'||metric==='webPlus')){const prefix=metric==='webFix'?'qf':'qp';return Object.keys(solved).filter(id=>id.startsWith(prefix)&&id.length===4&&Number(id.slice(2))>=1&&Number(id.slice(2))<=40&&solved[id]===true).length;}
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
   if(SHOP_DROPS.some(d=>d.id===item.drop&&d.status==='upcoming'))return false;
   // Only universal cosmetics are gated by the player profile level.
   if(item.drop==='global')return this.level>=(item.level||1);
   if(!item.requirement)return false;
   return this.itemMetricProgress(item)>=item.requirement.value;
 }
 requirementLabel(item:ShopItem):string{
   if(item.drop==='global')return 'Ab Profil-Level '+(item.level||1);
   const r=item.requirement;if(!r)return 'Drop noch nicht verfügbar';
   const value=this.itemMetricProgress(item);
   const captions={academy:'Lernlektionen',book:'vollständig gelöste Buchbeispiele',descriptor:'richtig gelöste Deskriptor-Aufgaben',quiz:'Quizfragen',draw:'Code- oder Zeichenaufgaben',reaction:'Reaktionsaufgaben',sorter:'Data-Sorter-Aufgaben',pipeline:'Prozess-Puzzles',forecast:'Festival-Prognosen',fossilQuiz:'Erdöl-Quizfragen',chemLesson:'Lernlektionen',chemQuiz:'Quizfragen',chemWorkshop:'Molekülwerkstatt-Missionen',chemLab:'Labormissionen',webFix:'richtige Fragen in Fix positiv',webPlus:'richtige Fragen in Positiv und mehr',boss:'Boss-Ergebnis'};
   const proof=item.id==='title_chaos'?'ChemVerse-Boss (beliebiger Test): '+value+'% / 100%':r.metric==='boss'?'Boss: '+value+'% / '+r.value+'%':value+'/'+r.value+' '+captions[r.metric];
   return proof;
 }
 openKennyVerse(mode:'overview'|'missions'|'quiz'|'boss'|'expeditions'|'labor'='overview'){
   this.kennyClock=Date.now();
   if(!this.kennyPresent){
     this.openCompanions();
     this.alert('Kennyverse ist nur während Kennys Season oder mit Kenny als dauerhaftem Level-5-Begleiter erreichbar.');
     return;
   }
   const url=new URL(companionById('kenny')!.world.path,document.baseURI);
   if(mode!=='overview')url.searchParams.set('mode',mode);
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
 get ownedCatalogItems(){return ownedPlayerCosmetics([...this.items,...LEGACY_OWNED_ITEMS],item=>this.owns(item));}
 get inventoryCards(): InventoryCard[] {
   return this.ownedCatalogItems.slice().sort((a,b)=>a.name.localeCompare(b.name,'de')).map((item) => ({
     item,
     equipped: this.active(item),
     collection: ({nawi:'ChemVerse',dsai:'DsaiVerse',pos:'SharpVerse',maths:'MathsVerse',wmc:'WebVerse',global:'Studyverse',kenny:'Dino-Verse',christmas:'Weihnachten 2026'} as Record<string,string>)[item.drop.split('-')[0]]||this.dropLabel(item.drop),
     category: this.groupLabel(item.group),
     nameSuffix: this.itemNameSuffix(item),
     sourceLabel: this.isKennyReward(item) ? 'Durch Kenny freigeschaltet' : '',
   }));
 }

 get lockerDefaults(){return defaultEquip();}
 equipLockerCosmetic(item:ShopItem){
   if(!this.cloudReady||(this.cloudConfigured&&!this.cloudMaySave))return;
   const owned=this.ownedCatalogItems.find(candidate=>candidate.id===item.id);
   if(!owned)return;
   const command=planCosmeticEquip(owned,i=>this.owns(i),i=>this.active(i),i=>this.avatarEquipValue(i));
   if(!command)return;
   this.profile.equipped[command.slot]=command.value;
   this.rememberEquipment(command.slot);
   this.checkFischerEasterEgg();
   this.save();
 }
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
     [KENNY_SEASON.id]:`Kenny – Season ${KENNY_SEASON.season}`
   };
   return names[id]||this.drops.find(drop=>drop.id===id)?.title||
     (id==='maths-hw-02'?'MathsVerse · Archiv':id==='maths-sa-01'?'MathsVerse · 1. SA':id==='exclusive'?'Exklusiv':id);
 }
 openInventory(){this.navigate('/locker');}
 openCompanions(){this.navigate('/companions');}
 closeKennyPlatformer(): void {
   if(new URLSearchParams(this.currentPage.path.split('?')[1]||'').get('return')==='kennyverse'){this.openKennyVerse('expeditions');return;}
   this.openCompanion('kenny');
 }
 openGameplayEntry():void{
   const section=this.currentPage.path.split('/')[3];
   this.openKennyVerse(section==='quiz'||section==='boss'||section==='missions'?section:section==='research'?'labor':'overview');
 }
 openSeason(){this.navigate(this.currentSeason?'/season/'+this.currentSeason.id:'/season');}
 openDinoDesigner(){
   if(!this.kennyPresent){this.openCompanions();return;}
   if(this.view==='companion-designer')return;
   this.navigate('/companions/kenny/skins');
 }
 closeDinoDesigner(){
   if(this.kennySkinSaving)return;
   if(this.kennyPanel==='designer'){
     if(window.parent!==window)window.parent.postMessage({type:'studyverse-kenny-designer-close'},window.location.origin);
     else window.location.assign('kennyverse/index.html');
     return;
   }
   this.navigate(this.designerReturnPath);
 }
 readonly kennyEventItems=KENNY_EVENT_ITEMS;
 get kennyOwnedEventIds():string[]{return KENNY_EVENT_ITEMS.filter(item=>this.owns(item)).map(item=>item.id);}
 get kennyState():DinoSeasonState{return this.seasonProgress.state(this.profile.dinoSeasons);}
 get kennyLevel():number{return dinoLevel(this.kennyState.feeds);}
 get kennyVisualLevel():number{return dinoLevel(this.kennyVisibleFeeds??this.kennyState.feeds);}
 get kennyActive():boolean{return isKennyActive(this.kennyClock);}
 get kennyPermanent():boolean{return kennyStaysAfterSeason(this.kennyState);}
 get kennyPresent():boolean{return this.canAccessCompanion('kenny');}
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
   return (this.companionAccess('kenny')?.skin||'blue') as DinoSeasonState['skin'];
 }
 get kennySkins(){return ownedSkinChoices(companionById('kenny')!,this.profile.inventory);}
 get kennyPools(){return this.seasonProgress.pools(SHOP_ITEMS,this.profile.inventory);}
 get kennyOdds(){return actualDinoOdds(this.kennyLevel,this.kennyPools);}
 get kennyPoolEmpty(){return !Object.values(this.kennyPools).some(items=>items.length);}
 get kennyCanFeed(){return this.seasonProgress.canFeed({now:this.kennyClock,busy:this.kennyBusy,animating:this.kennyFeeding,celebrating:!!this.celebration.length,tokens:this.profile.tokens,ready:this.cloudReady,configured:this.cloudConfigured,signedIn:!!this.cloud.session,maySave:this.cloudMaySave});}
 get kennyCashback():number{return cashbackDue(this.kennyState);}
 get kennyRegularExclusivesComplete():boolean{
   return KENNY_EVENT_ITEMS.filter(item=>item.id!=='kenny_skin_zebra'&&item.id!=='kenny_skin_reindeer').every(item=>this.owns(item));
 }
 get kennyPoolPreview(){return this.seasonProgress.preview(this.kennyLevel,this.kennyPools);}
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
   const result=this.seasonProgress.feed(before,this.kennyPools,previous.inventory,previous.kennyWonItems,()=>this.randomDino());
   const {priorLevel,prize,next,reachedLevelFive}=result;
   this.kennyBusy=true;this.kennyFeeding=true;this.kennyVisibleFeeds=before.feeds;this.changeDetector.markForCheck();
   const feedingAnimation=new Promise<void>(resolve=>window.setTimeout(resolve,3200));
   this.profile.tokens=this.profile.tokens-KENNY_SEASON.price+prize.tokens;
   this.profile.dinoSeasons={...(this.profile.dinoSeasons||{}),[KENNY_SEASON.id]:next};
   this.profile.inventory=result.inventory;
   this.profile.kennyWonItems=result.won;
   this.profile.activity=[{label:'🦖 Kenny gefüttert · '+(prize.item?.name||prize.tokens+' TT'),
     date:new Date().toISOString(),amount:prize.tokens-KENNY_SEASON.price},...this.profile.activity].slice(0,30);
   const group='feed:'+KENNY_SEASON.id+':'+next.feeds;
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
   if(prize.tokens)this.alert('Kenny hat TT gefunden',prize.tokens);
   this.kennyBusy=false;this.changeDetector.markForCheck();
 }
 private settleKennyIfExpired():void{
   if(!this.cloudReady||this.kennyBusy)return;
   if(this.cloudConfigured&&!this.cloudMaySave)return;
   const result=this.seasonProgress.settle(this.kennyState,Date.now());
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
     if(trainer.id==='nawi-test-02'&&this.profile.fischerEasterEggCompleted===true)items.push({...FISCHER_ACHIEVEMENT,value:1,done:true,percent:100});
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
 trackAchievementGroup(_index:number,group:{trainer:{id:string}}){return group.trainer.id;}
 trackAchievement(_index:number,achievement:{id:string}){return achievement.id;}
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
 openProfileSettings(){this.navigate('/profile/settings');}
 getTrainerForSubject(id:string){return packagesForWorld(TRAINERS,id);}

  learningPackageProgress(trainer:TrainerDef){
    if(this.accountDataPending)return null;
    return trainerProgress(trainer,this.snapshot(trainer));
  }
 subjectHasTrainer(id:string):boolean{return hasLearningWorld(TRAINERS,id);}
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
 readonly fischerHint=FISCHER_HINT;
 get showFischerHint(){return this.cloudReady&&!this.cloudHydrating&&this.profile.fischerEasterEggUnlocked===true&&this.profile.fischerEasterEggHintSeen!==true;}
 acknowledgeFischerHint(){this.profile.fischerEasterEggHintSeen=true;this.save();}
 private checkFischerEasterEgg(){
   const trainer=TRAINERS.find(t=>t.id==='nawi-test-02');
   const result=advanceFischer(this.profile,trainer?this.snapshot(trainer):{});
   if(result.unlocked)this.recordNotice({id:'fischer:hint',group:'fischer:hint',title:'Ein kleines Geheimnis',detail:FISCHER_HINT,importance:'special',target:'locker',icon:'?'});
   if(result.completed){
     const group=this.noticeGroup||'fischer:completed';
     this.recordNotice({id:'fischer:achievement',group,title:'Achievement freigeschaltet',detail:FISCHER_ACHIEVEMENT.title+' · +'+result.paid+' TT',importance:'special',target:'profile',icon:'♛'});
     this.recordNotice({id:'fischer:title',group,title:'Prestigetitel erhalten',detail:'Der Unterschätzte',importance:'special',target:'locker',item:'chem_title_underestimated',icon:'♛'});
     if(!this.noticeGroup)this.showNoticeGroup(group);
   }
   if(result.unlocked||result.completed)this.save();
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
   this.checkFischerEasterEgg();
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

 avatarEquipValue(item:ShopItem):string{return item.group==='avatar'?(kennyAvatarSkin(item.id)||item.id==='maths_avatar_pi'||item.id==='maths_owl'||item.id==='web_avatar_bug'||item.id==='bwm_mouse'?item.id:item.icon):(item.equip||item.id);}
 go(page:View){this.navigate(VIEW_PATH[page]);}
 choose(id:string){if(!this.subjectHasTrainer(id))return;this.navigate('/learning/'+encodeURIComponent(id));}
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
   this.intro=false;this.importOpen=false;this.navigate('/profile');this.queueCloudSave();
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
   return item.drop!=='global'&&!item.drop.startsWith('nawi-test-0')&&!!item.requirement&&
     this.itemMetricProgress(item)<item.requirement.value;
 }
 active(item:ShopItem){
   if(item.group==='dinoSkin')return this.kennySkin===item.equip;
   const key=item.group,value=this.avatarEquipValue(item);
   return this.profile.equipped[key]===value ||
     (item.group==='avatar'&&(item.id==='maths_avatar_pi'||item.id==='maths_owl')&&this.profile.equipped[key]===item.icon) ||
     item.id==='kenny_avatar'&&this.profile.equipped[key]==='🦖';
 }
 private purchaseCosmetic(item:ShopItem){
   if(!this.cloudReady||(this.cloudConfigured&&!this.cloudMaySave)||!this.canShopBuy(item))return;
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
   this.previewed=null;this.save();
 }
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
 openTrainer(id:string,mode?:'quiz'|'boss'){
   const trainer=findLearningTrainer(TRAINERS,id);if(!trainer){this.alert('Diese Lernwelt ist noch nicht verfügbar.');return;}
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
).test(id)&&solved[id]===true).length;}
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
   if(SHOP_DROPS.some(d=>d.id===item.drop&&d.status==='upcoming'))return false;
   // Only universal cosmetics are gated by the player profile level.
   if(item.drop==='global')return this.level>=(item.level||1);
   if(!item.requirement)return false;
   return this.itemMetricProgress(item)>=item.requirement.value;
 }
 requirementLabel(item:ShopItem):string{
   if(item.drop==='global')return 'Ab Profil-Level '+(item.level||1);
   const r=item.requirement;if(!r)return 'Drop noch nicht verfügbar';
   const value=this.itemMetricProgress(item);
   const captions={academy:'Lernlektionen',book:'vollständig gelöste Buchbeispiele',descriptor:'richtig gelöste Deskriptor-Aufgaben',quiz:'Quizfragen',draw:'Code- oder Zeichenaufgaben',reaction:'Reaktionsaufgaben',sorter:'Data-Sorter-Aufgaben',pipeline:'Prozess-Puzzles',forecast:'Festival-Prognosen',fossilQuiz:'Erdöl-Quizfragen',chemLesson:'Lernlektionen',chemQuiz:'Quizfragen',chemWorkshop:'Molekülwerkstatt-Missionen',chemLab:'Labormissionen',boss:'Boss-Ergebnis'};
   const proof=item.id==='title_chaos'?'ChemVerse-Boss (beliebiger Test): '+value+'% / 100%':r.metric==='boss'?'Boss: '+value+'% / '+r.value+'%':value+'/'+r.value+' '+captions[r.metric];
   return proof;
 }
 openKennyVerse(mode:'overview'|'missions'|'quiz'|'boss'|'expeditions'|'labor'='overview'){
   this.kennyClock=Date.now();
   if(!this.kennyPresent){
     this.openCompanions();
     this.alert('Kennyverse ist nur während Kennys Season oder mit Kenny als dauerhaftem Level-5-Begleiter erreichbar.');
     return;
   }
   const url=new URL(companionById('kenny')!.world.path,document.baseURI);
   if(mode!=='overview')url.searchParams.set('mode',mode);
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
 get ownedCatalogItems(){return ownedPlayerCosmetics([...this.items,...LEGACY_OWNED_ITEMS],item=>this.owns(item));}
 get inventoryCards(): InventoryCard[] {
   return this.ownedCatalogItems.slice().sort((a,b)=>a.name.localeCompare(b.name,'de')).map((item) => ({
     item,
     equipped: this.active(item),
     collection: ({nawi:'ChemVerse',dsai:'DsaiVerse',pos:'SharpVerse',maths:'MathsVerse',wmc:'WebVerse',global:'Studyverse',kenny:'Dino-Verse',christmas:'Weihnachten 2026'} as Record<string,string>)[item.drop.split('-')[0]]||this.dropLabel(item.drop),
     category: this.groupLabel(item.group),
     nameSuffix: this.itemNameSuffix(item),
     sourceLabel: this.isKennyReward(item) ? 'Durch Kenny freigeschaltet' : '',
   }));
 }

 get lockerDefaults(){return defaultEquip();}
 equipLockerCosmetic(item:ShopItem){
   if(!this.cloudReady||(this.cloudConfigured&&!this.cloudMaySave))return;
   const owned=this.ownedCatalogItems.find(candidate=>candidate.id===item.id);
   if(!owned)return;
   const command=planCosmeticEquip(owned,i=>this.owns(i),i=>this.active(i),i=>this.avatarEquipValue(i));
   if(!command)return;
   this.profile.equipped[command.slot]=command.value;
   this.rememberEquipment(command.slot);
   this.checkFischerEasterEgg();
   this.save();
 }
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
     [KENNY_SEASON.id]:`Kenny – Season ${KENNY_SEASON.season}`
   };
   return names[id]||this.drops.find(drop=>drop.id===id)?.title||
     (id==='maths-hw-02'?'MathsVerse · Archiv':id==='maths-sa-01'?'MathsVerse · 1. SA':id==='exclusive'?'Exklusiv':id);
 }
 openInventory(){this.navigate('/locker');}
 openCompanions(){this.navigate('/companions');}
 closeKennyPlatformer(): void {
   if(new URLSearchParams(this.currentPage.path.split('?')[1]||'').get('return')==='kennyverse'){this.openKennyVerse('expeditions');return;}
   this.openCompanion('kenny');
 }
 openGameplayEntry():void{
   const section=this.currentPage.path.split('/')[3];
   this.openKennyVerse(section==='quiz'||section==='boss'||section==='missions'?section:section==='research'?'labor':'overview');
 }
 openSeason(){this.navigate(this.currentSeason?'/season/'+this.currentSeason.id:'/season');}
 openDinoDesigner(){
   if(!this.kennyPresent){this.openCompanions();return;}
   if(this.view==='companion-designer')return;
   this.navigate('/companions/kenny/skins');
 }
 closeDinoDesigner(){
   if(this.kennySkinSaving)return;
   if(this.kennyPanel==='designer'){
     if(window.parent!==window)window.parent.postMessage({type:'studyverse-kenny-designer-close'},window.location.origin);
     else window.location.assign('kennyverse/index.html');
     return;
   }
   this.navigate(this.designerReturnPath);
 }
 readonly kennyEventItems=KENNY_EVENT_ITEMS;
 get kennyOwnedEventIds():string[]{return KENNY_EVENT_ITEMS.filter(item=>this.owns(item)).map(item=>item.id);}
 get kennyState():DinoSeasonState{return this.seasonProgress.state(this.profile.dinoSeasons);}
 get kennyLevel():number{return dinoLevel(this.kennyState.feeds);}
 get kennyVisualLevel():number{return dinoLevel(this.kennyVisibleFeeds??this.kennyState.feeds);}
 get kennyActive():boolean{return isKennyActive(this.kennyClock);}
 get kennyPermanent():boolean{return kennyStaysAfterSeason(this.kennyState);}
 get kennyPresent():boolean{return this.canAccessCompanion('kenny');}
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
   return (this.companionAccess('kenny')?.skin||'blue') as DinoSeasonState['skin'];
 }
 get kennySkins(){return ownedSkinChoices(companionById('kenny')!,this.profile.inventory);}
 get kennyPools(){return this.seasonProgress.pools(SHOP_ITEMS,this.profile.inventory);}
 get kennyOdds(){return actualDinoOdds(this.kennyLevel,this.kennyPools);}
 get kennyPoolEmpty(){return !Object.values(this.kennyPools).some(items=>items.length);}
 get kennyCanFeed(){return this.seasonProgress.canFeed({now:this.kennyClock,busy:this.kennyBusy,animating:this.kennyFeeding,celebrating:!!this.celebration.length,tokens:this.profile.tokens,ready:this.cloudReady,configured:this.cloudConfigured,signedIn:!!this.cloud.session,maySave:this.cloudMaySave});}
 get kennyCashback():number{return cashbackDue(this.kennyState);}
 get kennyRegularExclusivesComplete():boolean{
   return KENNY_EVENT_ITEMS.filter(item=>item.id!=='kenny_skin_zebra'&&item.id!=='kenny_skin_reindeer').every(item=>this.owns(item));
 }
 get kennyPoolPreview(){return this.seasonProgress.preview(this.kennyLevel,this.kennyPools);}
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
   const result=this.seasonProgress.feed(before,this.kennyPools,previous.inventory,previous.kennyWonItems,()=>this.randomDino());
   const {priorLevel,prize,next,reachedLevelFive}=result;
   this.kennyBusy=true;this.kennyFeeding=true;this.kennyVisibleFeeds=before.feeds;this.changeDetector.markForCheck();
   const feedingAnimation=new Promise<void>(resolve=>window.setTimeout(resolve,3200));
   this.profile.tokens=this.profile.tokens-KENNY_SEASON.price+prize.tokens;
   this.profile.dinoSeasons={...(this.profile.dinoSeasons||{}),[KENNY_SEASON.id]:next};
   this.profile.inventory=result.inventory;
   this.profile.kennyWonItems=result.won;
   this.profile.activity=[{label:'🦖 Kenny gefüttert · '+(prize.item?.name||prize.tokens+' TT'),
     date:new Date().toISOString(),amount:prize.tokens-KENNY_SEASON.price},...this.profile.activity].slice(0,30);
   const group='feed:'+KENNY_SEASON.id+':'+next.feeds;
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
   if(prize.tokens)this.alert('Kenny hat TT gefunden',prize.tokens);
   this.kennyBusy=false;this.changeDetector.markForCheck();
 }
 private settleKennyIfExpired():void{
   if(!this.cloudReady||this.kennyBusy)return;
   if(this.cloudConfigured&&!this.cloudMaySave)return;
   const result=this.seasonProgress.settle(this.kennyState,Date.now());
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
     if(trainer.id==='nawi-test-02'&&this.profile.fischerEasterEggCompleted===true)items.push({...FISCHER_ACHIEVEMENT,value:1,done:true,percent:100});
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
 trackAchievementGroup(_index:number,group:{trainer:{id:string}}){return group.trainer.id;}
 trackAchievement(_index:number,achievement:{id:string}){return achievement.id;}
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
 openProfileSettings(){this.navigate('/profile/settings');}
 getTrainerForSubject(id:string){return packagesForWorld(TRAINERS,id);}

  learningPackageProgress(trainer:TrainerDef){
    if(this.accountDataPending)return null;
    return trainerProgress(trainer,this.snapshot(trainer));
  }
 subjectHasTrainer(id:string):boolean{return hasLearningWorld(TRAINERS,id);}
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
 readonly fischerHint=FISCHER_HINT;
 get showFischerHint(){return this.cloudReady&&!this.cloudHydrating&&this.profile.fischerEasterEggUnlocked===true&&this.profile.fischerEasterEggHintSeen!==true;}
 acknowledgeFischerHint(){this.profile.fischerEasterEggHintSeen=true;this.save();}
 private checkFischerEasterEgg(){
   const trainer=TRAINERS.find(t=>t.id==='nawi-test-02');
   const result=advanceFischer(this.profile,trainer?this.snapshot(trainer):{});
   if(result.unlocked)this.recordNotice({id:'fischer:hint',group:'fischer:hint',title:'Ein kleines Geheimnis',detail:FISCHER_HINT,importance:'special',target:'locker',icon:'?'});
   if(result.completed){
     const group=this.noticeGroup||'fischer:completed';
     this.recordNotice({id:'fischer:achievement',group,title:'Achievement freigeschaltet',detail:FISCHER_ACHIEVEMENT.title+' · +'+result.paid+' TT',importance:'special',target:'profile',icon:'♛'});
     this.recordNotice({id:'fischer:title',group,title:'Prestigetitel erhalten',detail:'Der Unterschätzte',importance:'special',target:'locker',item:'chem_title_underestimated',icon:'♛'});
     if(!this.noticeGroup)this.showNoticeGroup(group);
   }
   if(result.unlocked||result.completed)this.save();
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
   this.checkFischerEasterEgg();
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

 avatarEquipValue(item:ShopItem):string{return item.group==='avatar'?(kennyAvatarSkin(item.id)||item.id==='maths_avatar_pi'||item.id==='maths_owl'||item.id==='web_avatar_bug'||item.id==='bwm_mouse'?item.id:item.icon):(item.equip||item.id);}
 go(page:View){this.navigate(VIEW_PATH[page]);}
 choose(id:string){if(!this.subjectHasTrainer(id))return;this.navigate('/learning/'+encodeURIComponent(id));}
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
   this.intro=false;this.importOpen=false;this.navigate('/profile');this.queueCloudSave();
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
   return item.drop!=='global'&&!item.drop.startsWith('nawi-test-0')&&!!item.requirement&&
     this.itemMetricProgress(item)<item.requirement.value;
 }
 active(item:ShopItem){
   if(item.group==='dinoSkin')return this.kennySkin===item.equip;
   const key=item.group,value=this.avatarEquipValue(item);
   return this.profile.equipped[key]===value ||
     (item.group==='avatar'&&(item.id==='maths_avatar_pi'||item.id==='maths_owl')&&this.profile.equipped[key]===item.icon) ||
     item.id==='kenny_avatar'&&this.profile.equipped[key]==='🦖';
 }
 private purchaseCosmetic(item:ShopItem){
   if(!this.cloudReady||(this.cloudConfigured&&!this.cloudMaySave)||!this.canShopBuy(item))return;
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
   this.previewed=null;this.save();
 }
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
 openTrainer(id:string,mode?:'quiz'|'boss'){
   const trainer=findLearningTrainer(TRAINERS,id);if(!trainer){this.alert('Diese Lernwelt ist noch nicht verfügbar.');return;}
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
