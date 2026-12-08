import { CommonModule } from '@angular/common';
import { Component,Input,Output,EventEmitter } from '@angular/core';
import { CompanionCard, CompanionSection, selectedCompanion } from './companion-registry';
import type { SeasonDefinition } from '../seasons/season-registry';
@Component({selector:'app-companion-hub',standalone:true,imports:[CommonModule],templateUrl:'./companion-hub.component.html',styles:[':host{display:contents}']})
export class CompanionHubComponent{
 @Input() cards:readonly CompanionCard[]=[];
 @Input() selectedId:string|null=null;
 @Input() season:SeasonDefinition|null=null;
 @Input() play=false;
 @Output() readonly selectRequested=new EventEmitter<string>();
 @Output() readonly backRequested=new EventEmitter<void>();
 @Output() readonly sectionRequested=new EventEmitter<{id:string;section:CompanionSection}>();
 @Output() readonly playRequested=new EventEmitter<string>();
 @Output() readonly expeditionRequested=new EventEmitter<string>();
 @Output() readonly seasonRequested=new EventEmitter<void>();
 get selected(){return selectedCompanion(this.cards,this.selectedId);}
 open(id:string,section:CompanionSection){this.sectionRequested.emit({id,section});}
}
