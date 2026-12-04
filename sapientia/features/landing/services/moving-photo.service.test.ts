import { describe, expect, it } from 'vitest';
import { FRAME_MS } from '@/features/characters/constants/sprite.constants';
import type { SpriteSheet } from '@/features/characters/interfaces/character.interface';
import { cellPosition } from '@/features/characters/services/sprite-sheet.service';
import { photoLoop } from './moving-photo.service';

const sheet: SpriteSheet = {
  src: '/sheet.png',
  cellWidth: 100,
  cellHeight: 100,
  footLine: 1,
  frames: { idle: { first: 0, count: 2 }, attack: { first: 2, count: 3 }, hit: { first: 5, count: 1 }, die: { first: 6, count: 2 } },
};

describe('photoLoop', () => {
  it('plays the idle frames the given number of times, then the attack once', () => {
    expect(photoLoop(sheet, 2).map((frame) => frame.cell)).toEqual([0, 1, 0, 1, 2, 3, 4]);
  });

  it('keeps the battle timing for each move', () => {
    const loop = photoLoop(sheet, 1);
    expect(loop.slice(0, 2).every((frame) => frame.ms === FRAME_MS.idle)).toBe(true);
    expect(loop.slice(2).every((frame) => frame.ms === FRAME_MS.attack)).toBe(true);
  });

  it('plays the idle frames at least once', () => {
    expect(photoLoop(sheet, 0).map((frame) => frame.cell)).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('cellPosition', () => {
  it('maps the first cell to 0% and the last to 100%', () => {
    expect(cellPosition(sheet, 0)).toBe('0% 0');
    expect(cellPosition(sheet, 7)).toBe('100% 0');
  });
});
