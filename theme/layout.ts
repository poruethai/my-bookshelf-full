import { Platform, type ViewStyle } from 'react-native';

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export type SpacingToken = keyof typeof spacing;

export const radius = {
  none: 0,
  xs: 2,
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;

function makeShadow(
  offsetY: number,
  blur: number,
  opacity: number,
  elevation: number,
  color = '#2E2119',
): ViewStyle {
  return Platform.select<ViewStyle>({
    android: { elevation, shadowColor: color },
    default: {
      shadowColor: color,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: blur,
    },
  });
}

export const shadows = {
  none: {} as ViewStyle,
  sm: makeShadow(1, 2, 0.12, 1),
  md: makeShadow(3, 6, 0.16, 4),
  lg: makeShadow(8, 16, 0.22, 10),
  /** Shadow cast by a book onto the shelf / neighbouring book */
  book: makeShadow(2, 3, 0.35, 3, '#140C06'),
  /** Shadow under a shelf plank */
  plank: makeShadow(6, 8, 0.45, 8, '#140C06'),
} as const;

export { bookshelfMetrics } from './bookshelfMetrics';
