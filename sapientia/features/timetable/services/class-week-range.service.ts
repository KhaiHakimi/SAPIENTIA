import { daysBetween, mondayOf } from '@/shared/services/school-clock.service';
import { CLASS_WEEK_MAX_OFFSET } from '../constants/timetable.constants';

/** Whole weeks from the week holding today to the week holding a day (YYYY-MM-DD); negative for earlier weeks. */
export const weekOffset = (today: string, day: string): number => Math.round(daysBetween(mondayOf(today), mondayOf(day)) / 7);

/** True when a week this many weeks from now can be shown (see CLASS_WEEK_MAX_OFFSET). */
export const isWeekInRange = (offset: number): boolean => Math.abs(offset) <= CLASS_WEEK_MAX_OFFSET;
