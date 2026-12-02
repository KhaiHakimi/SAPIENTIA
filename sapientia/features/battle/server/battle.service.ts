import 'server-only';
import { MONSTER_HIT } from '@/features/characters/constants/monster-hit.constants';
import { lockPupil } from '@/features/pupil-progress/server/pupil-progress.repository';
import { getPupilProgress, loadStageStats, type ProgressPupil } from '@/features/pupil-progress/server/pupil-progress.service';
import type { Clock } from '@/shared/interfaces/clock.interface';
import { ConflictError, NotFoundError, ValidationError } from '@/shared/server/app-errors';
import { withTransaction } from '@/shared/server/database.service';
import { HERO_HP } from '../constants/battle.constants';
import type { AnswerRequest, AnswerResult, AskedQuestion, BattleFinish, BattleStart } from '../interfaces/battle-api.interface';
import type { BattleRun } from '../interfaces/battle-run.interface';
import type { QuizQuestion } from '../interfaces/quiz.interface';
import { answerQuestion, orderKey, shuffled, startRun } from '../services/battle-run.service';
import { isUnlocked, recordFor, stageFromKey } from '../services/quiz-stage.service';
import {
  abandonActiveRuns, countEarlierWins, insertRun, lastQuestionOrder, lockActiveRun, saveRun,
} from './battle.repository';
import { questionById, questionsFor } from './quiz-bank';

/**
 * Quiz fights scored on the server (student board review): the browser is sent one question at a time without its answer, and
 * sends back the option picked. A win is recorded only after the server has seen every answer, and only a level's first win
 * pays XP and coins, so replaying a beaten level is practice.
 */

/** Starts a fight at a stage the pupil has unlocked, ending any fight they left open. */
export async function startBattle(pupil: ProgressPupil, key: string, clock: Clock): Promise<BattleStart> {
  const stage = stageFromKey(key);
  const questions = stage ? questionsFor(stage) : [];
  if (!stage || questions.length === 0) throw new NotFoundError();
  return withTransaction(async (db) => {
    await lockPupil(db, pupil.schoolId, pupil.id);
    const stats = await loadStageStats(db, pupil);
    if (!isUnlocked(stats, stage)) throw new ConflictError('Beat the level before this one first.', { stageKey: 'locked' });
    const now = clock.now();
    await abandonActiveRuns(db, pupil.schoolId, pupil.id, now);
    const previous = await lastQuestionOrder(db, pupil.schoolId, pupil.id, key);
    const run = startRun(questions.map((question) => question.id), previous ? orderKey(previous) : undefined);
    const runId = await insertRun(db, pupil.schoolId, pupil.id, key, run, now);
    return {
      runId,
      foeHp: run.foeHp,
      foeMax: run.foeMax,
      heroHp: run.heroHp,
      heroMax: HERO_HP,
      record: recordFor(stats, key),
      question: ask(run.queue[0]),
    };
  });
}

/** Scores the answer to the question being asked in one of the pupil's own open fights. */
export async function answerBattle(pupil: ProgressPupil, runId: string, answer: AnswerRequest, clock: Clock): Promise<AnswerResult> {
  return withTransaction(async (db) => {
    await lockPupil(db, pupil.schoolId, pupil.id);
    const row = await lockActiveRun(db, pupil.schoolId, pupil.id, runId);
    if (!row) throw new NotFoundError();
    // A repeated or stale answer (a double click, a retried request) must not be scored against the next question.
    if (row.queue[0] !== answer.questionId) throw new ConflictError('That question is no longer being asked.', { questionId: 'stale_question' });
    const question = questionById(answer.questionId);
    const stage = stageFromKey(row.stage_key);
    if (!question || !stage) throw new NotFoundError();
    if (answer.choice >= question.options.length) throw new ValidationError({ choice: 'invalid_choice' });

    const correct = answer.choice === question.answer;
    const before: BattleRun = {
      queue: row.queue, foeHp: row.foe_hp, foeMax: row.foe_max, heroHp: row.hero_hp, right: row.right_count, wrong: row.wrong_count,
    };
    const { run, outcome } = answerQuestion(before, correct, MONSTER_HIT[stage.level]);
    const now = clock.now();
    await saveRun(db, pupil.schoolId, row.id, run, outcome, now);

    let finish: BattleFinish | null = null;
    if (outcome !== 'next') {
      const firstWin = outcome === 'win' && (await countEarlierWins(db, pupil.schoolId, pupil.id, row.stage_key, row.id)) === 0;
      const progress = await getPupilProgress(db, pupil, clock);
      finish = {
        record: recordFor(progress.stages, row.stage_key),
        right: run.right,
        wrong: run.wrong,
        firstWin,
        unlocked: firstWin && stage.level < 4 ? ((stage.level + 1) as BattleFinish['unlocked']) : null,
        progress,
      };
    }
    return {
      correct,
      rightChoice: question.answer,
      why: question.why,
      foeHp: run.foeHp,
      heroHp: run.heroHp,
      outcome,
      next: outcome === 'next' ? ask(run.queue[0]) : null,
      finish,
    };
  });
}

/** A question as the browser may see it: its options in a new order each time it is asked, and no answer. */
function ask(questionId: string): AskedQuestion {
  const question = questionById(questionId) as QuizQuestion;
  return {
    id: question.id,
    question: question.question,
    options: shuffled(question.options.map((text, choice) => ({ choice, text }))),
  };
}
