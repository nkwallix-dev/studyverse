import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CosmeticIconComponent } from '../../cosmetic-icon.component';
import { ContextHelpComponent } from '../shared/context-help.component';
import { DinoSeasonState, freshDinoState } from '../../dino-season';
import { SeasonDefinition, SeasonStatus, seasonNumber } from './season-registry';
@Component({selector:'app-season-page',standalone:true,imports:[CommonModule,CosmeticIconComponent,ContextHelpComponent],templateUrl:'./season-page.component.html',styles:[':host{display:contents}']})
export class SeasonPageComponent {
 @Input() definition:SeasonDefinition|null=null;
 @Input() status:SeasonStatus|null=null;
 @Input() kennyState:DinoSeasonState=freshDinoState();
 @Input() kennyLevel=1; @Input() kennyVisualLevel=1; @Input() kennyActive=false; @Input() kennyPresent=false;
 @Input() kennyPermanent=false; @Input() kennyCountdown=''; @Input() kennyRemainingFeeds=0; @Input() kennyProgress=0;
 @Input() kennySkin='blue'; @Input() kennyCanFeed=false; @Input() kennyBusy=false; @Input() kennyFeeding=false;
 @Input() kennyCashback=0; @Input() kennyPoolEmpty=false; @Input() kennyError=''; @Input() tokens=0;
 get seasonNumber(){return this.definition?seasonNumber(this.definition):'';}
 @Output() readonly companionRequested=new EventEmitter<void>();
 @Output() readonly playRequested=new EventEmitter<void>();
 @Output() readonly feedRequested=new EventEmitter<void>();
 @Output() readonly designerRequested=new EventEmitter<void>();
 @Output() readonly prizesRequested=new EventEmitter<void>();
}
