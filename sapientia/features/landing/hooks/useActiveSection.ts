'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { pickActiveSection } from '../services/active-section.service';

/** How far down the window, as a share of its height, a section must reach to count as the one being read. */
const READING_LINE = 0.3;

/** Input that means the reader is scrolling by hand, so a section chosen from the bar no longer holds. */
const HAND_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

export interface ActiveSection {
  active: string | null;
  /** Mark a section chosen from the bar until the reader scrolls by hand; the page may not be able to bring it to the top. */
  choose: (id: string) => void;
}

/** The section the reader is on, for the navigation bar. Measured at most once a frame while scrolling or resizing. */
export function useActiveSection(ids: readonly string[]): ActiveSection {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  const chosen = useRef<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (chosen.current) return;
      const sections = ids.flatMap((id) => {
        const node = document.getElementById(id);
        return node ? [{ id, top: node.getBoundingClientRect().top }] : [];
      });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(pickActiveSection(sections, window.innerHeight * READING_LINE, atBottom));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const release = () => {
      chosen.current = null;
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // The paper spins in with a transform, so positions read before it lands are wrong: measure again when it has.
    window.addEventListener('animationend', schedule);
    // Capture, so a click on a bar link (which chooses) is seen before it and does not undo its own choice.
    for (const type of HAND_SCROLL_EVENTS) window.addEventListener(type, release, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('animationend', schedule);
      for (const type of HAND_SCROLL_EVENTS) window.removeEventListener(type, release, { capture: true });
    };
  }, [ids]);

  const choose = useCallback((id: string) => {
    chosen.current = id;
    setActive(id);
  }, []);

  return { active, choose };
}
