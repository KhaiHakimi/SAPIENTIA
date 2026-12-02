import type { PupilStoreFamily } from '@/shared/interfaces/pupil-store.interface';
import { removeItem } from './browser-storage.service';
import { createPersistentStore, type PersistentStore, type PersistentStoreOptions } from './persistent-store';

/** The bare key of every family. Board data was kept under these before it was kept per pupil. */
const legacyKeys = new Set<string>();

/** `<base key>:<student id>`, so each pupil's data sits under a key of its own. */
export const pupilStorageKey = (baseKey: string, studentId: string): string => `${baseKey}:${studentId}`;

/**
 * A persistent store for each pupil, created the first time that pupil's store is asked for and kept for the rest of the visit.
 * `options.key` is the base key; the pupil's id is appended to it.
 */
export function createPupilStoreFamily<T>(options: PersistentStoreOptions<T>): PupilStoreFamily<T> {
  legacyKeys.add(options.key);
  const stores = new Map<string, PersistentStore<T>>();
  return {
    forPupil(studentId) {
      let store = stores.get(studentId);
      if (!store) {
        store = createPersistentStore({ ...options, key: pupilStorageKey(options.key, studentId) });
        stores.set(studentId, store);
      }
      return store;
    },
  };
}

/**
 * Board data the server keeps now (student board review, December 2026): shop, fight records and the pahlawan. Whatever a
 * browser still holds under these keys is stale and is never read again.
 */
const RETIRED_KEYS = ['sapientia.shop', 'sapientia.battles', 'sapientia.knight', 'sapientia.pahlawan.outfit'];

/**
 * Removes data saved under the bare keys (on a shared browser nobody can tell which pupil it belonged to, so it is dropped rather
 * than handed to whoever signs in next) and this pupil's copies of the retired keys.
 */
export function removeLegacyPupilKeys(studentId: string): void {
  legacyKeys.forEach((key) => removeItem(key));
  for (const key of RETIRED_KEYS) {
    removeItem(key);
    removeItem(pupilStorageKey(key, studentId));
  }
}
