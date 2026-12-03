import type { ReadingStatus } from '@/types/book';
import { palette } from './colors';

export const readingStatusColors: Record<ReadingStatus, { fg: string; bg: string }> = {
  want_to_read: { fg: palette.walnut600, bg: palette.cream200 },
  reading: { fg: palette.amber, bg: '#F3E4CC' },
  completed: { fg: palette.sage, bg: '#E6E8D6' },
  on_hold: { fg: palette.slate, bg: '#E7E4E2' },
  dropped: { fg: palette.clay, bg: '#F1DFD9' },
};
