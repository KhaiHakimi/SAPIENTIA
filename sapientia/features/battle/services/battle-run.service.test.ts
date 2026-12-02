import { describe, expect, it } from 'vitest';
import { FOE_DAMAGE, HERO_HP } from '../constants/battle.constants';
import { answerQuestion, orderKey, shuffled, startRun } from './battle-run.service';

/** A repeatable "random" sequence, so shuffles can be tested. */
function seeded(values: number[]) {
  let i = 0;
  return () => values[i++ % values.length];
}

const ids = ['q-1', 'q-2', 'q-3'];

describe('battle runs', () => {
  it('gives the monster 10 HP per question and the pupil 100 HP', () => {
    const run = startRun(ids, undefined);
    expect(run.foeMax).toBe(ids.length * FOE_DAMAGE);
    expect(run.foeHp).toBe(run.foeMax);
    expect(run.heroHp).toBe(HERO_HP);
    expect([...run.queue].sort()).toEqual(ids);
  });

  it('never repeats the previous order on a retry', () => {
    const first = orderKey(startRun(ids, undefined, seeded([0.1, 0.9, 0.5])).queue);
    for (let attempt = 0; attempt < 20; attempt += 1) {
      expect(orderKey(startRun(ids, first).queue)).not.toBe(first);
    }
  });

  it('shuffles without losing or duplicating anything', () => {
    const list = [1, 2, 3, 4, 5];
    expect([...shuffled(list)].sort()).toEqual(list);
  });

  it('a right answer hurts the monster; the last one wins', () => {
    let run = startRun(ids, undefined);
    let outcome = 'next';
    for (let i = 0; i < ids.length; i += 1) ({ run, outcome } = answerQuestion(run, true, 20));
    expect(run.foeHp).toBe(0);
    expect(run.queue).toHaveLength(0);
    expect(run.right).toBe(ids.length);
    expect(outcome).toBe('win');
  });

  it('a wrong answer hurts the pupil and sends the question to the back', () => {
    const run = startRun(ids, undefined);
    const asked = run.queue[0];
    const { run: after, outcome } = answerQuestion(run, false, 34);
    expect(after.heroHp).toBe(HERO_HP - 34);
    expect(after.queue.at(-1)).toBe(asked);
    expect(after.queue).toHaveLength(ids.length);
    expect(after.wrong).toBe(1);
    expect(outcome).toBe('next');
  });

  it('the pupil loses at 0 HP', () => {
    let run = startRun(ids, undefined);
    let outcome = 'next';
    while (outcome === 'next') ({ run, outcome } = answerQuestion(run, false, 34));
    expect(outcome).toBe('lose');
    expect(run.wrong).toBe(3);
  });
});
