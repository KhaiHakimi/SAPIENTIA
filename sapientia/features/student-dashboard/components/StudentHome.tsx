'use client';

import { ChoosePasswordPage } from '@/features/students/components/ChoosePasswordPage';
import { PupilProgressGate } from '@/features/pupil-progress/components/PupilProgressGate';
import { useCurrentStudent } from '@/features/students/hooks/useCurrentStudent';
import { PupilStoreProvider } from '@/shared/components/PupilStoreProvider';
import { StudentProgressProvider } from '../context/StudentProgressProvider';
import { SAMPLE_BASELINE } from '../data/sample-student';
import { StudentDashboard } from './StudentDashboard';

/**
 * The board for the signed-in pupil (from the server session). A pupil still on their slip's password chooses their own
 * first; without a session the hook sends the browser to /login. Homework and the timetable are the pupil's class's own (plan
 * Sprint 12); XP, coins, fight records, the shop and the pahlawan come from the server; the streak and mastery are still sample.
 */
export function StudentHome() {
  const { data } = useCurrentStudent();
  if (!data) return null;
  if (data.mustChangePassword) return <ChoosePasswordPage name={data.student.name} />;
  const { id, name, className, timeZone } = data.student;
  return (
    // Keyed by pupil, so a different pupil starts this visit's state afresh (quest ticks). The one thing this browser still
    // remembers, the profile photo, is kept apart by PupilStoreProvider under a key carrying the pupil's id.
    <PupilStoreProvider key={id} studentId={id}>
      <PupilProgressGate>
        <StudentProgressProvider student={{ name, className: className ?? '', timeZone }} baseline={SAMPLE_BASELINE}>
          <StudentDashboard />
        </StudentProgressProvider>
      </PupilProgressGate>
    </PupilStoreProvider>
  );
}
