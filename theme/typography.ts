import { Platform, type TextStyle } from 'react-native';

/**
 * System fonts only, so the app stays 100% offline with no font downloads.
 * Serif gives the "personal library" feel for titles; sans keeps body text legible.
 */
export const fontFamily = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
  sansMedium: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }),
} as const;

export type TypographyVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodyStrong'
  | 'caption'
  | 'label'
  | 'overline';

export const typography: Record<TypographyVariant, TextStyle> = {
  display: { fontFamily: fontFamily.serif, fontSize: 32, lineHeight: 40, fontWeight: '700' },
  title: { fontFamily: fontFamily.serif, fontSize: 26, lineHeight: 34, fontWeight: '700' },
  heading: { fontFamily: fontFamily.serif, fontSize: 20, lineHeight: 28, fontWeight: '600' },
  subheading: { fontFamily: fontFamily.sansMedium, fontSize: 16, lineHeight: 24, fontWeight: '600' },
  body: { fontFamily: fontFamily.sans, fontSize: 15, lineHeight: 23, fontWeight: '400' },
  bodyStrong: { fontFamily: fontFamily.sansMedium, fontSize: 15, lineHeight: 23, fontWeight: '600' },
  caption: { fontFamily: fontFamily.sans, fontSize: 13, lineHeight: 19, fontWeight: '400' },
  label: { fontFamily: fontFamily.sansMedium, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  overline: {
    fontFamily: fontFamily.sansMedium,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
};
