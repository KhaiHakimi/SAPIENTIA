import type { Lang } from '@/shared/interfaces/localized-text.interface';
import type { PupilProgressMessages } from './pupil-progress-messages.interface';

export const PUPIL_PROGRESS_MESSAGES: Record<Lang, PupilProgressMessages> = {
  ms: {
    loadFailed: 'Kemajuan anda tidak dapat dimuatkan. Semak sambungan dan cuba lagi.',
    retry: 'Cuba lagi',
  },
  en: {
    loadFailed: 'Your progress could not be loaded. Check the connection and try again.',
    retry: 'Try again',
  },
};
