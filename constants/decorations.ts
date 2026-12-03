import type { TranslationKey } from '@/i18n';

export interface DecorationKindInfo {
  labelKey: TranslationKey;
  /** Size on the shelf in display pixels (books are 120–180 px tall) */
  width: number;
  height: number;
}

/** Built-in decorations. Keys are stored in the database: never rename an existing key. */
export const SHELF_DECORATIONS = {
  plant: { labelKey: 'deco.plant', width: 70, height: 110 },
  candle: { labelKey: 'deco.candle', width: 34, height: 82 },
  globe: { labelKey: 'deco.globe', width: 66, height: 80 },
  clock: { labelKey: 'deco.clock', width: 62, height: 72 },
  bookstack: { labelKey: 'deco.bookstack', width: 92, height: 58 },
  lamp: { labelKey: 'deco.lamp', width: 58, height: 130 },
  bookend: { labelKey: 'deco.bookend', width: 30, height: 100 },
  skull: { labelKey: 'deco.skull', width: 64, height: 52 },
  landscape: { labelKey: 'deco.landscape', width: 92, height: 68 },
  typewriter: { labelKey: 'deco.typewriter', width: 96, height: 66 },
  candelabra: { labelKey: 'deco.candelabra', width: 66, height: 112 },
  armillary: { labelKey: 'deco.armillary', width: 66, height: 112 },
  hourglass: { labelKey: 'deco.hourglass', width: 44, height: 66 },
  inkwell: { labelKey: 'deco.inkwell', width: 56, height: 96 },
  telescope: { labelKey: 'deco.telescope', width: 88, height: 80 },
  crow: { labelKey: 'deco.crow', width: 52, height: 76 },
  victorianclock: { labelKey: 'deco.victorianclock', width: 60, height: 82 },
} as const satisfies Record<string, DecorationKindInfo>;

export type DecorationKind = keyof typeof SHELF_DECORATIONS;

export const DECORATION_KINDS = Object.keys(SHELF_DECORATIONS) as DecorationKind[];

export function isDecorationKind(value: string): value is DecorationKind {
  return value in SHELF_DECORATIONS;
}

export function decorationInfo(kind: string): DecorationKindInfo {
  return isDecorationKind(kind) ? SHELF_DECORATIONS[kind] : SHELF_DECORATIONS.plant;
}
