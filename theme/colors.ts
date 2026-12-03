/**
 * Raw palette for My Bookshelf.
 * Warm cream, light oak, walnut, muted beige and dark brown.
 * Use semantic tokens from `colors` in components, not the raw palette.
 */
export const palette = {
  cream50: '#FBF7F0',
  cream100: '#F5EEE2',
  cream200: '#EDE3D2',
  beige300: '#DDCDB3',
  beige400: '#C8B394',
  beige500: '#A9937A',

  oak200: '#E6CBA4',
  oak300: '#D8B48A',
  oak400: '#C79C6E',
  oak500: '#B08558',
  oak600: '#94693F',

  walnut500: '#7A5537',
  walnut600: '#6B4A2F',
  walnut700: '#563A24',
  walnut800: '#43301F',

  brown900: '#2E2119',
  brown950: '#1F1610',

  white: '#FFFFFF',
  black: '#000000',

  // Muted status accents (no saturated colors)
  sage: '#77845A',
  amber: '#B8823F',
  dustyRose: '#9C6B5E',
  slate: '#7C7A83',
  clay: '#A6584A',
} as const;

export type PaletteColor = keyof typeof palette;

export const colors = {
  // Surfaces
  background: palette.cream50,
  surface: palette.cream100,
  surfaceRaised: palette.white,
  surfaceSunken: palette.cream200,
  overlay: 'rgba(31, 22, 16, 0.45)',

  // Text
  text: palette.brown900,
  textSecondary: palette.walnut600,
  textMuted: palette.beige500,
  textOnDark: palette.cream50,
  textOnDarkMuted: palette.oak200,

  // Lines
  border: palette.beige300,
  borderStrong: palette.beige400,
  divider: palette.cream200,

  // Actions
  primary: palette.walnut600,
  primaryPressed: palette.walnut700,
  onPrimary: palette.cream50,
  accent: palette.oak400,
  accentSoft: palette.oak200,
  danger: palette.clay,
  success: palette.sage,

  // Navigation
  tabBar: palette.cream100,
  tabBarBorder: palette.beige300,
  tabActive: palette.walnut600,
  tabInactive: palette.beige500,

  // Wooden bookshelf (used by Phase 2+)
  wood: {
    backPanel: palette.walnut800,
    backPanelShade: palette.brown950,
    sidePanel: palette.walnut700,
    plankTop: palette.oak300,
    plankFront: palette.oak500,
    plankEdge: palette.oak600,
    plankShadow: 'rgba(20, 12, 6, 0.55)',
    grainLight: 'rgba(255, 240, 215, 0.12)',
    grainDark: 'rgba(60, 35, 15, 0.18)',
  },

  // Placeholder spine when the user has not photographed it yet
  spinePlaceholder: {
    background: palette.cream200,
    border: palette.beige400,
    icon: palette.beige500,
  },
} as const;

export type ThemeColors = typeof colors;
