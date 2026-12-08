import { dinoLevel, hasKennyCompanion, isKennyActive, kennyPortrait, kennyStaysAfterSeason, KENNY_SEASON, normalizeDinoState } from '../../dino-season';
import { CompanionAccess, CompanionDefinition, ownedSkinChoices } from './companion-registry';
import { normalizeCompanions } from '../dinoverse/equipment/companion-equipment.model';
/** Read-only adapter for the existing Phase 0 profile; no duplicate ownership/equipment record. */
export interface CompanionProfile {dinoSeasons?:Record<string,unknown>;inventory:readonly string[];companions?:unknown;}
export function readCompanion(definition:CompanionDefinition,profile:CompanionProfile,now:number):CompanionAccess|null{
 if(definition.id!=='kenny')return null; // Future companions get an explicit adapter, never fabricated access.
 const state=normalizeDinoState(profile.dinoSeasons?.[KENNY_SEASON.id]);
 const skins=ownedSkinChoices(definition,profile.inventory);
 const skin=skins.some(s=>s.id===state.skin&&s.owned)?state.skin:'blue';
 return {level:dinoLevel(state.feeds),maxLevel:5,available:hasKennyCompanion(state,now),permanent:kennyStaysAfterSeason(state),
 seasonActive:isKennyActive(now),skin,portrait:kennyPortrait(skin)};
}
export function readCompanionEquipment(id:string,profile:CompanionProfile){
 return id==='kenny'?normalizeCompanions(profile.companions):null;
}
