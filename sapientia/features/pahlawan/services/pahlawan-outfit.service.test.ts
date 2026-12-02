import { describe, expect, it } from 'vitest';
import { ORIGINAL_OUTFIT } from '../data/outfit-colours';
import { isOriginalOutfit, outfitFrom } from './pahlawan-outfit.service';

describe('saved outfit', () => {
  it('reads known colours', () => {
    expect(outfitFrom({ clothes: 'blue', sampin: 'white' })).toEqual({ clothes: 'blue', sampin: 'white' });
  });

  it('falls back to the drawn colours for anything unknown or missing', () => {
    expect(outfitFrom({ clothes: 'gold', sampin: 'green' })).toEqual({ clothes: 'black', sampin: 'green' });
    expect(outfitFrom(null)).toEqual(ORIGINAL_OUTFIT);
  });

  it('knows the drawn colours', () => {
    expect(isOriginalOutfit({ clothes: 'black', sampin: 'red' })).toBe(true);
    expect(isOriginalOutfit({ clothes: 'black', sampin: 'blue' })).toBe(false);
  });
});
