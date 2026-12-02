import { getPupilProgress } from '@/features/pupil-progress/server/pupil-progress.service';
import { requireStudent } from '@/features/students/server/current-student.service';
import { withApi } from '@/shared/server/api-handler';
import { appClock } from '@/shared/server/clock.service';
import { getPool } from '@/shared/server/database.service';

/** GET /api/student/progress: the signed-in pupil's XP, coins, fight records, shop and pahlawan. Pupils only. */
export const GET = withApi(async (request) => {
  const student = await requireStudent(request, appClock());
  return Response.json(await getPupilProgress(getPool(), student, appClock()));
});
