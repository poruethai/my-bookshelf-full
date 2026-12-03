import type { CropRect, ImageTarget } from '@/types/image';

/**
 * Extension point for automatic book-spine detection.
 * Version 1 ships no AI model: the default detector only proposes a sensible
 * starting crop. A future on-device detector can implement the same interface
 * and be swapped in via `setSpineDetector` without touching the editor UI.
 */
export interface SpineDetector {
  readonly name: string;
  suggestCrop(input: { uri: string; width: number; height: number; target: ImageTarget }): Promise<CropRect | null>;
}

export const heuristicDetector: SpineDetector = {
  name: 'heuristic',
  async suggestCrop({ width, height, target }) {
    if (target === 'cover') {
      return insetRect(width, height, 0.04);
    }
    // A spine is tall and narrow. In a portrait photo of one spine, propose a centred
    // vertical strip; in a landscape photo assume the spine lies sideways.
    if (height >= width) {
      const w = Math.max(1, Math.round(width * 0.3));
      const h = Math.max(1, Math.round(height * 0.9));
      return { originX: Math.round((width - w) / 2), originY: Math.round((height - h) / 2), width: w, height: h };
    }
    const w = Math.max(1, Math.round(width * 0.9));
    const h = Math.max(1, Math.round(height * 0.3));
    return { originX: Math.round((width - w) / 2), originY: Math.round((height - h) / 2), width: w, height: h };
  },
};

function insetRect(width: number, height: number, ratio: number): CropRect {
  const dx = Math.round(width * ratio);
  const dy = Math.round(height * ratio);
  return { originX: dx, originY: dy, width: Math.max(1, width - dx * 2), height: Math.max(1, height - dy * 2) };
}

let activeDetector: SpineDetector = heuristicDetector;

export function setSpineDetector(detector: SpineDetector): void {
  activeDetector = detector;
}

export function getSpineDetector(): SpineDetector {
  return activeDetector;
}
