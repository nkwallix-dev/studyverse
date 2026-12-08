import type { ShopItem } from '../../shop-items';

// Presentation only: item IDs, base names and stored equipment are unchanged.
const GROUP_LABELS:Readonly<Record<string,string>>={theme:'Themes',atm:'Hintergründe',avatar:'Avatare',frame:'Rahmen',font:'Schriften',banner:'Banner',title:'Titel',fx:'Effekte',dinoSkin:'Dino-Skins'};
const TYPE_LABELS:Readonly<Record<string,string>>={theme:'Theme',atm:'Hintergrund',avatar:'Avatar',frame:'Rahmen',font:'Schriftart',banner:'Banner',title:'Titel',fx:'Effekt',dinoSkin:'Skin'};
export function cosmeticGroupLabel(group:string):string{return GROUP_LABELS[group]||group;}
export function cosmeticNameSuffix(item:Pick<ShopItem,'id'|'name'|'group'>):string{
 if(item.id==='kenny_avatar'||item.id.startsWith('kenny_avatar_')||item.id.startsWith('kenny_skin_'))return '';
 const type=TYPE_LABELS[item.group]||'Cosmetic';
 const endings=item.group==='font'?['schrift','schriftart']:[type.toLocaleLowerCase('de')];
 const name=item.name.trim().toLocaleLowerCase('de');
 return endings.some(suffix=>name===suffix||name.endsWith(' '+suffix)||name.endsWith('-'+suffix))?'':type;
}
export function cosmeticDisplayName(item:Pick<ShopItem,'id'|'name'|'group'>):string{
 const suffix=cosmeticNameSuffix(item);return suffix?item.name+' '+suffix:item.name;
}
