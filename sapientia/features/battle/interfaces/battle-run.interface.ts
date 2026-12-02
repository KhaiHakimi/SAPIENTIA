/**
 * One run through a level's questions, as the server keeps it. `queue` holds question ids, the one being asked first; a wrong
 * answer sends that question to the back.
 */
export interface BattleRun {
  queue: readonly string[];
  foeHp: number;
  foeMax: number;
  heroHp: number;
  right: number;
  wrong: number;
}

export type AnswerOutcome = 'next' | 'win' | 'lose';

/** Finished fights (won or lost) at one level of one chapter. */
export interface BattleRecord {
  attempts: number;
  wins: number;
}

/** Records keyed by stage, `<chapter id>:<level>` (see stageKey). */
export type BattleStats = Readonly<Record<string, BattleRecord>>;
