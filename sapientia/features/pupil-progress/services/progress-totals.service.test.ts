import { describe, expect, it } from 'vitest';
import { BATTLE_BONUS_COINS, BATTLE_BONUS_XP } from '@/features/battle/constants/battle.constants';
import { QUEST_COINS, QUEST_XP } from '@/features/student-dashboard/constants/board.constants';
import { STARTING_COINS, STARTING_XP } from '../constants/pupil-progress.constants';
import { coinBalance, totalXp } from './progress-totals.service';

describe('progress totals', () => {
  it('starts every pupil at the starting grant', () => {
    expect(totalXp({ levelsWon: 0, handIns: 0, spent: 0 })).toBe(STARTING_XP);
    expect(coinBalance({ levelsWon: 0, handIns: 0, spent: 0 })).toBe(STARTING_COINS);
  });

  it('pays each level won once and each recorded hand-in', () => {
    expect(totalXp({ levelsWon: 2, handIns: 3, spent: 0 })).toBe(STARTING_XP + 2 * BATTLE_BONUS_XP + 3 * QUEST_XP);
    expect(coinBalance({ levelsWon: 2, handIns: 3, spent: 80 })).toBe(STARTING_COINS + 2 * BATTLE_BONUS_COINS + 3 * QUEST_COINS - 80);
  });

  it('can fall below zero when spending outran the earnings', () => {
    expect(coinBalance({ levelsWon: 0, handIns: 0, spent: STARTING_COINS + 10 })).toBe(-10);
  });
});
