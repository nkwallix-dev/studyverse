import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { TrainerDef } from '../../trainer-registry';
import { LearningWorld, worldName } from './learning-registry';
import type { AssessmentCourse } from './assessment-progress.mjs';
export interface LearningDetailCard {trainer:TrainerDef;topic:string;course:AssessmentCourse|null;}
@Component({selector:'app-learning-worlds',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./learning-worlds.component.html',styleUrl:'./learning-page.scss',encapsulation:ViewEncapsulation.None,host:{class:'learning-page learning-directory'}})
export class LearningWorldsPage{
 @Input() filteredSubjects:readonly LearningWorld[]=[];
 @Input() counts:Readonly<Record<string,number>>={};
 @Input() categories:readonly string[]=[];
 @Input() search=''; @Input() group='Alle';
 @Output() readonly searchChange=new EventEmitter<string>(); @Output() readonly groupChange=new EventEmitter<string>();
 @Output() readonly customRequested=new EventEmitter<void>(); @Output() readonly worldRequested=new EventEmitter<string>();
 readonly worldName=worldName;
 subjectHasTrainer(id:string){return (this.counts[id]||0)>0;}
 subjectCountLabel(id:string){const count=this.counts[id]||0;return count===1?'1 Lernangebot':count>1?count+' Lernangebote':'Noch nicht verfügbar';}
 choose(id:string){if(this.subjectHasTrainer(id))this.worldRequested.emit(id);}
}
@Component({selector:'app-learning-world-detail',standalone:true,imports:[CommonModule],templateUrl:'./learning-world-detail.component.html',styleUrl:'./learning-page.scss',encapsulation:ViewEncapsulation.None,host:{class:'learning-page learning-detail'}})
export class LearningWorldDetailPage{
 @Input({required:true}) world!:LearningWorld;
 @Input() cards:readonly LearningDetailCard[]=[];
 @Output() readonly worldsRequested=new EventEmitter<void>(); @Output() readonly trainerRequested=new EventEmitter<string>();
 readonly worldName=worldName;
 trackCard(_index:number,card:LearningDetailCard){return card.trainer.id;}
}
