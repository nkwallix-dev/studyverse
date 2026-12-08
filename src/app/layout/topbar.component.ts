import { SeasonDefinition, seasonNumber } from '../features/seasons/season-registry';
import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CosmeticIconComponent } from '../cosmetic-icon.component';
@Component({selector:'header[studyverseTopbar]',standalone:true,imports:[CommonModule,RouterLink,RouterLinkActive,CosmeticIconComponent],templateUrl:'./topbar.component.html'})
export class TopbarComponent{
 @Input() routeTitle='Dashboard';
 @Input() season:SeasonDefinition|null=null;
 readonly seasonNumber=seasonNumber;
 @Input() level=1;
 @Input() levelProgress=0;
 @Input() tokens=0;
 @Input() currentAvatar='🧪';
 @Input() notificationsOpen=false;
 @Input() unreadNotifications=0;
 @Output() readonly toggleNotifications=new EventEmitter<void>();
}
