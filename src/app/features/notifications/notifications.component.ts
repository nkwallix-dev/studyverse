import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CosmeticArtComponent } from '../../cosmetic-art.component';
import { ShopItem } from '../../shop-items';
import { notices, NoticeEvent } from '../../notifications';
@Component({selector:'app-notifications',standalone:true,imports:[CommonModule,CosmeticArtComponent],templateUrl:'./notifications.component.html'})
export class NotificationsComponent implements OnChanges {
 @Input() events:NoticeEvent[]=[];
 @Input() catalog:readonly ShopItem[]=[];
 @Input() celebration=false;
 @Input() error='';
 @Input() loading=false;
 @Output() closeRequested=new EventEmitter<void>();
 @Output() markRequested=new EventEmitter<string|null>();
 @Output() navigateRequested=new EventEmitter<NoticeEvent>();
 limit=20;
 date(event:NoticeEvent){return notices.formatDate?.(event)||'';}
 detail(event:NoticeEvent){return notices.detail?.(event)||event.detail;}
 ngOnChanges(){if(this.celebration)this.limit=250;}
 get unread(){return this.events.filter(e=>!e.read).length;}
 get heading(){return this.celebration?(this.events.find(e=>e.importance==='special')?.title||'Belohnungen'):'Benachrichtigungen';}
 item(id:string){return this.catalog.find(i=>i.id===id);}
 track(_i:number,e:NoticeEvent){return e.id;}
}
