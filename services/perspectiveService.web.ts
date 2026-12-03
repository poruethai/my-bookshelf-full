import { translate } from '@/i18n';
import type { DraftImage } from '@/types/image';
import { homography, isValidQuad, outputSize, quadFromRect, type Quad } from './perspective';
import { canvasToDraft, loadImage, makeCanvas } from './webCanvas';

/**
 * Web version of the four-corner straightening: for every output pixel, find the
 * matching point inside the photo (inverse homography) and sample it bilinearly.
 */
export async function warpQuad(image: DraftImage, quad: Quad, maxLongSide: number): Promise<DraftImage> {
  if (!isValidQuad(quad)) throw new Error(translate('editor.quadInvalid'));

  const photo = await loadImage(image.uri);
  const sw = photo.naturalWidth;
  const sh = photo.naturalHeight;
  const source = makeCanvas(sw, sh);
  source.context.drawImage(photo, 0, 0);
  const src = source.context.getImageData(0, 0, sw, sh).data;

  const { width, height } = outputSize(quad, maxLongSide);
  const out = makeCanvas(width, height);
  const result = out.context.createImageData(width, height);
  const dst = result.data;

  // maps output pixels back onto the photo
  const m = homography(quadFromRect({ originX: 0, originY: 0, width, height }), quad);
  const px = (x: number, y: number, c: number) => src[(y * sw + x) * 4 + c] ?? 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      const w = m[6] * u + m[7] * v + m[8];
      const sx = Math.min(sw - 1.001, Math.max(0, (m[0] * u + m[1] * v + m[2]) / w - 0.5));
      const sy = Math.min(sh - 1.001, Math.max(0, (m[3] * u + m[4] * v + m[5]) / w - 0.5));
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const fx = sx - x0;
      const fy = sy - y0;
      const o = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const top = px(x0, y0, c) * (1 - fx) + px(x0 + 1, y0, c) * fx;
        const bottom = px(x0, y0 + 1, c) * (1 - fx) + px(x0 + 1, y0 + 1, c) * fx;
        dst[o + c] = top * (1 - fy) + bottom * fy;
      }
      dst[o + 3] = 255;
    }
  }
  out.context.putImageData(result, 0, 0);
  return canvasToDraft(out.canvas, 0.92);
}
