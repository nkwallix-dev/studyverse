import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import type { ItemId } from './companion-equipment.model';
import { fusionRow } from '../platformer/kenny-platformer.fusion';
import {
  drawKennyFusionCell,
  loadKennyFusionAtlas,
  normalizedKennySkin,
} from '../platformer/kenny-fusion-frame';

/** True Kenny+gear illustrations directly from the already shipped full-fusion atlases. */
@Component({
  selector: 'app-kenny-fusion-preview',
  standalone: true,
  template: `
    <canvas #portrait [style.display]="hasFusion ? 'block' : 'none'" aria-hidden="true"></canvas>
    @if (skin === 'reindeer') {
      <div class="reindeer-preview" aria-hidden="true">
        <div class="kenny-mini-sprite" data-skin="reindeer"></div>
        @if (offense) {
          <img class="gear" [class]="offense" [src]="gearArt(offense)" alt="" />
        }
        @if (defense) {
          <img class="gear" [class]="defense" [src]="gearArt(defense)" alt="" />
        }
      </div>
    } @else {
      <img
        [style.display]="hasFusion ? 'none' : 'block'"
        [src]="basePortrait"
        alt=""
        aria-hidden="true"
      />
    }
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
        min-width: 0;
      }
      canvas,
      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
      .reindeer-preview {
        position: relative;
        height: 100%;
        aspect-ratio: 541 / 727;
        max-width: 100%;
        margin: auto;
      }
      .gear {
        position: absolute;
        object-fit: contain;
        pointer-events: none;
      }
      .gear.triceratops-horns {
        width: 42%;
        height: 30%;
        top: 5%;
        left: 58%;
      }
      .gear.triceratops-frill {
        width: 51%;
        height: 42%;
        top: 19%;
        left: 35%;
      }
      .gear.stegosaurus-plates {
        width: 54%;
        height: 34%;
        top: 31%;
        left: 12%;
      }
      .gear.stegosaurus-spikes {
        width: 41%;
        height: 38%;
        top: 40%;
        left: -9%;
      }
    `,
  ],
})
export class KennyFusionPreviewComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() skin = 'blue';
  @Input() offense: ItemId | null = null;
  @Input() defense: ItemId | null = null;
  @ViewChild('portrait') portrait!: ElementRef<HTMLCanvasElement>;
  private viewReady = false;
  private renderSerial = 0;

  get hasFusion(): boolean {
    return this.skin !== 'reindeer' && fusionRow(this.offense, this.defense) !== null;
  }
  get basePortrait(): string {
    return `kenny/skins/kenny-${normalizedKennySkin(this.skin)}-portrait.png`;
  }
  gearArt(item: ItemId): string {
    return `kenny/hornweide/drops/${item === 'stegosaurus-spikes' ? 'stegosaurus-spikes-lowres' : item}.png`;
  }
  ngAfterViewInit(): void {
    this.viewReady = true;
    void this.render();
  }
  ngOnChanges(): void {
    void this.render();
  }
  ngOnDestroy(): void {
    this.renderSerial++;
  }

  private async render(): Promise<void> {
    const serial = ++this.renderSerial;
    if (!this.viewReady || !this.hasFusion) return;
    const row = fusionRow(this.offense, this.defense);
    if (row === null) return;
    try {
      const atlas = await loadKennyFusionAtlas(this.skin);
      if (this.renderSerial !== serial) return;
      drawKennyFusionCell(this.portrait.nativeElement, atlas, row, 0);
    } catch {
      // The rest of the UI remains usable even if an atlas failed to download.
      if (this.renderSerial === serial) {
        const ctx = this.portrait.nativeElement.getContext('2d');
        ctx?.clearRect(0, 0, this.portrait.nativeElement.width, this.portrait.nativeElement.height);
      }
    }
  }
}
