import { describe, expect, it } from 'vitest';
import { QUIZ_CHAPTERS } from '../data/quiz-chapters';
import { QUIZ_LEVELS } from '../services/quiz-stage.service';
import { QUIZ_QUESTIONS, questionById, questionsFor } from './quiz-bank';

describe('the question bank', () => {
  it('has questions at every level of every chapter', () => {
    for (const chapter of QUIZ_CHAPTERS) {
      for (const level of QUIZ_LEVELS) expect(questionsFor({ chapter, level }).length, `${chapter.id} level ${level}`).toBeGreaterThan(0);
    }
  });

  it('has unique ids in the shape the answer API accepts, known chapters and a right answer among the options', () => {
    const chapterIds = new Set(QUIZ_CHAPTERS.map((chapter) => chapter.id));
    expect(new Set(QUIZ_QUESTIONS.map((question) => question.id)).size).toBe(QUIZ_QUESTIONS.length);
    for (const question of QUIZ_QUESTIONS) {
      expect(question.id, question.id).toMatch(/^[a-z]+-[0-9]+-[1-4]-[0-9]+$/);
      expect(questionById(question.id)).toBe(question);
      expect(chapterIds.has(question.chapter), question.id).toBe(true);
      expect(question.options, question.id).toHaveLength(4);
      expect(question.answer >= 0 && question.answer < question.options.length, question.id).toBe(true);
    }
  });
});
