import 'server-only';
import { insertPurchase, lockPupil } from '@/features/pupil-progress/server/pupil-progress.repository';
import { getPupilProgress, updateBoardChoices, type ProgressPupil } from '@/features/pupil-progress/server/pupil-progress.service';
import type { PupilProgress } from '@/features/pupil-progress/interfaces/pupil-progress.interface';
import type { Clock } from '@/shared/interfaces/clock.interface';
import { ConflictError, NotFoundError } from '@/shared/server/app-errors';
import { withTransaction } from '@/shared/server/database.service';
import type { ShopItem } from '../interfaces/shop-item.interface';
import { isOwned, itemById, wearing } from '../services/shop.service';

/**
 * Purchases and the worn look, decided on the server (student board review): the balance checked is the one the server works
 * out, under a lock on the pupil, so an edited browser, a double click or two tabs can never buy what the pupil cannot afford.
 */

/** Buys a paid item and wears it straight away. 409 not_enough_coins or already_owned. */
export async function buyShopItem(pupil: ProgressPupil, itemId: string, clock: Clock): Promise<PupilProgress> {
  const item = paidItem(itemId);
  return withTransaction(async (db) => {
    await lockPupil(db, pupil.schoolId, pupil.id);
    const progress = await getPupilProgress(db, pupil, clock);
    if (isOwned(progress.shop, item)) throw new ConflictError('This item is already yours.', { itemId: 'already_owned' });
    if (progress.coins < item.price) throw new ConflictError('Not enough coins.', { itemId: 'not_enough_coins' });
    const now = clock.now();
    await insertPurchase(db, pupil.schoolId, pupil.id, { itemId: item.id, price: item.price }, now);
    const owned = [...progress.shop.owned, item.id];
    await updateBoardChoices(db, pupil, { equipped: wearing(progress.shop.equipped, item) }, owned, now);
    return getPupilProgress(db, pupil, clock);
  });
}

/** Wears an item the pupil owns (free items are always owned). 409 not_owned. */
export async function equipShopItem(pupil: ProgressPupil, itemId: string, clock: Clock): Promise<PupilProgress> {
  const item = itemById(itemId);
  if (!item) throw new NotFoundError();
  return withTransaction(async (db) => {
    await lockPupil(db, pupil.schoolId, pupil.id);
    const progress = await getPupilProgress(db, pupil, clock);
    if (!isOwned(progress.shop, item)) throw new ConflictError('Buy this item before wearing it.', { itemId: 'not_owned' });
    await updateBoardChoices(db, pupil, { equipped: wearing(progress.shop.equipped, item) }, progress.shop.owned, clock.now());
    return getPupilProgress(db, pupil, clock);
  });
}

/** Free items are never bought: they are always owned. */
function paidItem(itemId: string): ShopItem {
  const item = itemById(itemId);
  if (!item || item.price === 0) throw new NotFoundError();
  return item;
}
