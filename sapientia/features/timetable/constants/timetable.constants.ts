import type { IsoWeekday } from '@/features/delivery/interfaces/working-calendar.interface';

export const WEEKDAYS: readonly IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7];

export const SLOT_LABEL_MAX = 80;

/** A full week of 40-minute periods is about 60 rows; the cap only stops a runaway script. */
export const SLOTS_PER_TEACHER_MAX = 200;

/**
 * How many weeks either side of this one a class week can be asked for: about a school year back, and no further ahead than
 * the school calendar is loaded (CALENDAR_LOOKAHEAD_DAYS), so every week shown is checked against the holidays.
 */
export const CLASS_WEEK_MAX_OFFSET = 52;
