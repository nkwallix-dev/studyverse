import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import type { DashboardViewModel } from './dashboard.model';
import { DashboardHeroComponent,DashboardResumeComponent,DashboardDailyComponent,DashboardEventComponent,DashboardNewsComponent } from './dashboard-views';
@Component({selector:'app-dashboard-page',standalone:true,imports:[CommonModule,DashboardHeroComponent,DashboardResumeComponent,DashboardDailyComponent,DashboardEventComponent,DashboardNewsComponent],templateUrl:'./dashboard-page.component.html',styles:[':host{display:contents}']})
export class DashboardPageComponent{
 @Input({required:true}) model!:DashboardViewModel;
 @Output() readonly learningRequested=new EventEmitter<void>();
 @Output() readonly trainerRequested=new EventEmitter<string>();
 @Output() readonly missionRequested=new EventEmitter<{id:string;mode:'quiz'|'boss'|'missions'}>();
 @Output() readonly seasonRequested=new EventEmitter<string>();
 @Output() readonly newsRequested=new EventEmitter<string>();
 resume(){const entry=this.model.resume[0];if(entry)this.trainerRequested.emit(entry.trainer.id);}
}
