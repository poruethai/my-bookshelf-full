import { colors, palette } from './colors';
import { bookshelfMetrics, radius, shadows, spacing } from './layout';
import { readingStatusColors } from './statusColors';
import { fontFamily, typography } from './typography';

export const theme = {
  colors,
  palette,
  typography,
  fontFamily,
  spacing,
  radius,
  shadows,
  bookshelf: bookshelfMetrics,
  status: readingStatusColors,
} as const;

export type Theme = typeof theme;
