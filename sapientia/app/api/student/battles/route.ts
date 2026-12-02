import { startBattleSchema } from '@/features/battle/schemas/battle.schemas';
import { startBattle } from '@/features/battle/server/battle.service';
import { requireStudent } from '@/features/students/server/current-student.service';
import { readJson, withApi } from '@/shared/server/api-handler';
import { appClock } from '@/shared/server/clock.service';

/**
 * POST /api/student/battles { stageKey }: starts a fight at an unlocked level and returns its first question (no answer).
 * 404 for an unknown stage, 409 for a locked one. Pupils only.
 */
export const POST = withApi(async (request) => {
  const student = await requireStudent(request, appClock());
  const { stageKey } = await readJson(request, startBattleSchema);
  return Response.json(await startBattle(student, stageKey, appClock()), { status: 201 });
});
