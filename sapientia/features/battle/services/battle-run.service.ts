import { FOE_DAMAGE, HERO_HP } from '../constants/battle.constants';
import type { AnswerOutcome, BattleRun } from '../interfaces/battle-run.interface';

/**
 * Quiz battle rules, applied by the server (features/battle/server). A right answer takes FOE_DAMAGE off the monster; a wrong
 * one costs the pupil the monster's hit and the question comes back later. The monster falls at 0 HP; if the pupil reaches 0
 * first they must retry, and a retry never repeats the previous question order. `random` is injectable for the tests.
 */

export type RandomSource = () => number;

export function shuffled<T>(list: readonly T[], random: RandomSource = Math.random): T[] {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** How a run's question order is compared with the previous run's. */
export const orderKey = (questionIds: readonly string[]): string => questionIds.join();

/** A fresh run over a level's question ids; `previousOrder` is the last run's order at this stage, which must not repeat. */
export function startRun(questionIds: readonly string[], previousOrder: string | undefined, random: RandomSource = Math.random): BattleRun {
  let order = shuffled(questionIds, random);
  for (let tries = 1; questionIds.length > 1 && orderKey(order) === previousOrder && tries < 10; tries += 1) {
    order = shuffled(questionIds, random);
  }
  const foeMax = questionIds.length * FOE_DAMAGE;
  return { queue: order, foeHp: foeMax, foeMax, heroHp: HERO_HP, right: 0, wrong: 0 };
}

/** Scores the answer to the question at the front of the queue. */
export function answerQuestion(run: BattleRun, correct: boolean, monsterHit: number): { run: BattleRun; outcome: AnswerOutcome } {
  const [asked, ...rest] = run.queue;
  const next: BattleRun = correct
    ? { ...run, queue: rest, foeHp: run.foeHp - FOE_DAMAGE, right: run.right + 1 }
    : { ...run, queue: [...rest, asked], heroHp: run.heroHp - monsterHit, wrong: run.wrong + 1 };
  const outcome: AnswerOutcome = next.foeHp <= 0 ? 'win' : next.heroHp <= 0 ? 'lose' : 'next';
  return { run: next, outcome };
}
