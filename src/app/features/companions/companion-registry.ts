// Static character identity and capabilities; no ownership, progress or run state here.
export type CompanionSection='skins'|'equipment'|'skills'|'achievements';
export interface CompanionCapabilities {
 readonly skins:boolean; readonly equipment:boolean; readonly skills:boolean;
 readonly achievements:boolean; readonly expeditions:boolean;
}
export interface CompanionSkin {readonly id:string;readonly name:string;readonly icon:string;readonly itemId?:string;}
export interface CompanionDefinition {
 readonly id:string;readonly name:string;readonly species:string;readonly seasonIds:readonly string[];
 readonly portrait:string;readonly stage:'kenny'|'portrait';readonly skins:readonly CompanionSkin[];
 readonly capabilities:CompanionCapabilities;
 readonly dailyMissions?:{readonly title:string};readonly world:{readonly path:string;readonly label:string};
}
export const COMPANIONS:readonly CompanionDefinition[]=[{
 id:'kenny',name:'Kenny',species:'Raptor',seasonIds:['kenny-2026'],portrait:'kenny/skins/kenny-blue-portrait.png',stage:'kenny',
 skins:[{id:'blue',name:'Kenny Blau',icon:'💙'},...[
 ['pink','Pink','🩷'],['green','Grün','💚'],['red','Rot','❤️'],['zebra','Weiß','🤍'],['reindeer','Rentier','🦌']
 ].map(([id,name,icon])=>({id,name:'Kenny '+name,icon,itemId:'kenny_skin_'+id}))],
 capabilities:{skins:true,equipment:true,skills:true,achievements:true,expeditions:true},
 dailyMissions:{title:'Tagesmissionen'},world:{path:'kennyverse/index.html',label:'Kennyverse betreten'}
}];
export function companionById(id:string|null,definitions:readonly CompanionDefinition[]=COMPANIONS){
 return definitions.find(d=>d.id===id)??null;
}
export function ownedSkinChoices(definition:CompanionDefinition,inventory:readonly string[]){
 return definition.skins.map(s=>({...s,owned:!s.itemId||inventory.includes(s.itemId)}));
}
export interface CompanionAccess {level:number;maxLevel:number;available:boolean;permanent:boolean;seasonActive:boolean;skin:string;portrait:string;}
export interface CompanionCard extends CompanionAccess {definition:CompanionDefinition;}
/** Resolve each registered character independently. Unknown ownership fails closed. */
export function availableCompanions(definitions:readonly CompanionDefinition[],read:(id:string)=>CompanionAccess|null):CompanionCard[]{
 return definitions.flatMap(definition=>{const state=read(definition.id);return state?.available?[{definition,...state}]:[];});
}
export function selectedCompanion(cards:readonly CompanionCard[],id:string|null):CompanionCard|null{
 return id?cards.find(c=>c.definition.id===id)??null:cards.length===1?cards[0]:null;
}
