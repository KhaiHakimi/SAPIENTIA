'use client';

import type { ReactNode } from 'react';
import { useMessages } from '@/shared/i18n/useLanguage';
import { usePupilProgressQuery } from '../hooks/usePupilProgress';
import { PUPIL_PROGRESS_MESSAGES } from '../i18n/pupil-progress.messages';
import styles from '../styles/PupilProgressGate.module.css';

/**
 * Shows the board once the pupil's progress has loaded, so no card ever shows numbers the server did not give. Nothing is shown
 * while it loads (as for the pupil's session); a failure says so instead of a half-empty board.
 */
export function PupilProgressGate({ children }: { children: ReactNode }) {
  const text = useMessages(PUPIL_PROGRESS_MESSAGES);
  const query = usePupilProgressQuery();
  if (query.data) return children;
  if (!query.isError) return null;
  return (
    <div className={styles.failed} role="alert">
      <p>{text.loadFailed}</p>
      <button type="button" className={styles.retry} onClick={() => void query.refetch()}>{text.retry}</button>
    </div>
  );
}
