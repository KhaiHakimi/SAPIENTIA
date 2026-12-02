import type { MonsterLevel } from '@/features/characters';
import type { PupilProgress } from '@/features/pupil-progress/interfaces/pupil-progress.interface';
import type { LocalizedText, TextOrLocalized } from '@/shared/interfaces/localized-text.interface';
import type { AnswerOutcome, BattleRecord } from './battle-run.interface';

/** One option as the browser shows it. `choice` is what to send back; which one is right is not sent. */
export interface AskedOption {
  choice: number;
  text: TextOrLocalized;
}

/** A question as the browser sees it: the wording and its options in a new order, never the answer. */
export interface AskedQuestion {
  id: string;
  question: LocalizedText;
  options: readonly AskedOption[];
}

/** POST /api/student/battles { stageKey } */
export interface StartBattleRequest {
  stageKey: string;
}

/** Body of POST /api/student/battles: a new run and its first question. */
export interface BattleStart {
  runId: string;
  foeHp: number;
  foeMax: number;
  heroHp: number;
  heroMax: number;
  record: BattleRecord;
  question: AskedQuestion;
}

/** POST /api/student/battles/:id/answers { questionId, choice } */
export interface AnswerRequest {
  questionId: string;
  choice: number;
}

/** How a finished run ended, sent with the answer that ended it. */
export interface BattleFinish {
  record: BattleRecord;
  right: number;
  wrong: number;
  /** True on the pupil's first ever win at this level: the only win that pays. */
  firstWin: boolean;
  /** The level this win opened in the chapter, if any. */
  unlocked: MonsterLevel | null;
  /** The pupil's totals after the run, so the board updates without another request. */
  progress: PupilProgress;
}

/** Body of POST /api/student/battles/:id/answers. */
export interface AnswerResult {
  correct: boolean;
  /** The right option's `choice`, shown after a wrong answer. */
  rightChoice: number;
  why: LocalizedText;
  foeHp: number;
  heroHp: number;
  outcome: AnswerOutcome;
  /** The next question while the run goes on; null once it has ended. */
  next: AskedQuestion | null;
  finish: BattleFinish | null;
}
