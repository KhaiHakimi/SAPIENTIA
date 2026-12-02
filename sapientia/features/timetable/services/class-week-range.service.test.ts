import { describe, expect, it } from 'vitest';
import { CLASS_WEEK_MAX_OFFSET } from '../constants/timetable.constants';
import { isWeekInRange, weekOffset } from './class-week-range.service';

describe('class week range', () => {
  it('counts whole weeks between the weeks holding two days', () => {
    expect(weekOffset('2026-12-02', '2026-11-30')).toBe(0);
    expect(weekOffset('2026-12-02', '2026-12-06')).toBe(0);
    expect(weekOffset('2026-12-02', '2026-12-07')).toBe(1);
    expect(weekOffset('2026-12-02', '2026-11-29')).toBe(-1);
  });

  it('allows a year either side and nothing further', () => {
    expect(isWeekInRange(CLASS_WEEK_MAX_OFFSET)).toBe(true);
    expect(isWeekInRange(-CLASS_WEEK_MAX_OFFSET)).toBe(true);
    expect(isWeekInRange(CLASS_WEEK_MAX_OFFSET + 1)).toBe(false);
    expect(isWeekInRange(weekOffset('2026-12-02', '9999-12-31'))).toBe(false);
    expect(isWeekInRange(weekOffset('2026-12-02', '1900-01-01'))).toBe(false);
  });
});
