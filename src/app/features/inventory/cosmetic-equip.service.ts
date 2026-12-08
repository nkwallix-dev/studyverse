import type { ShopItem } from '../../shop-items';

/** Player slots only. Companion skins/equipment never pass this boundary.
 * Keep persisted names and default values compatible with all standalone trainers.
 */
export const PLAYER_COSMETIC_SLOTS=['avatar','title','theme','banner','atm','fx','frame','font'] as const;
export type PlayerCosmeticSlot=typeof PLAYER_COSMETIC_SLOTS[number];
export function isPlayerCosmeticSlot(group:string):group is PlayerCosmeticSlot{
 return PLAYER_COSMETIC_SLOTS.some(slot=>slot===group);
}
export function defaultPlayerEquipment():Record<PlayerCosmeticSlot,string>{
 return {theme:'base',atm:'none',frame:'none',avatar:'🧪',font:'standard',banner:'default',title:'',fx:'none'};
}
export function ownedPlayerCosmetics(catalog:readonly ShopItem[],owns:(item:ShopItem)=>boolean):ShopItem[]{
 const seen=new Set<string>();
 return catalog.filter(item=>{
  if(!isPlayerCosmeticSlot(item.group)||seen.has(item.id)||!owns(item))return false;
  seen.add(item.id);return true;
 });
}
/** Pure equip command; only the selected player slot changes. Never mutates wallet, ownership or companion state. */
export function planCosmeticEquip(item:ShopItem,owns:(item:ShopItem)=>boolean,active:(item:ShopItem)=>boolean,equipValue:(item:ShopItem)=>string):{slot:PlayerCosmeticSlot;value:string}|null{
 if(!isPlayerCosmeticSlot(item.group)||!owns(item))return null;
 return {slot:item.group,value:active(item)?defaultPlayerEquipment()[item.group]:equipValue(item)};
}
