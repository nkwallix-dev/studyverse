import { InventoryComponent, type InventoryCard } from './inventory.component';
import type { ShopItem } from '../../shop-items';

describe('InventoryComponent picker order', () => {
  function card(id: string, equipped = false): InventoryCard {
    return {
      item: { id, group: 'banner', name: id, drop: 'global' } as ShopItem,
      equipped,
      collection: '',
      category: '',
      nameSuffix: '',
    };
  }

  it('defaults to learning items and separates exclusive rewards', () => {
    const inventory = new InventoryComponent();
    const exclusive = card('kenny');
    exclusive.item = { ...exclusive.item, drop: 'kenny-2026' };
    inventory.cards = [card('a'), exclusive];
    inventory.open('banner');
    expect(inventory.visibleCards.map(c => c.item.id)).toEqual(['a']);
    inventory.setCollectionFilter('exclusive');
    expect(inventory.visibleCards.map(c => c.item.id)).toEqual(['kenny']);
    inventory.back();
    inventory.open('banner');
    expect(inventory.collectionFilter).toBe('learning');
  });

  it('pins the equipped item only when entering the picker', () => {
    const inventory = new InventoryComponent();
    inventory.cards = [card('a'), card('b'), card('c', true)];
    inventory.open('banner');
    expect(inventory.categoryCards.map(c => c.item.id)).toEqual(['c', 'a', 'b']);

    inventory.choose(inventory.categoryCards[2]);
    inventory.cards = [card('a'), card('b', true), card('c')];
    expect(inventory.categoryCards.map(c => c.item.id)).toEqual(['c', 'a', 'b']);

    inventory.back();
    inventory.open('banner');
    expect(inventory.categoryCards.map(c => c.item.id)).toEqual(['b', 'a', 'c']);
  });

  it('keeps the original position when unequipping and sorts normally on reentry', () => {
    const inventory = new InventoryComponent();
    inventory.cards = [card('a'), card('b', true)];
    inventory.open('banner');
    inventory.cards = [card('a'), card('b')];
    expect(inventory.categoryCards.map(c => c.item.id)).toEqual(['b', 'a']);
    inventory.back();
    inventory.open('banner');
    expect(inventory.categoryCards.map(c => c.item.id)).toEqual(['a', 'b']);
  });
});
