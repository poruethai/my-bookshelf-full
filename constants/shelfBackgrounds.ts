import type { TranslationKey } from '@/i18n';

export interface ShelfBackground {
  labelKey: TranslationKey;
  /** Back-panel colour behind the books */
  color: string;
  /** Text colour for the shelf name and counts on this background */
  text: string;
  textMuted: string;
  /** Name plaque fill and border */
  plaque: string;
  plaqueBorder: string;
}

const LIGHT_TEXT = { text: '#FBF7F0', textMuted: '#E6CBA4', plaque: 'rgba(251,247,240,0.1)', plaqueBorder: 'rgba(251,247,240,0.18)' };
const DARK_TEXT = { text: '#2E2119', textMuted: '#6B4A2F', plaque: 'rgba(46,33,25,0.08)', plaqueBorder: 'rgba(46,33,25,0.18)' };

/** Shelf back-panel colours: warm and muted. Keys are stored in the database: never rename an existing key. */
export const SHELF_BACKGROUNDS = {
  walnut: { labelKey: 'bg.walnut', color: '#43301F', ...LIGHT_TEXT },
  espresso: { labelKey: 'bg.espresso', color: '#2A1D14', ...LIGHT_TEXT },
  cream: { labelKey: 'bg.cream', color: '#F1E7D6', ...DARK_TEXT },
  linen: { labelKey: 'bg.linen', color: '#DCCBB0', ...DARK_TEXT },
  terracotta: { labelKey: 'bg.terracotta', color: '#9C5B44', ...LIGHT_TEXT },
  burgundy: { labelKey: 'bg.burgundy', color: '#5C2A2C', ...LIGHT_TEXT },
  sage: { labelKey: 'bg.sage', color: '#A3AD8F', ...DARK_TEXT },
  forest: { labelKey: 'bg.forest', color: '#3A4636', ...LIGHT_TEXT },
  slate: { labelKey: 'bg.slate', color: '#3E4652', ...LIGHT_TEXT },
} as const satisfies Record<string, ShelfBackground>;

export type ShelfBackgroundKey = keyof typeof SHELF_BACKGROUNDS;

export const SHELF_BACKGROUND_KEYS = Object.keys(SHELF_BACKGROUNDS) as ShelfBackgroundKey[];

export const DEFAULT_SHELF_BACKGROUND: ShelfBackgroundKey = 'walnut';

export function isShelfBackgroundKey(value: string | null | undefined): value is ShelfBackgroundKey {
  return !!value && value in SHELF_BACKGROUNDS;
}

export function shelfBackgroundFor(key: string | null): ShelfBackground {
  return isShelfBackgroundKey(key) ? SHELF_BACKGROUNDS[key] : SHELF_BACKGROUNDS[DEFAULT_SHELF_BACKGROUND];
}
