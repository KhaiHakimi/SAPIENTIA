'use client';

import { useState } from 'react';
import { usePupilProgress, useSetPupilProgress } from '@/features/pupil-progress/hooks/usePupilProgress';
import { buyShopItem, equipShopItem } from '@/features/pupil-progress/services/pupil-progress.client';
import { ApiError } from '@/shared/api/api-client';
import type { ShopItem, ShopState } from '../interfaces/shop-item.interface';

export type ShopOutcome = 'done' | 'not-enough-coins' | 'failed';

export interface ShopApi {
  state: ShopState;
  /** True while a purchase or a change of look is with the server; the buttons wait for it. */
  busy: boolean;
  buy: (item: ShopItem) => Promise<ShopOutcome>;
  equip: (item: ShopItem) => Promise<ShopOutcome>;
}

/** The pupil's shop. The server decides every purchase against the balance it works out, and answers with the new progress. */
export function useShop(): ShopApi {
  const progress = usePupilProgress();
  const setProgress = useSetPupilProgress();
  const [busy, setBusy] = useState(false);

  const send = async (request: () => Promise<Awaited<ReturnType<typeof buyShopItem>>>): Promise<ShopOutcome> => {
    setBusy(true);
    try {
      setProgress(await request());
      return 'done';
    } catch (error) {
      if (error instanceof ApiError && error.fields.itemId === 'not_enough_coins') return 'not-enough-coins';
      console.error('Shop request failed', error);
      return 'failed';
    } finally {
      setBusy(false);
    }
  };

  return {
    state: progress.shop,
    busy,
    buy: (item) => send(() => buyShopItem(item.id)),
    equip: (item) => send(() => equipShopItem(item.id)),
  };
}
