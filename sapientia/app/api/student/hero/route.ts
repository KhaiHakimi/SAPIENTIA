import { saveHeroSchema } from '@/features/pahlawan/schemas/pahlawan.schemas';
import { saveHero } from '@/features/pahlawan/server/pahlawan.service';
import { requireStudent } from '@/features/students/server/current-student.service';
import { readJson, withApi } from '@/shared/server/api-handler';
import { appClock } from '@/shared/server/clock.service';

/** PUT /api/student/hero { name, outfit }: saves the pupil's pahlawan and returns their progress. Pupils only. */
export const PUT = withApi(async (request) => {
  const student = await requireStudent(request, appClock());
  const hero = await readJson(request, saveHeroSchema);
  return Response.json(await saveHero(student, hero, appClock()));
});
