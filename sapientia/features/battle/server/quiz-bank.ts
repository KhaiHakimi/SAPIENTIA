import 'server-only';
import type { QuizQuestion, QuizStage } from '../interfaces/quiz.interface';
import { ENGLISH_QUESTIONS } from './quiz/english.quiz';
import { MALAY_QUESTIONS } from './quiz/malay.quiz';
import { MATH_QUESTIONS } from './quiz/math.quiz';
import { SCIENCE_QUESTIONS } from './quiz/science.quiz';

/**
 * The sample Year 4 question bank: three questions per chapter per level. No teacher has reviewed them. Server-only, so no answer
 * reaches the browser before the pupil has given theirs; the chapters themselves are in data/quiz-chapters.ts.
 */
export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [...MALAY_QUESTIONS, ...ENGLISH_QUESTIONS, ...MATH_QUESTIONS, ...SCIENCE_QUESTIONS];

const BY_ID = new Map(QUIZ_QUESTIONS.map((question) => [question.id, question]));

export const questionById = (id: string): QuizQuestion | undefined => BY_ID.get(id);

export const questionsFor = (stage: QuizStage): QuizQuestion[] =>
  QUIZ_QUESTIONS.filter((question) => question.chapter === stage.chapter.id && question.level === stage.level);
