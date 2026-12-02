import { describe, expect, it, vi } from 'vitest';
import { monsterForLevel } from '@/features/characters';
import type { PupilProgress } from '@/features/pupil-progress/interfaces/pupil-progress.interface';
import { DEFAULT_SHOP_STATE } from '@/features/shop/data/shop-catalogue';
import { ORIGINAL_OUTFIT } from '@/features/pahlawan/data/outfit-colours';
import { pickText } from '@/shared/i18n/pick-text';
import { BATTLE_MESSAGES } from '../i18n/battle.messages';
import type { AnswerResult, AskedQuestion, BattleStart } from '../interfaces/battle-api.interface';
import { BattleCancelled, type BattleContext, type BattleView } from '../interfaces/battle-view.interface';
import type { QuizStage } from '../interfaces/quiz.interface';
import { runBattle } from './battle-script.service';
import { chaptersFor } from './quiz-stage.service';

const stage: QuizStage = { chapter: chaptersFor('math')[0], level: 1 };
const pick = (value: Parameters<typeof pickText>[0]) => pickText(value, 'en');
const en = BATTLE_MESSAGES.en;

/** Two questions; the right option is always choice 0, shown second so the script must send the choice, not the position. */
const asked = (id: string): AskedQuestion => ({
  id, question: { ms: id, en: id }, options: [{ choice: 1, text: 'wrong' }, { choice: 0, text: 'right' }],
});
const START: BattleStart = { runId: 'run-1', foeHp: 20, foeMax: 20, heroHp: 100, heroMax: 100, record: { attempts: 0, wins: 0 }, question: asked('q-1') };
const PROGRESS: PupilProgress = {
  xp: 450, coins: 130, stages: { 'math-1:1': { attempts: 1, wins: 1 } }, wonToday: true, shop: DEFAULT_SHOP_STATE,
  hero: { name: '', outfit: ORIGINAL_OUTFIT },
};

/** A server that scores choice 0 as right and ends the run after two right answers. */
function fakeServer() {
  let foeHp = START.foeHp;
  return vi.fn(async (_runId: string, answer: { questionId: string; choice: number }): Promise<AnswerResult> => {
    const correct = answer.choice === 0;
    if (correct) foeHp -= 10;
    const won = foeHp <= 0;
    return {
      correct, rightChoice: 0, why: { ms: '', en: '' }, foeHp, heroHp: 100, outcome: won ? 'win' : 'next',
      next: won ? null : asked('q-2'),
      finish: won ? { record: { attempts: 1, wins: 1 }, right: 2, wrong: 0, firstWin: true, unlocked: 2, progress: PROGRESS } : null,
    };
  });
}

/** A screen where every animation ends at once and the pupil always picks "right"; they close the dialog after the reward. */
function viewPickingRight(lines: string[]): BattleView {
  const done = () => Promise.resolve();
  return {
    say: async (line) => {
      lines.push(line);
    },
    setTopic: () => undefined,
    waitForMore: () => (lines.at(-1)?.startsWith('Victory') ? Promise.reject(new BattleCancelled()) : done()),
    choose: async (labels) => labels.indexOf('right'),
    wait: done,
    setHp: () => undefined,
    setRecord: () => undefined,
    resetArena: () => undefined,
    slideIn: done,
    heroAttacks: done,
    foeHurt: done,
    foeAttacks: done,
    heroHurt: done,
    foeFalls: done,
    heroCheers: done,
    heroFalls: done,
    close: () => undefined,
  };
}

const contextWith = (answer: BattleContext['answer'], finished: BattleContext['finished'], start = vi.fn(async () => START)): BattleContext => ({
  stage,
  monster: monsterForLevel(stage.level),
  messages: () => en,
  pick,
  heroName: () => 'Hang',
  start,
  answer,
  finished,
  celebrate: () => undefined,
});

describe('the battle script', () => {
  it('sends the choice of the option picked, and shows the totals as soon as the server ends the run', async () => {
    const answer = fakeServer();
    const finished = vi.fn();
    const lines: string[] = [];

    await runBattle(viewPickingRight(lines), contextWith(answer, finished));

    expect(answer).toHaveBeenNthCalledWith(1, 'run-1', { questionId: 'q-1', choice: 0 });
    expect(answer).toHaveBeenNthCalledWith(2, 'run-1', { questionId: 'q-2', choice: 0 });
    expect(finished).toHaveBeenCalledWith(expect.objectContaining({ firstWin: true, progress: PROGRESS }));
    expect(lines.at(-1)).toBe(en.reward('Hang', 20, 10));
  });

  it('says the fight cannot go on when the server cannot be reached, then closes', async () => {
    const close = vi.fn();
    const lines: string[] = [];
    const view = { ...viewPickingRight(lines), choose: async () => 0, close };
    const failing = vi.fn(async (): Promise<BattleStart> => {
      throw new Error('network');
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await runBattle(view, contextWith(fakeServer(), vi.fn(), failing));

    expect(lines).toContain(en.serverError);
    expect(close).toHaveBeenCalled();
  });
});
