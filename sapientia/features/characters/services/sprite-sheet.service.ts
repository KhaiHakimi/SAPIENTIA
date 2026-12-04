import type { SpriteSheet } from '../interfaces/character.interface';

/** How many cells the sheet's single row holds: every move's frames, end to end. */
export function cellCount(sheet: SpriteSheet): number {
  return Object.values(sheet.frames).reduce((sum, frames) => sum + frames.count, 0);
}

/**
 * The CSS background-position that shows one cell. The background is sized to cellCount × 100% of the box, and a percentage
 * position maps 0% to the first cell and 100% to the last, hence cell / (cells − 1).
 */
export function cellPosition(sheet: SpriteSheet, cell: number): string {
  const cells = cellCount(sheet);
  return `${cells > 1 ? (cell / (cells - 1)) * 100 : 0}% 0`;
}
