import { describe, expect, it } from 'vitest';
import { DEFAULT_SHOP_STATE } from '../data/shop-catalogue';
import { isEquipped, isOwned, itemById, shopStateFrom, wearing } from './shop.service';

const royal = itemById('skin-royal')!;
const stone = itemById('skin-stone')!;

describe('shop', () => {
  it('owns free items from the start', () => {
    expect(isOwned(DEFAULT_SHOP_STATE, stone)).toBe(true);
    expect(isOwned(DEFAULT_SHOP_STATE, royal)).toBe(false);
  });

  it('wears an item in its own place only', () => {
    const look = wearing(DEFAULT_SHOP_STATE.equipped, royal);
    expect(look).toEqual({ ...DEFAULT_SHOP_STATE.equipped, skin: 'royal' });
    expect(isEquipped({ owned: ['skin-royal'], equipped: look }, royal)).toBe(true);
  });

  it('keeps only catalogue items that cost something, and wears only what is owned', () => {
    const state = shopStateFrom(['skin-royal', 'skin-made-up', 'skin-stone', 'skin-royal'], { skin: 'ember', frame: 'crown', avatar: 'squire' });
    expect(state.owned).toEqual(['skin-royal']);
    expect(state.equipped).toEqual(DEFAULT_SHOP_STATE.equipped); // ember and crown are not owned
    expect(shopStateFrom(['skin-royal'], { skin: 'royal' }).equipped.skin).toBe('royal');
    expect(shopStateFrom([], {})).toEqual(DEFAULT_SHOP_STATE);
  });
});
