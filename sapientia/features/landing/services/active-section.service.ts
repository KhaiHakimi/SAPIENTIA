import type { SectionPosition } from '../interfaces/section-position.interface';

/**
 * Which section the reader is on: the last one, in page order, whose top has passed the reading line. Sections side by side
 * (a story and the sidebar) can share a top, so a later one wins only once it is lower on the page. At the very bottom the
 * last section wins, because short closing sections may never reach the line.
 */
export function pickActiveSection(sections: readonly SectionPosition[], readingLine: number, atBottom: boolean): string | null {
  if (sections.length === 0) return null;
  if (atBottom) return sections[sections.length - 1].id;
  let active = sections[0];
  for (const section of sections) {
    if (section.top <= readingLine && section.top > active.top) active = section;
  }
  return active.id;
}
