import { describe, expect, it } from 'vitest';
import { pickActiveSection } from './active-section.service';

const sections = [
  { id: 'lead', top: 100 },
  { id: 'door', top: 100 },
  { id: 'new-here', top: 700 },
  { id: 'quest', top: 1400 },
];

describe('pickActiveSection', () => {
  it('keeps the first section when sections share a top', () => {
    expect(pickActiveSection(sections, 200, false)).toBe('lead');
  });

  it('picks the lowest section that has passed the reading line', () => {
    expect(pickActiveSection(sections, 800, false)).toBe('new-here');
    expect(pickActiveSection(sections, 1500, false)).toBe('quest');
  });

  it('falls back to the first section before any has reached the line', () => {
    expect(pickActiveSection(sections, 50, false)).toBe('lead');
  });

  it('picks the last section at the bottom of the page', () => {
    expect(pickActiveSection(sections, 200, true)).toBe('quest');
  });

  it('has no answer without sections', () => {
    expect(pickActiveSection([], 200, false)).toBeNull();
  });
});
