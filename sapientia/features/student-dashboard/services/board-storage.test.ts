import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { removeLegacyPupilKeys } from '@/shared/services/pupil-store';
import { profilePhotoStores } from './profile-photo.service';

/** Kept in the browser before December 2026; the server keeps all but the photo now. */
const RETIRED_KEYS = ['sapientia.shop', 'sapientia.battles', 'sapientia.knight', 'sapientia.pahlawan.outfit'];

let items: Map<string, string>;

beforeEach(() => {
  items = new Map();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
      removeItem: (key: string) => items.delete(key),
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('what the board saves in this browser', () => {
  it('keeps the profile photo under a key with the pupil id', () => {
    profilePhotoStores.forPupil('pupil-a').set('data:image/jpeg;base64,AAAA');
    expect([...items.keys()]).toEqual(['sapientia.photo:pupil-a']);
    expect(profilePhotoStores.forPupil('pupil-b').getSnapshot()).toBeNull();
  });

  it('removes the old unscoped keys and this pupil\'s copies of data the server now keeps', () => {
    for (const key of ['sapientia.photo', ...RETIRED_KEYS]) items.set(key, '{}');
    for (const key of RETIRED_KEYS) {
      items.set(`${key}:pupil-a`, '{}');
      items.set(`${key}:pupil-b`, '{}');
    }
    items.set('sapientia.photo:pupil-a', 'data:image/jpeg;base64,AAAA');
    items.set('sapientia.theme', 'dark');
    removeLegacyPupilKeys('pupil-a');
    expect([...items.keys()].sort()).toEqual(
      ['sapientia.photo:pupil-a', 'sapientia.theme', ...RETIRED_KEYS.map((key) => `${key}:pupil-b`)].sort(),
    );
  });
});
