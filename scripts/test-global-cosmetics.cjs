'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const shop=read('src/app/shop-items.ts'),css=read('public/shared/verse-cosmetics.css');
const home=read('src/app/app.scss')+'\n'+read('src/styles.scss');
const html=read('src/app/app.html'),app=read('src/app/app.ts');
const catalog={theme:new Set(),frame:new Set()};
for(const line of shop.split('\n')){
 const g=line.match(/group:'(theme|frame)'/);if(!g)continue;
 const id=line.match(/\bid:'([^']+)'/),equip=line.match(/equip:'([^']+)'/);
 assert(id,'Missing cosmetic ID');catalog[g[1]].add(equip?equip[1]:id[1]);
}
for(const [group,values] of Object.entries(catalog))for(const value of values){
 assert(css.includes('data-'+group+'="'+value+'"'),'Missing standalone '+group+': '+value);
 assert(home.includes('data-'+group+'="'+value+'"'),'Missing homepage '+group+': '+value);
}
for(const theme of ['gold','ocean','chem_reactor'])assert(css.includes('data-theme="'+theme+'"'));
for(const frame of ['glass','kenny_fossil'])assert(css.includes('data-frame="'+frame+'"'));
for(const path of ['nawi/test-01','dsai/test-01','pos/pa-01','maths/sa-01']){
 const index=read('public/'+path+'/index.html');
 assert(index.includes('../../shared/verse-cosmetics.css'),path+' missing shared CSS');
 assert(index.includes('../../shared/verse-cosmetics.js'),path+' missing shared JS');
}
assert(!html.includes('sidebar-live-course'),'LIVE shortcut remains');
assert(read('src/app/features/learning/learning-worlds.component.html').includes('(click)="choose(s.id)" [style.--tilecolor]="s.color"'),'Learning-world shortcut missing');
assert(read('src/app/features/learning/learning-world-detail.component.html').includes('(click)="trainerRequested.emit(card.trainer.id)">Spielen')&&html.includes('(trainerRequested)="openTrainer($event)"'),'Subject Play button missing');
assert(app.includes('EQUIP_PENDING')&&app.includes('confirmEquipmentSave')&&app.includes('rememberEquipment(command.slot)'),'Unsaved equipment protection missing');
console.log('PASS '+catalog.theme.size+' themes, '+catalog.frame.size+' frames, four worlds, Cloud and navigation');

assert(shop.includes("if(item.drop==='christmas-2026')return 0"));
assert(app.includes("'christmas_candy','christmas_snowflakes','christmas_icicles','christmas_fireplace','christmas_gluhwein_title'"));
assert(app.includes("Date.parse('2027-02-01T00:00:00+01:00')"));

// Exercise the actual grant method without Angular or a live Firebase account.
const grantBody=app.match(/private grantChristmasGifts\(\)\{([\s\S]*?)\n \}/)[1];
const grant=new Function('Date',grantBody);
const giftIds=['christmas_candy','christmas_snowflakes','christmas_icicles','christmas_fireplace','christmas_gluhwein_title'];
for(const [session,at,expected] of [[null,'2026-12-01T00:00:00+01:00',false],[{},'2026-11-23T23:59:59+01:00',false],[{},'2026-11-24T00:00:00+01:00',true],[{},'2027-01-31T23:59:59+01:00',true],[{},'2027-02-01T00:00:00+01:00',false]]){
 const host={cloud:{session},profile:{inventory:['existing'],tokens:123}};
 const clock={now:()=>Date.parse(at),parse:Date.parse};
 grant.call(host,clock);grant.call(host,clock);
 assert.deepEqual(host.profile.inventory,expected?['existing',...giftIds]:['existing']);
 assert.equal(host.profile.tokens,123);
 assert.equal(host.profile.christmas2026Granted,expected?true:undefined);
 assert.equal(host.profile.christmas2026PopupSeen,undefined);
}

assert(html.includes('*ngIf="showChristmasGift"')&&html.includes('acknowledgeChristmasGift()'));
assert(app.includes('this.profile.christmas2026PopupSeen=true'));
assert(app.includes("if(this.cloud.session&&this.cloudMaySave&&this.cloudStatus==='✓ Online gespeichert'){\n       this.queueCloudSave();"));

assert(shop.includes("id:'snow'")&&shop.includes("name:'Chemie-Schnee'"));
assert(home.includes('data-atm="christmas_snowflakes"')&&css.includes('data-atm="christmas_snowflakes"'));
assert(fs.existsSync('public/cosmetics/atmospheres/christmas_snowflakes.svg'));
const old={cloud:{session:{}},profile:{inventory:['snow','christmas_candy','christmas_fireplace','christmas_icicles'],christmasGiftAcknowledged2026:true,tokens:777}};
grant.call(old,{now:()=>Date.parse('2026-12-01T00:00:00+01:00'),parse:Date.parse});
assert(old.profile.inventory.includes('snow')&&giftIds.every(id=>old.profile.inventory.includes(id)));
assert.equal(old.profile.christmas2026PopupSeen,undefined);
assert(app.includes('this.profile.christmas2026Granted===true&&!this.profile.christmas2026PopupSeen'));
assert(/\{id:'christmas_gluhwein_title',kind:'title',[^\n]*name:'Glühwein Enjoyer'/.test(shop),'Central catalog retains Christmas title and saved ID');
