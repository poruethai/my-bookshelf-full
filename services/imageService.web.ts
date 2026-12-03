import * as ImagePicker from 'expo-image-picker';
import type { BookImageType } from '@/types/book';
import type { CropRect, DraftImage } from '@/types/image';
import { canvasToDraft, loadImage, makeCanvas } from './webCanvas';
import { cachedImageUrl, deleteImage, deletePrefix, getImage, putImage } from './webImageStore';

/**
 * Web version of the image service. Photos are edited with <canvas> and stored in
 * IndexedDB on the device. Same exports as imageService.ts.
 */
export const IMAGE_ROOT = 'books';

export const MAX_LONG_SIDE: Record<BookImageType, number> = { spine: 1600, cover: 1600 };

/** Only returns a URL once the photo has been loaded; use `useImageUri` in components. */
export function resolveImageUri(relativePath: string): string {
  return cachedImageUrl(relativePath) ?? '';
}

export async function getImageSize(uri: string): Promise<{ width: number; height: number }> {
  const image = await loadImage(uri);
  return { width: image.naturalWidth, height: image.naturalHeight };
}

/** Drafts are blob: URLs that the browser frees on reload, so there is nothing to clear. */
export function clearDrafts(): void {}

interface ProcessOptions {
  rotate?: number;
  crop?: CropRect;
  maxLongSide?: number;
  compress?: number;
}

export async function processImage(uri: string, source: { width: number; height: number }, options: ProcessOptions): Promise<DraftImage> {
  const image = await loadImage(uri);
  const naturalW = image.naturalWidth || source.width;
  const naturalH = image.naturalHeight || source.height;

  // 1. rotate (multiples of 90°)
  const turns = ((Math.round((options.rotate ?? 0) / 90) % 4) + 4) % 4;
  const rotatedW = turns % 2 === 1 ? naturalH : naturalW;
  const rotatedH = turns % 2 === 1 ? naturalW : naturalH;
  const rotated = makeCanvas(rotatedW, rotatedH);
  rotated.context.translate(rotatedW / 2, rotatedH / 2);
  rotated.context.rotate((turns * Math.PI) / 2);
  rotated.context.drawImage(image, -naturalW / 2, -naturalH / 2);

  // 2. crop
  const crop = options.crop ? clampCrop(options.crop, rotatedW, rotatedH) : { originX: 0, originY: 0, width: rotatedW, height: rotatedH };

  // 3. downsize
  let width = crop.width;
  let height = crop.height;
  if (options.maxLongSide && Math.max(width, height) > options.maxLongSide) {
    const scale = options.maxLongSide / Math.max(width, height);
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }
  const out = makeCanvas(width, height);
  out.context.drawImage(rotated.canvas, crop.originX, crop.originY, crop.width, crop.height, 0, 0, width, height);
  return canvasToDraft(out.canvas, options.compress ?? 0.9);
}

export function clampCrop(crop: CropRect, width: number, height: number): CropRect {
  const originX = Math.min(Math.max(0, Math.round(crop.originX)), width - 1);
  const originY = Math.min(Math.max(0, Math.round(crop.originY)), height - 1);
  return {
    originX,
    originY,
    width: Math.max(1, Math.min(Math.round(crop.width), width - originX)),
    height: Math.max(1, Math.min(Math.round(crop.height), height - originY)),
  };
}

export async function pickFromLibrary(): Promise<DraftImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 1 });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;
  // the browser may not report a size, so read it from the picture itself
  const size = asset.width && asset.height ? { width: asset.width, height: asset.height } : await getImageSize(asset.uri);
  return { uri: asset.uri, ...size };
}

export async function persistImage(bookId: number, type: BookImageType, draft: DraftImage): Promise<{ filePath: string }> {
  const filePath = `${IMAGE_ROOT}/${bookId}/${type}-${Date.now()}.jpg`;
  const blob = await (await fetch(draft.uri)).blob();
  await putImage(filePath, blob);
  return { filePath };
}

export function deleteImageFile(relativePath: string): void {
  deleteImage(relativePath).catch(() => undefined);
}

export function deleteBookImageFolder(bookId: number): void {
  deletePrefix(`${IMAGE_ROOT}/${bookId}/`).catch(() => undefined);
}

/** Web storage is asynchronous; callers that need certainty should use getImage(). */
export function imageFileExists(relativePath: string): boolean {
  return cachedImageUrl(relativePath) !== null;
}

/** Async existence check for web code. */
export async function imageExists(relativePath: string): Promise<boolean> {
  return (await getImage(relativePath)) !== null;
}
