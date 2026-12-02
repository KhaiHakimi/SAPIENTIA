'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { usePupilProgress } from '@/features/pupil-progress/hooks/usePupilProgress';
import type { PupilHero, PupilProgress } from '@/features/pupil-progress/interfaces/pupil-progress.interface';
import { PUPIL_PROGRESS_KEY, saveHero } from '@/features/pupil-progress/services/pupil-progress.client';
import { useMessages } from '@/shared/i18n/useLanguage';
import { PAHLAWAN_NAME_SAVE_DELAY_MS } from '../constants/pahlawan.constants';
import { ORIGINAL_OUTFIT } from '../data/outfit-colours';
import { PAHLAWAN_MESSAGES } from '../i18n/pahlawan.messages';
import type { OutfitColourId, OutfitPart, PahlawanOutfit } from '../interfaces/outfit.interface';
import { cleanPahlawanName } from '../services/pahlawan-name.service';

export interface PahlawanApi {
  /** What the pupil typed; empty until they choose one. */
  name: string;
  /** The name to show in battle: the chosen name, or "Pahlawan" / "Warrior". */
  displayName: string;
  outfit: PahlawanOutfit;
  rename: (value: string) => void;
  setColour: (part: OutfitPart, colour: OutfitColourId) => void;
  /** Back to no name and the drawn colours. */
  reset: () => void;
}

/**
 * The pupil's pahlawan, kept on the server so it follows them to any device. Every change shows at once; the name is saved
 * once typing pauses (and when the dialog closes), and only the newest save's answer is kept, so a slow older reply cannot
 * undo a later choice. A failed save reloads what the server has.
 */
export function usePahlawan(): PahlawanApi {
  const { hero } = usePupilProgress();
  const queryClient = useQueryClient();
  const text = useMessages(PAHLAWAN_MESSAGES);
  const nameTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestSave = useRef(0);

  const show = (change: Partial<PupilHero>): PupilHero | null => {
    const progress = queryClient.getQueryData<PupilProgress>(PUPIL_PROGRESS_KEY);
    if (!progress) return null;
    const next = { ...progress.hero, ...change };
    queryClient.setQueryData<PupilProgress>(PUPIL_PROGRESS_KEY, { ...progress, hero: next });
    return next;
  };

  const send = (next: PupilHero) => {
    const save = (latestSave.current += 1);
    saveHero(next)
      .then((saved) => {
        if (save === latestSave.current) queryClient.setQueryData(PUPIL_PROGRESS_KEY, saved);
      })
      .catch((error: unknown) => {
        console.error('Could not save the pahlawan; reloading what the server has.', error);
        void queryClient.invalidateQueries({ queryKey: PUPIL_PROGRESS_KEY });
      });
  };

  const saveNameNow = () => {
    if (!nameTimer.current) return;
    clearTimeout(nameTimer.current);
    nameTimer.current = null;
    const current = queryClient.getQueryData<PupilProgress>(PUPIL_PROGRESS_KEY);
    if (current) send(current.hero);
  };

  // A name still waiting to be saved when the dialog closes is saved then, not dropped.
  useEffect(() => () => saveNameNow(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (update: Partial<PupilHero>) => {
    if (nameTimer.current) clearTimeout(nameTimer.current);
    nameTimer.current = null;
    const next = show(update);
    if (next) send(next);
  };

  return {
    name: hero.name,
    displayName: hero.name || text.defaultName,
    outfit: hero.outfit,
    rename: (value) => {
      show({ name: cleanPahlawanName(value) });
      if (nameTimer.current) clearTimeout(nameTimer.current);
      nameTimer.current = setTimeout(saveNameNow, PAHLAWAN_NAME_SAVE_DELAY_MS);
    },
    setColour: (part, colour) => change({ outfit: { ...hero.outfit, [part]: colour } }),
    reset: () => change({ name: '', outfit: ORIGINAL_OUTFIT }),
  };
}
