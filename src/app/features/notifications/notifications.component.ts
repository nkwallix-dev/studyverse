import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CosmeticArtComponent } from '../../cosmetic-art.component';
import { ShopItem } from '../../shop-items';
import { notices, NoticeEvent } from '../../notifications';
import type { PatchNote } from '../dashboard/dashboard-news';
@Component({selector:'app-notifications',standalone:true,imports:[CommonModule,CosmeticArtComponent],templateUrl:'./notifications.component.html'})
export class NotificationsComponent implements OnChanges {
 @Input() events:NoticeEvent[]=[];
 @Input() catalog:readonly ShopItem[]=[];
 @Input() celebration=false;
 @Input() error='';
 @Input() loading=false;
 @Input() patches:readonly PatchNote[]=[];
 @Input() tab:'events'|'patches'='events';
 @Input() selectedPatch='';
 @Output() tabRequested=new EventEmitter<'events'|'patches'>();
 @Output() closeRequested=new EventEmitter<void>();
 @Output() markRequested=new EventEmitter<string|null>();
 @Output() retryRequested=new EventEmitter<void>();
 @Output() navigateRequested=new EventEmitter<NoticeEvent>();
 @Output() patchNavigateRequested=new EventEmitter<PatchNote>();
 limit=20;
 date(event:NoticeEvent){return notices.formatDate?.(event)||'';}
 detail(event:NoticeEvent){return notices.detail?.(event)||event.detail;}
 ngOnChanges(){if(this.celebration)this.limit=250;}
 get ordinaryEvents(){return this.events.filter(e=>!e.id.startsWith('patch:'));}
 get unread(){return this.events.filter(e=>!e.read).length;}
 get unreadPatches(){return this.events.filter(e=>e.id.startsWith('patch:')&&!e.read).length;}
 patchUnread(id:string){return this.events.some(e=>e.id==='patch:'+id&&!e.read);}
 trackPatch(_i:number,p:PatchNote){return p.id;}
 get orderedPatches(){return this.selectedPatch?[...this.patches].sort((a,b)=>Number(b.id===this.selectedPatch)-Number(a.id===this.selectedPatch)):this.patches;}
 get heading(){return this.celebration?(this.events.find(e=>e.importance==='special')?.title||'Belohnungen'):'Benachrichtigungen';}
 item(id:string){return this.catalog.find(i=>i.id===id);}
 track(_i:number,e:NoticeEvent){return e.id;}
}
