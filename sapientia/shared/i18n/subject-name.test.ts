import { describe, expect, it } from 'vitest';
import { subjectName } from './subject-name';

describe('subjectName', () => {
  it('translates the standard subjects either way, whatever the case or spacing', () => {
    expect(subjectName('Matematik', 'en')).toBe('Mathematics');
    expect(subjectName(' bahasa inggeris ', 'en')).toBe('English');
    expect(subjectName('Science', 'ms')).toBe('Sains');
    expect(subjectName('Matematik', 'ms')).toBe('Matematik');
  });

  it("keeps a school's own subject names as typed", () => {
    expect(subjectName('Reka Bentuk dan Teknologi', 'en')).toBe('Reka Bentuk dan Teknologi');
  });
});
