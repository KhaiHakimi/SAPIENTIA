import { describe, expect, it } from 'vitest';
import type { BattleStats } from '../interfaces/battle-run.interface';
import { QUIZ_LEVELS, chaptersFor, isUnlocked, levelsBeaten, nextStage, recordFor, stageFromKey, stageKey } from './quiz-stage.service';

const [maths1, maths2] = chaptersFor('math');
const won = { attempts: 1, wins: 1 };
const lost = { attempts: 2, wins: 0 };

describe('unlocking levels', () => {
  it('opens Easy at once and each later level after the one before is beaten', () => {
    const stats: BattleStats = { [stageKey({ chapter: maths1, level: 1 })]: won, [stageKey({ chapter: maths1, level: 2 })]: lost };
    expect(isUnlocked({}, { chapter: maths1, level: 1 })).toBe(true);
    expect(isUnlocked({}, { chapter: maths1, level: 2 })).toBe(false);
    expect(isUnlocked(stats, { chapter: maths1, level: 2 })).toBe(true);
    expect(isUnlocked(stats, { chapter: maths1, level: 3 })).toBe(false);
    expect(levelsBeaten(stats, maths1)).toBe(1);
  });

  it('keeps each chapter separate', () => {
    const stats: BattleStats = { [stageKey({ chapter: maths1, level: 1 })]: won };
    expect(isUnlocked(stats, { chapter: maths2, level: 2 })).toBe(false);
  });
});

describe('suggested next stage', () => {
  it('is the lowest unbeaten level of the first chapter not yet cleared', () => {
    expect(nextStage({}, 'math')).toEqual({ chapter: maths1, level: 1 });
    const cleared: BattleStats = Object.fromEntries(QUIZ_LEVELS.map((level) => [stageKey({ chapter: maths1, level }), won]));
    expect(nextStage(cleared, 'math')).toEqual({ chapter: maths2, level: 1 });
    expect(nextStage({ ...cleared, [stageKey({ chapter: maths2, level: 1 })]: won }, 'math')).toEqual({ chapter: maths2, level: 2 });
  });

  it('is nothing for a subject without quiz chapters', () => {
    expect(nextStage({}, 'pe')).toBeNull();
  });
});

describe('stage keys', () => {
  it('reads a key back into its stage and refuses unknown chapters and levels', () => {
    expect(stageFromKey('math-1:3')).toEqual({ chapter: maths1, level: 3 });
    expect(stageFromKey('math-9:1')).toBeNull();
    expect(stageFromKey('math-1:5')).toBeNull();
    expect(stageFromKey('math-1')).toBeNull();
  });

  it('treats a stage never fought as no attempts', () => {
    expect(recordFor({}, 'sci-1:3')).toEqual({ attempts: 0, wins: 0 });
  });
});
