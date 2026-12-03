import type { DraftImage, ImageAdjustments } from '@/types/image';
import { adjustmentMatrix, hasAdjustments } from './imageAdjustments';
import { canvasToDraft, loadImage, makeCanvas } from './webCanvas';

/** Applies the same colour matrix as the native Skia version, pixel by pixel on a canvas. */
export function applyMatrixToPixels(data: Uint8ClampedArray, adjustments: ImageAdjustments): void {
  const m = adjustmentMatrix(adjustments);
  const scale = m[0] ?? 1;
  const offset = (m[4] ?? 0) * 255;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = (data[i] ?? 0) * scale + offset;
    data[i + 1] = (data[i + 1] ?? 0) * scale + offset;
    data[i + 2] = (data[i + 2] ?? 0) * scale + offset;
  }
}

/** Renders the photo (optionally smaller) with brightness/contrast applied. */
export async function renderAdjusted(uri: string, adjustments: ImageAdjustments, maxLongSide?: number): Promise<DraftImage> {
  const image = await loadImage(uri);
  let width = image.naturalWidth;
  let height = image.naturalHeight;
  if (maxLongSide && Math.max(width, height) > maxLongSide) {
    const scale = maxLongSide / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }
  const { canvas, context } = makeCanvas(width, height);
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  applyMatrixToPixels(pixels.data, adjustments);
  context.putImageData(pixels, 0, 0);
  return canvasToDraft(canvas, 0.92);
}

export async function applyAdjustments(image: DraftImage, adjustments: ImageAdjustments): Promise<DraftImage> {
  if (!hasAdjustments(adjustments)) return image;
  return renderAdjusted(image.uri, adjustments);
}
