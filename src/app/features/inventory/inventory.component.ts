import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CosmeticArtComponent } from '../../cosmetic-art.component';
import { CosmeticIconComponent } from '../../cosmetic-icon.component';
import { CosmeticBannerComponent } from '../../cosmetic-banner.component';
import type { ShopItem } from '../../shop-items';
import { COMPANION_ITEMS, CompanionItem, EquipmentSlots, ItemId, ItemSlot, itemSlot } from '../dinoverse/equipment/companion-equipment.model';

export interface InventoryCard {
  item: ShopItem;
  equipped: boolean;
  collection: string;
  category: string;
  nameSuffix: string;
  sourceLabel?: string;
}

export interface InventoryOption {
  value: string;
  label: string;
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
  @Input() kennyPresent = false;
  @Input() kennySkin = 'blue';

  @Input() companionItems: ReadonlyArray<CompanionItem> = [];
  @Input() companionSlots: EquipmentSlots = { offense: null, defense: null };
  @Output() readonly equipmentRequested = new EventEmitter<ShopItem>();

  @Output() readonly companionRequested = new EventEmitter<{ item: ItemId | null; slot: ItemSlot }>();
  @Output() readonly designerRequested = new EventEmitter<void>();
  @Output() readonly companionsRequested = new EventEmitter<void>();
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
  readonly companionCategories = [
    { id: 'defense' as const, label: 'Verteidigung' },
    { id: 'offense' as const, label: 'Angriff' },
  ];
  category = '';
  selectedId = '';
  private choiceOrder: string[] = [];
  collectionFilter: 'learning' | 'exclusive' = 'learning';

  isExclusive(card: InventoryCard): boolean {
    return card.item.drop === 'kenny-2026' || card.item.drop === 'exclusive' || card.item.drop.startsWith('christmas-');
  }

  setCollectionFilter(filter: 'learning' | 'exclusive'): void {
    this.collectionFilter = filter;
  }

  get visibleCards() {
    return this.categoryCards.filter(card => this.isExclusive(card) === (this.collectionFilter === 'exclusive'));
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialCategory'] || changes['initialItem']) {
      const group = this.initialCategory === 'dinoSkin' ? 'skin' : this.initialCategory;
      if (this.slots.some(slot => slot.id === group) || ['skin', 'offense', 'defense'].includes(group)) {
        this.open(group, false);
        if (this.initialItem) {
          this.selectedId = group === 'skin' ? this.initialItem.replace(/^kenny_skin_/, '') : this.initialItem;
          const card = this.categoryCards.find(c => c.item.id === this.initialItem);
          if (card && this.isExclusive(card)) this.collectionFilter = 'exclusive';
        }
      } else {
        this.back(false);
      }
    }
    if (this.category && (changes['cards'] || changes['companionItems'])) {
      this.refreshChoiceOrder();
    }
  }

  private refreshChoiceOrder(): void {
    const choices = this.companionCategory
      ? this.companionItems.filter(item => itemSlot(item.id) === this.category)
          .map(item => ({ id: item.id, equipped: this.companionSlots[itemSlot(item.id)] === item.id }))
      : this.cards.filter(card => card.item.group === this.category)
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
  get currentSkinName() { const names:Record<string,string>={blue:'Kenny Blau',pink:'Kenny Pink',green:'Kenny Grün',red:'Kenny Rot',zebra:'Kenny Zebra',reindeer:'Kenny Rentier'};return names[this.kennySkin]||'Kenny'; }
  get companionCategory() { return this.companionCategories.find(slot => slot.id === this.category); }
  get selectedCompanion() { return this.companionItems.find(item => item.id === this.selectedId && itemSlot(item.id) === this.category); }
  get companionChoices() { return this.orderedChoices(this.companionItems.filter(item => itemSlot(item.id) === this.category), item => item.id); }
  companion(slot: ItemSlot) { return COMPANION_ITEMS.find(item => item.id === this.companionSlots[slot]); }
  portrait(skin: string) { return 'kenny/skins/kenny-' + skin + '-portrait.png'; }
  companionArt(id: ItemId) { return 'kenny/hornweide/drops/' + (id === 'stegosaurus-spikes' ? 'stegosaurus-spikes-lowres' : id) + '.png'; }
  open(group: string, notify = true): void {
    if(group==='skin'){this.designerRequested.emit();return;}
    this.category = group;
    this.collectionFilter = 'learning';
    this.choiceOrder = [];
    this.refreshChoiceOrder();
    this.selectedId = group === 'skin' ? this.kennySkin : this.equipped(group)?.item.id || '';
    if (group === 'offense' || group === 'defense') this.selectedId = this.companionSlots[group] || '';
    if(notify)this.categoryRequested.emit(group);
  }
  choose(card: InventoryCard): void {
    this.selectedId = card.equipped ? '' : card.item.id;
    this.equipmentRequested.emit(card.item);
  }
  chooseCompanion(item: CompanionItem): void {
    const slot = this.companionCategory;
    if (!slot) return;
    const equipped = this.companionSlots[slot.id] === item.id;
    this.selectedId = equipped ? '' : item.id;
    this.companionRequested.emit({ item: equipped ? null : item.id, slot: slot.id });
  }
  back(notify = true): void { this.category = ''; this.selectedId = ''; this.choiceOrder = []; this.collectionFilter = 'learning'; if(notify)this.categoryRequested.emit(''); }
  value(group: string): string {
    const item = this.candidate?.item;
    return item?.group === group && group !== 'avatar' ? item.equip || item.id : this.equipment[group] || this.defaults[group] || 'none';
  }
  get previewTitle() { return this.candidate?.item.group === 'title' ? this.candidate.item.name : this.equippedTitle; }
  get previewAvatar() { return this.candidate?.item.group === 'avatar' ? this.candidate.item.id : this.value('avatar'); }
  get avatarFallback() { return this.candidate?.item.group === 'avatar' ? this.candidate.item.icon : this.value('avatar'); }
  get previewEffect() { return this.candidate?.item.group === 'fx' ? this.candidate : this.equipped('fx'); }
}
