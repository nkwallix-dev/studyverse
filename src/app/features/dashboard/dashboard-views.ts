import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import type { DashboardEvent, DashboardMission, DashboardNews, ResumeEntry } from './dashboard.model';

@Component({selector:'app-dashboard-hero',standalone:true,imports:[CommonModule],templateUrl:'./dashboard-hero.component.html',styles:[':host{display:contents}']})
export class DashboardHeroComponent{
 @Input() nickname=''; @Input() hasResume=false;
 @Output() readonly resumeRequested=new EventEmitter<void>();
 @Output() readonly learningRequested=new EventEmitter<void>();
}
@Component({selector:'app-dashboard-resume',standalone:true,imports:[CommonModule],styles:[':host{display:contents}'],template:`
<section class="activity-card dashboard-resume" data-sv-role="card">
 <h2>{{entries.length?'Weiterlernen':'Dein Lernstart'}}</h2>
 <ng-container *ngIf="entries.length;else empty">
 <button type="button" class="dashboard-resume-row" *ngFor="let entry of entries;trackBy:track" (click)="trainerRequested.emit(entry.trainer.id)"><span><strong>{{entry.trainer.title}}</strong><small>{{entry.summary}}</small></span><span aria-hidden="true">↗</span></button>
 </ng-container>
 <ng-template #empty><p>Entdecke deine Lernwelten und starte mit einer Lernrunde.</p><button class="btn secondary" (click)="learningRequested.emit()">Zu den Lernwelten ↗</button></ng-template>
</section>`})
export class DashboardResumeComponent{
 @Input() entries:readonly ResumeEntry[]=[];
 @Output() readonly trainerRequested=new EventEmitter<string>();
 @Output() readonly learningRequested=new EventEmitter<void>();
 track(_index:number,entry:ResumeEntry){return entry.trainer.id;}
}
@Component({selector:'app-dashboard-daily',standalone:true,imports:[CommonModule],styles:[':host{display:contents}'],template:`
<section class="activity-card dashboard-daily" data-sv-role="card" [attr.data-companion]="mission.id">
 <h2>{{mission.title}}</h2>
 <div class="dashboard-daily-summary"><strong>{{mission.remaining}} TT</strong><small>{{mission.remaining?'heute noch möglich':'Tageslimit erreicht'}}</small></div>
 <div class="dashboard-daily-progress"><span>{{mission.questions}} / 20 vergütete Fragen</span><progress [value]="mission.questions" max="20" aria-label="Vergütete Tagesfragen"></progress></div>
 <p>{{mission.boss?'✓ Boss erledigt':'Bossbonus offen · 100 TT'}}</p>
 <div class="dashboard-card-actions" *ngIf="mission.remaining;else completed">
 <button *ngIf="mission.quizRemaining" class="btn secondary" (click)="open('quiz')">Quiz ↗</button>
 <button *ngIf="mission.bossRemaining" class="btn secondary" (click)="open('boss')">Boss ↗</button>
 <button class="btn plain" (click)="open('missions')">Missionen</button></div>
 <ng-template #completed><small class="dashboard-done">✓ Für heute erledigt</small></ng-template>
</section>`})
export class DashboardDailyComponent{
 @Input({required:true}) mission!:DashboardMission;
 @Output() readonly missionRequested=new EventEmitter<{id:string;mode:'quiz'|'boss'|'missions'}>();
 open(mode:'quiz'|'boss'|'missions'){this.missionRequested.emit({id:this.mission.id,mode});}
}
@Component({selector:'app-dashboard-event',standalone:true,imports:[CommonModule],styles:[':host{display:contents}'],template:`
<section class="activity-card dashboard-season" data-sv-role="card" [attr.data-season]="event.id">
 <div class="dashboard-season-top"><img [src]="event.artwork" alt=""><div><small>AKTUELLE SEASON {{event.number}}</small><h2>{{event.title}}</h2></div></div>
 <p>{{event.countdown}} verbleibend</p><p *ngIf="event.progress">{{event.progress}}</p>
 <button class="btn secondary" (click)="seasonRequested.emit(event.id)">Zur aktuellen Season ↗</button>
</section>`})
export class DashboardEventComponent{
 @Input({required:true}) event!:DashboardEvent;
 @Output() readonly seasonRequested=new EventEmitter<string>();
}
@Component({selector:'app-dashboard-news',standalone:true,imports:[CommonModule],styles:[':host{display:contents}'],template:`
<section class="activity-card dashboard-news" data-sv-role="card" *ngIf="entries.length">
 <h2>Neuigkeiten</h2><article *ngFor="let item of entries" [attr.data-news]="item.id">
 <time [attr.datetime]="item.published">{{item.published | date:'dd.MM.yyyy':'UTC'}}</time><h3>{{item.title}}</h3><p>{{item.body}}</p>
 <button class="btn plain" (click)="newsRequested.emit(item.id)">Details ansehen ↗</button></article>
</section>`})
export class DashboardNewsComponent{
 @Input() entries:readonly DashboardNews[]=[];
 @Output() readonly newsRequested=new EventEmitter<string>();
}
