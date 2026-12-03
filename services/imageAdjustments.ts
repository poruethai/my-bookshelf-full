import type { ImageAdjustments } from '@/types/image';

export const NO_ADJUSTMENTS: ImageAdjustments = { brightness: 0, contrast: 0 };

export function hasAdjustments(adjustments: ImageAdjustments): boolean {
  return Math.abs(adjustments.brightness) > 0.001 || Math.abs(adjustments.contrast) > 0.001;
}

/**
 * 4x5 colour matrix (row-major, translation in 0–1 range as used by Skia)
 * for brightness and contrast. Contrast scales around mid-grey.
 */
export function adjustmentMatrix({ brightness, contrast }: ImageAdjustments): number[] {
  const scale = 1 + contrast;
  const translate = (1 - scale) / 2 + brightness * 0.5;
  return [
    scale, 0, 0, 0, translate,
    0, scale, 0, 0, translate,
    0, 0, scale, 0, translate,
    0, 0, 0, 1, 0,
  ];
}
