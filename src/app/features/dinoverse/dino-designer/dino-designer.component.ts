import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { DinoSeasonState, kennyPortrait } from '../../../dino-season';
import { KennyRigPreviewComponent } from './kenny-rig-preview.component';

interface SkinChoice {
  id: string;
  name: string;
  icon: string;
  owned: boolean;
}

/** Pure presentation for the designer. The parent retains season and save logic. */
@Component({
  selector: 'app-dino-designer',
  standalone: true,
  imports: [CommonModule, KennyRigPreviewComponent],
  templateUrl: './dino-designer.component.html',
  styleUrl: './dino-designer.component.scss',
})
export class DinoDesignerComponent implements OnChanges {
  @Input({ required: true }) kennySkin!: DinoSeasonState['skin'];
  @Input({ required: true }) kennyLevel!: number;
  @Input() busy = false;
  @Input({ required: true }) kennySkins: ReadonlyArray<SkinChoice> = [];

  @Output() readonly closeRequested = new EventEmitter<void>();
  @Output() readonly skinSelected = new EventEmitter<string>();

  readonly kennyPortrait = kennyPortrait;
  view: 'designer' | 'test' = 'designer';
  selected = '';
  get ownedSkins() { return this.kennySkins.filter(skin => skin.owned); }
  get selectedSkin() { return this.ownedSkins.find(skin => skin.id === this.selected); }
  ngOnChanges(changes: SimpleChanges) { if(changes['kennySkin'] || !this.selected) this.selected=this.kennySkin; }
}
