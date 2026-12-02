import type { MonsterLevel } from '@/features/characters';
import type { SchoolSubjectKey } from '@/shared/interfaces/school-subject.interface';
import { QUIZ_CHAPTERS } from '../data/quiz-chapters';
import type { BattleRecord, BattleStats } from '../interfaces/battle-run.interface';
import type { QuizChapter, QuizStage } from '../interfaces/quiz.interface';

/**
 * Chapters and levels. Within a chapter the levels open in order: Medium once Easy has been beaten, and so on, so the pupil
 * builds up from recall to problems in context before facing the hardest monster. The server applies the same rule before it
 * starts a fight, so a locked level cannot be fought by calling the API directly.
 */

export const QUIZ_LEVELS: readonly MonsterLevel[] = [1, 2, 3, 4];

/** The subjects that have quiz chapters, in lair order. */
export const QUIZ_SUBJECTS: readonly SchoolSubjectKey[] = [...new Set(QUIZ_CHAPTERS.map((chapter) => chapter.subject))];

export const chaptersFor = (subject: SchoolSubjectKey): QuizChapter[] => QUIZ_CHAPTERS.filter((chapter) => chapter.subject === subject);

/** Battle records are kept per stage under this key. */
export const stageKey = (stage: QuizStage): string => `${stage.chapter.id}:${stage.level}`;

/** The stage a key names, or null when the chapter or level does not exist. */
export function stageFromKey(key: string): QuizStage | null {
  const [chapterId, levelText] = key.split(':');
  const chapter = QUIZ_CHAPTERS.find((candidate) => candidate.id === chapterId);
  const level = Number(levelText) as MonsterLevel;
  return chapter && QUIZ_LEVELS.includes(level) ? { chapter, level } : null;
}

export const recordFor = (stats: BattleStats, key: string): BattleRecord => stats[key] ?? { attempts: 0, wins: 0 };

export const isBeaten = (stats: BattleStats, stage: QuizStage): boolean => recordFor(stats, stageKey(stage)).wins > 0;

export const isUnlocked = (stats: BattleStats, stage: QuizStage): boolean =>
  stage.level === 1 || isBeaten(stats, { chapter: stage.chapter, level: (stage.level - 1) as MonsterLevel });

export const levelsBeaten = (stats: BattleStats, chapter: QuizChapter): number =>
  QUIZ_LEVELS.filter((level) => isBeaten(stats, { chapter, level })).length;

/**
 * What to practise next in a subject: the lowest unbeaten level of the first chapter not yet cleared. Once every chapter is
 * cleared, the last chapter's Very Hard level, for revision. Null for a subject with no quiz chapters.
 */
export function nextStage(stats: BattleStats, subject: SchoolSubjectKey): QuizStage | null {
  const chapters = chaptersFor(subject);
  for (const chapter of chapters) {
    const level = QUIZ_LEVELS.find((candidate) => !isBeaten(stats, { chapter, level: candidate }));
    if (level) return { chapter, level };
  }
  const last = chapters.at(-1);
  return last ? { chapter: last, level: 4 } : null;
}
