'use client';

import { useEffect } from 'react';
import { usePupilProgress } from '@/features/pupil-progress/hooks/usePupilProgress';

/** Applies the worn skin and card frame to <html data-skin / data-frame>; globals.css turns those into colours and scenes. */
export function AppearanceSync() {
  const { skin, frame } = usePupilProgress().shop.equipped;
  useEffect(() => {
    document.documentElement.dataset.skin = skin;
    document.documentElement.dataset.frame = frame;
  }, [skin, frame]);
  return null;
}
