import type { TranslationKey } from '@/i18n';
import type { ReadingStatus } from '@/types/book';

/** Translation key for a reading status label, e.g. `t(statusKey('reading'))`. */
export function statusKey(status: ReadingStatus): TranslationKey {
  return `status.${status}`;
}
