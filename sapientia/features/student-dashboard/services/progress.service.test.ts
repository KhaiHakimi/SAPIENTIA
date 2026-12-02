import { describe, expect, it } from 'vitest';
import { SAMPLE_RELICS } from '../data/sample-relics';
import type { Quest } from '../interfaces/quest.interface';
import {
  currentStreak,
  guardianHpPercent,
  isGuardianDefeated,
  isQuestDone,
  isRelicEarned,
  isTodayLit,
  levelOf,
  newlyDone,
  rankIndex,
  xpIntoLevel,
} from './progress.service';

const TODAY = '2026-11-19'; // a Thursday
const quest = (id: string, dueOn: string, xp: number, handedIn = false): Quest => ({
  id, subjectName: 'Matematik', title: id, teacherName: 'Cikgu', details: null, dueOn, xp, coins: xp / 3, handedIn,
  comments: [],
});
// Due today, tomorrow, Friday, and one the teacher has already recorded.
const QUESTS: readonly Quest[] = [quest('math', TODAY, 30), quest('sci', '2026-11-20', 30), quest('bm', '2026-11-20', 60), quest('bi', '2026-11-18', 30, true)];
const allTicked = { math: true, sci: true, bm: true };
const relic = (id: string) => SAMPLE_RELICS.find((candidate) => candidate.id === id)!;

describe('levels', () => {
  it('starts at level 1 and moves up every 150 XP', () => {
    expect(levelOf(0)).toBe(1);
    expect(levelOf(149)).toBe(1);
    expect(levelOf(150)).toBe(2);
    expect(levelOf(430)).toBe(3);
    expect(xpIntoLevel(430)).toBe(130);
  });

  it('keeps the last rank title past the last rank', () => {
    expect(rankIndex(1, 6)).toBe(0);
    expect(rankIndex(9, 6)).toBe(5);
  });
});

describe('the teacher\'s record and the pupil\'s tick', () => {
  it('treats a recorded hand-in as done whatever the pupil ticks, and never pays for it', () => {
    const recorded = QUESTS[3];
    expect(isQuestDone(recorded, {})).toBe(true);
    expect(isQuestDone(recorded, { bi: false })).toBe(true);
    expect(newlyDone(QUESTS, { bi: true })).toEqual([]);
  });

  it('counts the pupil\'s own ticks as done until undone', () => {
    expect(isQuestDone(QUESTS[0], { math: true })).toBe(true);
    expect(isQuestDone(QUESTS[0], { math: false })).toBe(false);
  });
});

describe('guardian and torch', () => {
  it('treats the guardian as defeated when the teacher had already recorded everything', () => {
    expect(isGuardianDefeated([quest('a', TODAY, 30, true)], {})).toBe(true);
  });

  it('drains guardian HP by the share of quest XP done', () => {
    expect(guardianHpPercent(QUESTS, {})).toBe(Math.round((120 / 150) * 100));
    expect(guardianHpPercent(QUESTS, allTicked)).toBe(0);
    expect(isGuardianDefeated(QUESTS, allTicked)).toBe(true);
  });

  it('has no guardian to defeat when there is no homework', () => {
    expect(isGuardianDefeated([], {})).toBe(false);
    expect(guardianHpPercent([], {})).toBe(0);
  });

  it("lights today's torch once the pupil ticks a quest or wins a fight, not for a hand-in recorded before", () => {
    expect(isTodayLit(QUESTS, {}, false)).toBe(false);
    expect(isTodayLit(QUESTS, { math: true }, false)).toBe(true);
    expect(isTodayLit([], {}, true)).toBe(true);
    expect(currentStreak(3, true)).toBe(4);
  });
});

describe('relics', () => {
  it('earns "early" only for a quest ticked before its due day', () => {
    expect(isRelicEarned(relic('early'), QUESTS, { math: true }, TODAY)).toBe(false); // due today
    expect(isRelicEarned(relic('early'), QUESTS, { sci: true }, TODAY)).toBe(true); // due tomorrow
  });

  it('earns "perfect" with the guardian and loses it on undo', () => {
    expect(isRelicEarned(relic('perfect'), QUESTS, allTicked, TODAY)).toBe(true);
    expect(isRelicEarned(relic('perfect'), QUESTS, { ...allTicked, bm: false }, TODAY)).toBe(false);
  });
});
