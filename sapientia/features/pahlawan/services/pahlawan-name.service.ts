import { PAHLAWAN_NAME_MAX } from '../constants/pahlawan.constants';

/**
 * Names are shown in the battle and typed by the pupil, so keep them short plain text with no control characters or angle
 * brackets. The server applies it before saving; the dialog applies it as the pupil types.
 */
export function cleanPahlawanName(value: unknown): string {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .trim()
    .slice(0, PAHLAWAN_NAME_MAX);
}
