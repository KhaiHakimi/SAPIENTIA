import type { QuizChapter } from '../interfaces/quiz.interface';

/**
 * The sample Year 4 chapters, in lair order: Bahasa Melayu, English, Mathematics, Science. The titles are sample topics, not
 * checked against the syllabus. The questions and their answers are server-only (features/battle/server/quiz), so the browser
 * never holds an answer before it is given.
 */
export const QUIZ_CHAPTERS: readonly QuizChapter[] = [
  { id: 'bm-1', subject: 'bm', number: 1, title: { ms: 'Kosa Kata: Sinonim dan Antonim', en: 'Vocabulary: Synonyms and Antonyms' } },
  { id: 'bm-2', subject: 'bm', number: 2, title: { ms: 'Peribahasa', en: 'Proverbs' } },
  { id: 'bi-1', subject: 'bi', number: 1, title: { ms: 'Kata Kerja dan Kala', en: 'Verbs and Tenses' } },
  { id: 'bi-2', subject: 'bi', number: 2, title: { ms: 'Kata Nama dan Kata Ganti Nama', en: 'Nouns and Pronouns' } },
  { id: 'math-1', subject: 'math', number: 1, title: { ms: 'Nombor Bulat hingga 100 000', en: 'Whole Numbers up to 100 000' } },
  { id: 'math-2', subject: 'math', number: 2, title: { ms: 'Pecahan', en: 'Fractions' } },
  { id: 'sci-1', subject: 'sci', number: 1, title: { ms: 'Proses Hidup Manusia', en: 'Human Life Processes' } },
  { id: 'sci-2', subject: 'sci', number: 2, title: { ms: 'Tumbuhan', en: 'Plants' } },
];
