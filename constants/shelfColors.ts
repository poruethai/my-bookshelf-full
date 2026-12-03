import type { TranslationKey } from '@/i18n';

export interface WoodTone {
  labelKey: TranslationKey;
  plankTop: string;
  plankFront: string;
  plankEdge: string;
}

/** Shelf wood tones, light to dark. Keys are stored in the database: never rename an existing key. */
export const SHELF_WOOD_TONES = {
  birch: { labelKey: 'wood.birch', plankTop: '#F0E2CB', plankFront: '#DCC6A3', plankEdge: '#C2A77F' },
  'light-oak': { labelKey: 'wood.light-oak', plankTop: '#E6CBA4', plankFront: '#C9A57A', plankEdge: '#AD8659' },
  maple: { labelKey: 'wood.maple', plankTop: '#E8C48E', plankFront: '#CFA163', plankEdge: '#B0834A' },
  oak: { labelKey: 'wood.oak', plankTop: '#D8B48A', plankFront: '#B08558', plankEdge: '#94693F' },
  teak: { labelKey: 'wood.teak', plankTop: '#C99A62', plankFront: '#A87640', plankEdge: '#8A5D2E' },
  cherry: { labelKey: 'wood.cherry', plankTop: '#C08566', plankFront: '#9C5F42', plankEdge: '#7E4630' },
  walnut: { labelKey: 'wood.walnut', plankTop: '#A0764F', plankFront: '#7A5537', plankEdge: '#5E4029' },
  mahogany: { labelKey: 'wood.mahogany', plankTop: '#9A5A45', plankFront: '#74402F', plankEdge: '#592F22' },
  dark: { labelKey: 'wood.dark', plankTop: '#7A5A40', plankFront: '#56402D', plankEdge: '#3E2E20' },
  ebony: { labelKey: 'wood.ebony', plankTop: '#5A463A', plankFront: '#3B2E26', plankEdge: '#2A201A' },
} as const satisfies Record<string, WoodTone>;

export type ShelfColorKey = keyof typeof SHELF_WOOD_TONES;

export const SHELF_COLOR_KEYS = Object.keys(SHELF_WOOD_TONES) as ShelfColorKey[];

export function woodToneFor(color: string | null): WoodTone {
  return color && color in SHELF_WOOD_TONES ? SHELF_WOOD_TONES[color as ShelfColorKey] : SHELF_WOOD_TONES.oak;
}
