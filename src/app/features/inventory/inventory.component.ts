import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CosmeticArtComponent } from '../../cosmetic-art.component';
import { CosmeticIconComponent } from '../../cosmetic-icon.component';
import { CosmeticBannerComponent } from '../../cosmetic-banner.component';
import type { ShopItem } from '../../shop-items';
import { isPlayerCosmeticSlot } from './cosmetic-equip.service';

export interface InventoryCard {
  item: ShopItem;
  equipped: boolean;
  collection: string;
  category: string;
  nameSuffix: string;
  sourceLabel?: string;
}

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, CosmeticArtComponent, CosmeticIconComponent, CosmeticBannerComponent],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss',
})
export class InventoryComponent implements OnChanges {
  @Input({ required: true }) cards: ReadonlyArray<InventoryCard> = [];
  @Input() initialCategory = 'Alle';
  @Input() initialItem = '';
  @Input() equipment: Record<string, string> = {};
  @Input() defaults: Record<string, string> = {};
  @Input() equippedTitle = 'Weltenentdecker';
  @Input() nickname = '';
  @Input() level = 1;
  @Output() readonly equipmentRequested = new EventEmitter<ShopItem>();
  @Output() readonly shopRequested = new EventEmitter<void>();
  @Output() readonly categoryRequested = new EventEmitter<string>();

  readonly slots = [
    { id: 'avatar', label: 'Avatar', icon: '♙', empty: 'Standardavatar' },
    { id: 'title', label: 'Titel', icon: 'Aa', empty: 'Kein Titel' },
    { id: 'theme', label: 'Theme', icon: '◈', empty: 'Standardtheme' },
    { id: 'banner', label: 'Banner', icon: '▰', empty: 'Standardbanner' },
    { id: 'atm', label: 'Hintergrund', icon: '✧', empty: 'Standardhintergrund' },
    { id: 'fx', label: 'Effekte', icon: '✦', empty: 'Kein Effekt' },
    { id: 'frame', label: 'Rahmen', icon: '▣', empty: 'Standardrahmen' },
    { id: 'font', label: 'Schriften', icon: 'Aa', empty: 'Standardschrift' },
  ];
  category = '';
  selectedId = '';
  private choiceOrder: string[] = [];
  private pendingInitialItem = '';
  collectionFilter: 'learning' | 'exclusive' = 'learning';

  isExclusive(card: InventoryCard): boolean {
    return card.item.drop === 'kenny-2026' || card.item.drop === 'exclusive' || card.item.drop.startsWith('christmas-');
  }

  setCollectionFilter(filter: 'learning' | 'exclusive'): void {
    this.pendingInitialItem='';this.collectionFilter = filter;
  }

  get visibleCards() {
    return this.categoryCards.filter(card => this.isExclusive(card) === (this.collectionFilter === 'exclusive'));
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialCategory'] || changes['initialItem']) {
      const group = this.initialCategory;
      if (isPlayerCosmeticSlot(group)) {
        this.open(group, false);
        this.pendingInitialItem=this.initialItem;
        this.applyInitialItem();
      } else {
        this.back(false);
      }
    }
    if (this.category && changes['cards']) {
      this.refreshChoiceOrder();
      this.applyInitialItem();
    }
  }

  private applyInitialItem():void{
    if(!this.pendingInitialItem)return;
    const card=this.categoryCards.find(c=>c.item.id===this.pendingInitialItem);
    if(!card)return;
    this.pendingInitialItem='';
    this.selectedId=card.item.id;
    this.collectionFilter=this.isExclusive(card)?'exclusive':'learning';
  }

  private refreshChoiceOrder(): void {
    const choices = this.cards.filter(card => card.item.group === this.category)
      .map(card => ({ id: card.item.id, equipped: card.equipped }));
    // Snapshot the equipped-first order on entry, not on subsequent equip clicks.
    if (!this.choiceOrder.length) {
      this.choiceOrder = choices.sort((a, b) => Number(b.equipped) - Number(a.equipped)).map(choice => choice.id);
    } else {
      this.choiceOrder.push(...choices.filter(choice => !this.choiceOrder.includes(choice.id)).map(choice => choice.id));
    }
  }

  private orderedChoices<T>(choices: T[], id: (choice: T) => string): T[] {
    const ranks = new Map(this.choiceOrder.map((key, index) => [key, index]));
    return choices.sort((a, b) => (ranks.get(id(a)) ?? Infinity) - (ranks.get(id(b)) ?? Infinity));
  }

  get selectedSlot() { return this.slots.find(slot => slot.id === this.category); }
  get categoryCards() { return this.orderedChoices(this.cards.filter(card => card.item.group === this.category), card => card.item.id); }
  get candidate() { return this.categoryCards.find(card => card.item.id === this.selectedId); }
  equipped(group: string) { return this.cards.find(card => card.item.group === group && card.equipped); }
  open(group: string, notify = true): void {
    if(!isPlayerCosmeticSlot(group))return;
    this.pendingInitialItem='';this.category = group;
    this.collectionFilter = 'learning';
    this.choiceOrder = [];
    this.refreshChoiceOrder();
    this.selectedId = this.equipped(group)?.item.id || '';

    if(notify)this.categoryRequested.emit(group);
  }
  choose(card: InventoryCard): void {
    if(!isPlayerCosmeticSlot(card.item.group)||card.item.group!==this.category||!this.categoryCards.some(c=>c.item.id===card.item.id))return;
    this.pendingInitialItem='';this.selectedId = card.equipped ? '' : card.item.id;
    this.equipmentRequested.emit(card.item);
  }
  back(notify = true): void { this.pendingInitialItem=''; this.category = ''; this.selectedId = ''; this.choiceOrder = []; this.collectionFilter = 'learning'; if(notify)this.categoryRequested.emit(''); }
  value(group: string): string {
    const item = this.candidate?.item;
    return item?.group === group && group !== 'avatar' ? item.equip || item.id : this.equipment[group] || this.defaults[group] || 'none';
  }
  get previewTitle() { return this.candidate?.item.group === 'title' ? this.candidate.item.name : this.equippedTitle; }
  get previewAvatar() { return this.candidate?.item.group === 'avatar' ? this.candidate.item.id : this.value('avatar'); }
  get avatarFallback() { return this.candidate?.item.group === 'avatar' ? this.candidate.item.icon : this.value('avatar'); }
  get previewEffect() { return this.candidate?.item.group === 'fx' ? this.candidate : this.equipped('fx'); }
}
