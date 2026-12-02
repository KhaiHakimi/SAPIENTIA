import { answerSchema, battleRunIdSchema } from '@/features/battle/schemas/battle.schemas';
import { answerBattle } from '@/features/battle/server/battle.service';
import { requireStudent } from '@/features/students/server/current-student.service';
import { NotFoundError } from '@/shared/server/app-errors';
import { readJson, withApi } from '@/shared/server/api-handler';
import { appClock } from '@/shared/server/clock.service';

/**
 * POST /api/student/battles/:id/answers { questionId, choice }: scores the answer to the question being asked in the pupil's
 * own open fight. 404 when the fight is not theirs or is over, 409 when that question is no longer the one being asked.
 */
export const POST = withApi(async (request, context: RouteContext<'/api/student/battles/[id]/answers'>) => {
  const student = await requireStudent(request, appClock());
  const id = battleRunIdSchema.safeParse((await context.params).id);
  if (!id.success) throw new NotFoundError();
  const answer = await readJson(request, answerSchema);
  return Response.json(await answerBattle(student, id.data, answer, appClock()));
});
