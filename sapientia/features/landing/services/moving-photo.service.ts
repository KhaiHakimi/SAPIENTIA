import { FRAME_MS } from '@/features/characters/constants/sprite.constants';
import type { SpriteSheet } from '@/features/characters/interfaces/character.interface';
import type { PhotoFrame } from '../interfaces/moving-photo.interface';

/**
 * The loop a figure in a front-page photograph plays: its idle frames `idleRounds` times, then one attack, then round again.
 * Each frame keeps the battle screen's timing, so the figures move as they do in the Monster Lair.
 */
export function photoLoop(sheet: SpriteSheet, idleRounds: number): PhotoFrame[] {
  const { idle, attack } = sheet.frames;
  const run = (first: number, count: number, ms: number) => Array.from({ length: count }, (_, index) => ({ cell: first + index, ms }));
  const idleRun = run(idle.first, idle.count, FRAME_MS.idle);
  return [...Array.from({ length: Math.max(1, idleRounds) }, () => idleRun).flat(), ...run(attack.first, attack.count, FRAME_MS.attack)];
}
