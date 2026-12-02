import type { SchoolSubjectKey } from '@/shared/interfaces/school-subject.interface';

export interface Student {
  name: string;
  className: string;
  /** The school's time zone, for the board's "today" and "now". */
  timeZone: string;
}

/** How well the student is doing in one subject, 0 to 100. */
export interface SubjectMastery {
  subject: SchoolSubjectKey;
  percent: number;
}

/** Sample numbers the server does not keep yet. */
export interface ProgressBaseline {
  /** Days in a row before today. */
  streak: number;
}
