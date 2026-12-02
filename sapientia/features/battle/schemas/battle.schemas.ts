import { z } from 'zod';

/** POST /api/student/battles: which level of which chapter, as `<chapter id>:<level>`. */
export const startBattleSchema = z.strictObject({
  stageKey: z.string({ error: 'invalid_stage' }).regex(/^[a-z]+-[0-9]{1,2}:[1-4]$/, { error: 'invalid_stage' }),
});

/** POST /api/student/battles/:id/answers: the question being answered and the `choice` of the option picked. */
export const answerSchema = z.strictObject({
  questionId: z.string({ error: 'invalid_question' }).regex(/^[a-z]+-[0-9]{1,2}-[1-4]-[0-9]{1,3}$/, { error: 'invalid_question' }),
  choice: z.number({ error: 'invalid_choice' }).int({ error: 'invalid_choice' }).min(0, { error: 'invalid_choice' })
    .max(9, { error: 'invalid_choice' }),
});

export const battleRunIdSchema = z.uuid();
