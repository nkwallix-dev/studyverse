// Central transitional routing model. Feature extraction follows in phases 2–7.
export type View='dashboard'|'subjects'|'shop'|'profile'|'achievements'|'friends'|'companions'|'companion-equipment'|'platformer'|'gameplay-entry'|'locker'|'season'|'companion-designer';
export type ProfileTab='overview'|'achievements'|'settings';
export type MainDestination='dashboard'|'learning'|'shop'|'locker'|'companions';
export interface PageRoute {
 path:string; view:View; title:string; main:MainDestination|null; profileTab:ProfileTab;
 world:string|null; chapter:string|null; assessment:string|null; category:string; companionTab:'inventory'|'achievements'; tutorial:boolean; companionId:string|null; companionSection:'equipment'|'skills'|'achievements'|'skins'|null; season:boolean; play:boolean;
}
export const LEGACY_HASHES:Readonly<Record<string,string>>={
 dashboard:'/',home:'/',subjects:'/learning',learning:'/learning',shop:'/shop',inventory:'/locker',inventar:'/locker',spind:'/locker',locker:'/locker',
 companions:'/companions','companion-equipment':'/companions/kenny/skills',profile:'/profile',achievements:'/profile/achievements',
 'profile/achievements':'/profile/achievements','profile-achievements':'/profile/achievements',erfolge:'/profile/achievements',
 'profile/settings':'/profile/settings',settings:'/profile/settings',friends:'/community',community:'/community',dinoverse:'/season','dino-verse':'/season',
 kenny:'/season',designer:'/companions/kenny/skins','kenny-platformer':'/play/kenny/expeditions','kenny-platformer-tutorial':'/play/kenny/expeditions?tutorial=1'
};
export const VIEW_PATH:Readonly<Record<View,string>>={dashboard:'/',subjects:'/learning',shop:'/shop',profile:'/profile',achievements:'/profile/achievements',friends:'/community',companions:'/companions','companion-equipment':'/companions/kenny/skills',platformer:'/play/kenny/expeditions','gameplay-entry':'/play/kenny',locker:'/locker',season:'/season','companion-designer':'/companions/kenny/skins'};
export const LOCKER_CATEGORIES=['avatar','title','theme','banner','atm','fx','frame','font'] as const;
export function normalizeLegacyHash(hash:string):string{
 const value=hash.replace(/^#/,'');
 if(!value)return '/';
 if(value.startsWith('/'))return value;
 if(value.startsWith('notification=')){const id=new URLSearchParams(value).get('notification');return id?'/?notice='+encodeURIComponent(id):'/';}
 return Object.hasOwn(LEGACY_HASHES,value.toLowerCase())?LEGACY_HASHES[value.toLowerCase()]:'/';
}
export function resolvePage(url:string,hasWorld:(id:string)=>boolean,hasChapter:(world:string,id:string)=>boolean,seasonId:string|readonly string[],hasCompanion:(id:string)=>boolean=id=>id==='kenny'):PageRoute{
 const [raw,query='']=url.split('?'),path=raw.replace(/\/$/,'')||'/';
 const base:PageRoute={path:'/',view:'dashboard',title:'Dashboard',main:'dashboard',profileTab:'overview',world:null,chapter:null,assessment:null,category:'Alle',companionTab:'inventory',tutorial:false,companionId:null,companionSection:null,season:false,play:false};
 const page=(v:Partial<PageRoute>)=>({...base,...v});
 const learning=()=>page({path:'/learning',view:'subjects',title:'Lernwelten',main:'learning'});
 const companion=()=>page({path:'/companions',view:'companions',title:'Begleiter',main:'companions'});
 const locker=()=>page({path:'/locker',view:'locker',title:'Spind',main:'locker'});
 const [area,id,section,...rest]=path.split('/').slice(1);
 if(area==='learning'){
  if(!id||!hasWorld(id))return learning();
  const p={...learning(),path:'/learning/'+id,world:id};
  if(section==='assessment'&&rest.length===1&&hasChapter(id,rest[0]))return {...p,path:p.path+'/assessment/'+rest[0],chapter:rest[0],assessment:rest[0]};
  if(rest.length)return p;
  return section&&hasChapter(id,section)?{...p,path:p.path+'/'+section,chapter:section}:p;
 }
 if(rest.length)return base;
 if(path==='/shop')return page({path,view:'shop',title:'Item-Shop',main:'shop'});
 if(area==='locker'){
  if(!section&&(id==='skin'||id==='dinoSkin'))return resolvePage('/companions/kenny/skins',hasWorld,hasChapter,seasonId,hasCompanion);
  if(!section&&(id==='offense'||id==='defense'))return resolvePage('/companions/kenny/equipment',hasWorld,hasChapter,seasonId,hasCompanion);
  if(!section&&LOCKER_CATEGORIES.some(c=>c===id)){
    const item=new URLSearchParams(query).get('item');
    return {...locker(),path:path+(item&&/^[A-Za-z0-9_-]{1,120}$/.test(item)?'?item='+encodeURIComponent(item):''),category:id};
  }
  return locker();
 }
 if(area==='season')return page({path:!section&&(!id||(typeof seasonId==='string'?id===seasonId:seasonId.includes(id)))?path:'/season',view:'season',title:'Season',main:null,season:true});
 if(area==='companions'){
  if(!id||!hasCompanion(id))return companion();
  const p:PageRoute={...companion(),path:'/companions/'+id,companionId:id,title:'Begleiter / '+id.charAt(0).toUpperCase()+id.slice(1)};
  if(section==='skins')return {...p,path,companionSection:section,view:'companion-designer',title:p.title+' / Skins'};
  if(section==='equipment'||section==='skills'||section==='achievements')return {...p,path,companionSection:section,view:'companion-equipment',companionTab:section==='achievements'?'achievements':'inventory',title:p.title+' / '+({equipment:'Ausrüstung',skills:'Skillbaum',achievements:'Erfolge'}[section])};
  return p;
 }
 if(area==='play'){
  if(id!=='kenny')return companion();
  const p:PageRoute={...companion(),path:'/play/kenny',view:'gameplay-entry',title:'Kennyverse',companionId:'kenny',play:true};
  if(section==='expeditions'){const params=new URLSearchParams(query),tutorial=params.get('tutorial')==='1',back=params.get('return')==='kennyverse';const canonical=new URLSearchParams();if(tutorial)canonical.set('tutorial','1');if(back)canonical.set('return','kennyverse');return {...p,path:path+(canonical.size?'?'+canonical.toString():''),view:'platformer',title:'Kennyverse / Expedition',tutorial};}
  if(section==='missions'||section==='quiz'||section==='boss'||section==='research')return {...p,path:'/play/kenny/'+section};
  return p;
 }
 if(area==='profile'){
  const profileTab:ProfileTab=!section&&id==='achievements'?'achievements':!section&&id==='settings'?'settings':'overview';
  return page({path:profileTab==='overview'?'/profile':'/profile/'+profileTab,view:'profile',main:null,profileTab,title:'Mein Profil'+(profileTab==='overview'?'':profileTab==='settings'?' / Einstellungen':' / Achievements')});
 }
 if(path==='/community')return page({path,view:'friends',title:'Freunde',main:null});
 return base;
}
