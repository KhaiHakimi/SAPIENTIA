'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import type { PupilProgress } from '../interfaces/pupil-progress.interface';
import { fetchPupilProgress, PUPIL_PROGRESS_KEY } from '../services/pupil-progress.client';

/** The progress query itself; PupilProgressGate uses it to wait for the first answer. */
export const usePupilProgressQuery = () => useQuery({ queryKey: PUPIL_PROGRESS_KEY, queryFn: fetchPupilProgress });

/** The signed-in pupil's progress. Only for components under <PupilProgressGate>, which renders them once it has loaded. */
export function usePupilProgress(): PupilProgress {
  const { data } = usePupilProgressQuery();
  if (!data) throw new Error('usePupilProgress must be used inside <PupilProgressGate>.');
  return data;
}

/** Puts the progress a change answered with into the cache, so every card shows it without another request. */
export function useSetPupilProgress(): (progress: PupilProgress) => void {
  const queryClient = useQueryClient();
  return useCallback((progress) => queryClient.setQueryData(PUPIL_PROGRESS_KEY, progress), [queryClient]);
}
