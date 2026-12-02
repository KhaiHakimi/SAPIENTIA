import { BATTLE_BONUS_COINS, BATTLE_BONUS_XP } from '@/features/battle/constants/battle.constants';
import { QUEST_COINS, QUEST_XP } from '@/features/student-dashboard/constants/board.constants';
import { STARTING_COINS, STARTING_XP } from '../constants/pupil-progress.constants';
import type { ProgressCounts } from '../interfaces/pupil-progress.interface';

/** XP: the starting grant, each level's first win, and each hand-in the teacher recorded. */
export const totalXp = (counts: ProgressCounts): number =>
  STARTING_XP + counts.levelsWon * BATTLE_BONUS_XP + counts.handIns * QUEST_XP;

/**
 * Coins left: the starting grant and what was earned, less what was spent. It can go below zero when a teacher withdraws a
 * recorded hand-in after the coins were spent; the board then shows zero and the shop waits for new coins.
 */
export const coinBalance = (counts: ProgressCounts): number =>
  STARTING_COINS + counts.levelsWon * BATTLE_BONUS_COINS + counts.handIns * QUEST_COINS - counts.spent;
