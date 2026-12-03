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
  @Input() kennyPresent = false;
  @Input() kennySkin = 'blue';
  @Input() skins: ReadonlyArray<{ id: string; name: string; owned: boolean }> = [];
  @Input() companionItems: ReadonlyArray<CompanionItem> = [];
  @Input() companionSlots: EquipmentSlots = { offense: null, defense: null };
  @Output() readonly equipmentRequested = new EventEmitter<ShopItem>();
  @Output() readonly skinRequested = new EventEmitter<string>();
  @Output() readonly companionRequested = new EventEmitter<{ item: ItemId | null; slot: ItemSlot }>();
  @Output() readonly designerRequested = new EventEmitter<void>();
  @Output() readonly companionsRequested = new EventEmitter<void>();
  @Output() readonly shopRequested = new EventEmitter<void>();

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
    { id: 'offense' as const, label: 'Angriff' },
    { id: 'defense' as const, label: 'Verteidigung' },
  ];
  category = '';
  selectedId = '';
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialCategory'] || changes['initialItem']) {
      const group = this.initialCategory === 'dinoSkin' ? 'skin' : this.initialCategory;
      if (this.slots.some(slot => slot.id === group) || ['skin', 'offense', 'defense'].includes(group)) {
        this.open(group);
        if (this.initialItem) this.selectedId = group === 'skin' ? this.initialItem.replace(/^kenny_skin_/, '') : this.initialItem;
      } else {
        this.back();
      }
    }
  }

  get selectedSlot() { return this.slots.find(slot => slot.id === this.category); }
  get categoryCards() { return this.cards.filter(card => card.item.group === this.category); }
  get candidate() { return this.categoryCards.find(card => card.item.id === this.selectedId); }
  equipped(group: string) { return this.cards.find(card => card.item.group === group && card.equipped); }
  get currentSkinName() { return this.skins.find(skin => skin.id === this.kennySkin)?.name || 'Kenny'; }
  get selectedSkin() { return this.skins.find(skin => skin.id === this.selectedId && skin.owned); }
  get ownedSkins() { return this.skins.filter(skin => skin.owned); }
  get companionCategory() { return this.companionCategories.find(slot => slot.id === this.category); }
  get selectedCompanion() { return this.companionItems.find(item => item.id === this.selectedId && itemSlot(item.id) === this.category); }
  get companionChoices() { return this.companionItems.filter(item => itemSlot(item.id) === this.category); }
  companion(slot: ItemSlot) { return COMPANION_ITEMS.find(item => item.id === this.companionSlots[slot]); }
  portrait(skin: string) { return 'kenny/skins/kenny-' + skin + '-portrait.png'; }
  companionArt(id: ItemId) { return 'kenny/hornweide/drops/' + (id === 'stegosaurus-spikes' ? 'stegosaurus-spikes-lowres' : id) + '.png'; }
  open(group: string): void {
    this.category = group;
    this.selectedId = group === 'skin' ? this.kennySkin : this.equipped(group)?.item.id || '';
    if (group === 'offense' || group === 'defense') this.selectedId = this.companionSlots[group] || '';
  }
  back(): void { this.category = ''; this.selectedId = ''; }
  value(group: string): string {
    const item = this.candidate?.item;
    return item?.group === group && group !== 'avatar' ? item.equip || item.id : this.equipment[group] || this.defaults[group] || 'none';
  }
  get previewTitle() { return this.candidate?.item.group === 'title' ? this.candidate.item.name : this.equippedTitle; }
  get previewAvatar() { return this.candidate?.item.group === 'avatar' ? this.candidate.item.id : this.value('avatar'); }
  get avatarFallback() { return this.candidate?.item.group === 'avatar' ? this.candidate.item.icon : this.value('avatar'); }
  get previewEffect() { return this.candidate?.item.group === 'fx' ? this.candidate : this.equipped('fx'); }
}
