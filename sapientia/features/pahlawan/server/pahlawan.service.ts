import 'server-only';
import type { PupilHero, PupilProgress } from '@/features/pupil-progress/interfaces/pupil-progress.interface';
import { lockPupil } from '@/features/pupil-progress/server/pupil-progress.repository';
import { getPupilProgress, updateBoardChoices, type ProgressPupil } from '@/features/pupil-progress/server/pupil-progress.service';
import type { Clock } from '@/shared/interfaces/clock.interface';
import { withTransaction } from '@/shared/server/database.service';

/** Saves the pupil's pahlawan name and outfit colours, so they follow the pupil to any device. */
export async function saveHero(pupil: ProgressPupil, hero: PupilHero, clock: Clock): Promise<PupilProgress> {
  return withTransaction(async (db) => {
    await lockPupil(db, pupil.schoolId, pupil.id);
    const progress = await getPupilProgress(db, pupil, clock);
    await updateBoardChoices(db, pupil, { hero }, progress.shop.owned, clock.now());
    return getPupilProgress(db, pupil, clock);
  });
}
