import { SCHOOL_SUBJECTS } from '@/shared/data/school-subjects';
import type { Lang } from '@/shared/interfaces/localized-text.interface';

const KNOWN_SUBJECTS = new Map(
  Object.values(SCHOOL_SUBJECTS).flatMap((subject) => [
    [subject.name.ms.toLowerCase(), subject.name],
    [subject.name.en.toLowerCase(), subject.name],
  ]),
);

/**
 * A subject name as the school typed it, in the reader's language when it is one of the standard subjects (in either
 * language). Any other name is shown exactly as typed: the app cannot translate a school's own wording.
 */
export function subjectName(name: string, lang: Lang): string {
  return KNOWN_SUBJECTS.get(name.trim().toLowerCase())?.[lang] ?? name;
}
