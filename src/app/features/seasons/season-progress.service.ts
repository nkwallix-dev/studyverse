import { KENNY_SEASON, KENNY_BLUE_SKIN, KENNY_BLUE_AVATAR, KENNY_EVENT_ITEMS, DinoSeasonState,
 normalizeDinoState, dinoLevel, eligibleDinoItems, actualDinoOdds, drawDinoReward, kennyAvatarForSkin, settleDinoSeason, isKennyActive } from '../../dino-season';
import type { ShopItem } from '../../shop-items';
export interface FeedGate {now:number;busy:boolean;animating:boolean;celebrating:boolean;tokens:number;ready:boolean;configured:boolean;signedIn:boolean;maySave:boolean;}
/** Pure domain service. All persistence/notifications remain in the existing account coordinator. */
export class SeasonProgressService {
 state(seasons:Record<string,DinoSeasonState>|undefined):DinoSeasonState{return normalizeDinoState(seasons?.[KENNY_SEASON.id]);}
 canFeed(g:FeedGate):boolean{return isKennyActive(g.now)&&!g.busy&&!g.animating&&!g.celebrating&&g.tokens>=KENNY_SEASON.price&&g.ready&&(!g.configured||g.signedIn&&g.maySave);}
 pools(items:ShopItem[],inventory:string[]){return eligibleDinoItems(items,new Set(inventory));}
 preview(level:number,pools:ReturnType<typeof eligibleDinoItems>){
   const odds=actualDinoOdds(level,pools);
   const categories=[
     {key:'event',name:'Saisonexklusiv'},{key:'large',name:'Banner, Hintergründe & Themes'},
     {key:'medium',name:'Effekte & Rahmen'},{key:'small',name:'Avatare & Titel'}
   ] as const;
   return categories.map(category=>({...category,
     items:category.key==='event'?[...pools.event,...pools.reindeer,...pools.zebra]:pools[category.key],
     chance:category.key==='event'?odds.event+odds.reindeer+odds.zebra:odds[category.key]}));
 }
 feed(before:DinoSeasonState,pools:ReturnType<typeof eligibleDinoItems>,inventory:string[],won:Record<string,boolean>|undefined,random:()=>number){
   const priorLevel=dinoLevel(before.feeds),prize=drawDinoReward(priorLevel,pools,random);
   const avatar=kennyAvatarForSkin(prize.item?.id);
   const winterBanner=prize.item?.id==='kenny_skin_reindeer'?'kenny_winter_banner':null;
   const next={...before,feeds:before.feeds+1};
   const reachedLevelFive=priorLevel<5&&dinoLevel(next.feeds)===5;
   if(priorLevel===5){next.overfeeds++;next.overTokenWins+=prize.tokens;}
   const granted:string[]=[];
   if(prize.item){
     if(avatar&&!inventory.includes(KENNY_BLUE_SKIN.id))granted.push(KENNY_BLUE_SKIN.id);
     granted.push(prize.item.id);
     if(avatar)granted.push(avatar.id);
     if(winterBanner)granted.push(winterBanner);
   }
   if(reachedLevelFive)granted.push(KENNY_BLUE_AVATAR.id);
   return {priorLevel,prize,next,reachedLevelFive,inventory:[...new Set([...inventory,...granted])],
     won:prize.item?{...won,[prize.item.id]:true,...(avatar?{[avatar.id]:true}:{})}:won};
 }
 settle(state:DinoSeasonState,now:number){return settleDinoSeason(state,now);}
}
