import type { ProgressBaseline, SubjectMastery } from '../interfaces/student.interface';

/**
 * Sample numbers only, the same for every pupil: the streak and subject mastery are not kept on the server yet. XP and coins
 * are (features/pupil-progress).
 */
export const SAMPLE_BASELINE: ProgressBaseline = { streak: 3 };

export const SAMPLE_MASTERY: readonly SubjectMastery[] = [
  { subject: 'math', percent: 72 },
  { subject: 'sci', percent: 58 },
  { subject: 'bm', percent: 85 },
  { subject: 'bi', percent: 64 },
];
