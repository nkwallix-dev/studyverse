'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
const mod={exports:{}};
new Function('module','exports',ts.transpileModule(fs.readFileSync('src/app/features/inventory/cosmetic-equip.service.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod,mod.exports);
const {PLAYER_COSMETIC_SLOTS,isPlayerCosmeticSlot,defaultPlayerEquipment,ownedPlayerCosmetics,planCosmeticEquip}=mod.exports;
const profile={xp:123,tokens:777,inventory:[],equipped:{...defaultPlayerEquipment(),dinoSkin:'pink'},dinoSeasons:{'kenny-2026':{feeds:25,skin:'pink'}},companions:{version:1,equippedSlots:{offense:'triceratops-horns',defense:null},pickups:{}}};
const items=PLAYER_COSMETIC_SLOTS.map(group=>({id:'player_'+group,group,name:'Kenny test cosmetic',equip:'test_'+group,icon:'✦'}));
const skins=[{id:'kenny_skin_pink',group:'dinoSkin'},{id:'weapon',group:'offense'},{id:'shield',group:'defense'},{id:'future',group:'unknown'}];
const avatar={id:'kenny_avatar_pink',group:'avatar',name:'Kenny Pink'};
const banner={id:'kenny_volcano_banner',group:'banner',name:'Kennys Urzeit',equip:'kenny_volcano'};
const unowned={id:'unowned',group:'avatar'};
profile.inventory=[...items,...skins,avatar,banner].map(i=>i.id);
const owns=i=>profile.inventory.includes(i.id);
const before=JSON.parse(JSON.stringify(profile));
assert.deepEqual(ownedPlayerCosmetics([...items,...skins,avatar,banner,avatar,unowned],owns).map(i=>i.id),[...items,avatar,banner].map(i=>i.id));
for(const item of items){
 const value=i=>i.equip||i.id,active=i=>profile.equipped[i.group]===value(i);
 const plan=planCosmeticEquip(item,owns,active,value);assert.equal(plan.slot,item.group);assert.equal(plan.value,item.equip);
 profile.equipped[plan.slot]=plan.value;
 const off=planCosmeticEquip(item,owns,active,value);assert.equal(off.value,defaultPlayerEquipment()[item.group]);profile.equipped[off.slot]=off.value;
}
for(const item of [...skins,unowned])assert.equal(planCosmeticEquip(item,owns,()=>false,i=>i.id),null);
assert.deepEqual(profile,before,'All eight slots round-trip without changing legacy companion fields, wallet or inventory');
const html=fs.readFileSync('src/app/features/inventory/inventory.component.html','utf8'),component=fs.readFileSync('src/app/features/inventory/inventory.component.ts','utf8'),app=fs.readFileSync('src/app/app.ts','utf8');
assert(!/Begleiter-Loadout|locker-companions|chooseCompanion|companionSlots|companionRequested|designerRequested/.test(html+component));
assert(!app.includes('buyOrEquip('),'Do not couple purchase and equip');
assert(app.includes('this.profile.equipped[command.slot]=command.value')&&app.includes('this.rememberEquipment(command.slot)'));
console.log('PASS: player-only ownership, all eight equip/default commands, legacy skin/gear preserved and purchase isolated.');
