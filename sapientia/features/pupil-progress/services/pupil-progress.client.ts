import { apiFetch } from '@/shared/api/api-client';
import type { PupilHero, PupilProgress, ShopItemRequest } from '../interfaces/pupil-progress.interface';

/** The signed-in pupil's progress (pupil session). Every change below answers with the new progress, written into this key. */
export const PUPIL_PROGRESS_KEY = ['student', 'progress'] as const;

export function fetchPupilProgress(): Promise<PupilProgress> {
  return apiFetch('/api/student/progress');
}

export function buyShopItem(itemId: string): Promise<PupilProgress> {
  const body: ShopItemRequest = { itemId };
  return apiFetch('/api/student/shop/purchases', { method: 'POST', body });
}

export function equipShopItem(itemId: string): Promise<PupilProgress> {
  const body: ShopItemRequest = { itemId };
  return apiFetch('/api/student/shop/equipped', { method: 'PUT', body });
}

export function saveHero(hero: PupilHero): Promise<PupilProgress> {
  return apiFetch('/api/student/hero', { method: 'PUT', body: hero });
}
