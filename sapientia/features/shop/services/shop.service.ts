import { DEFAULT_SHOP_STATE, SHOP_CATALOGUE, SHOP_KINDS } from '../data/shop-catalogue';
import type { EquippedLook, ShopItem, ShopKind, ShopState } from '../interfaces/shop-item.interface';

/**
 * Shop rules. Pure functions, so the dialog and the server (features/shop/server), which decides every purchase, share one
 * source of truth.
 */

export const itemById = (id: string): ShopItem | undefined => SHOP_CATALOGUE.find((item) => item.id === id);

export const isOwned = (state: ShopState, item: ShopItem): boolean => item.price === 0 || state.owned.includes(item.id);

export const isEquipped = (state: ShopState, item: ShopItem): boolean => state.equipped[item.kind] === item.value;

/** The look with this item worn in its place. */
export const wearing = (equipped: EquippedLook, item: ShopItem): EquippedLook => ({ ...equipped, [item.kind]: item.value } as EquippedLook);

/**
 * The shop as the pupil has it: the paid items they bought (ids not in the catalogue are dropped) and, for each kind, the value
 * they chose if it exists and is theirs, or else the free default. So a stale choice, or an item withdrawn from the catalogue,
 * never applies anything the pupil does not own.
 */
export function shopStateFrom(ownedIds: readonly string[], wanted: Partial<Record<ShopKind, string>>): ShopState {
  const owned = [...new Set(ownedIds.filter((id) => (itemById(id)?.price ?? 0) > 0))];
  let equipped = DEFAULT_SHOP_STATE.equipped;
  for (const kind of SHOP_KINDS) {
    const item = SHOP_CATALOGUE.find((candidate) => candidate.kind === kind && candidate.value === wanted[kind]);
    if (item && isOwned({ owned, equipped }, item)) equipped = wearing(equipped, item);
  }
  return { owned, equipped };
}
