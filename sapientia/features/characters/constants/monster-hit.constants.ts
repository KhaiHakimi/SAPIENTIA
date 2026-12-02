import type { MonsterLevel } from '../interfaces/character.interface';

/**
 * HP a wrong answer costs the pupil, by monster level. Kept apart from the character files (which load CSS) so the server,
 * which scores the fights, reads the same numbers the arena shows.
 */
export const MONSTER_HIT: Readonly<Record<MonsterLevel, number>> = { 1: 15, 2: 20, 3: 25, 4: 34 };
