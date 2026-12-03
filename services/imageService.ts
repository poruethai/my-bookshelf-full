import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'react-native';
import type { BookImageType } from '@/types/book';
import type { CropRect, DraftImage } from '@/types/image';

/** Root folder (inside the app's private document directory) for book photos. */
export const IMAGE_ROOT = 'books';
const DRAFT_DIR = 'drafts';

/** Maximum long side of saved images: enough for sharp display, small on disk. */
export const MAX_LONG_SIDE: Record<BookImageType, number> = { spine: 1600, cover: 1600 };

export function resolveImageUri(relativePath: string): string {
  return new File(Paths.document, relativePath).uri;
}

export function getImageSize(uri: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    Image.getSize(uri, (width, height) => resolve({ width, height }), reject);
  });
}

function draftDirectory(): Directory {
  const dir = new Directory(Paths.cache, DRAFT_DIR);
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

export function newDraftFile(extension = 'jpg'): File {
  return new File(draftDirectory(), `draft-${Date.now()}-${Math.round(Math.random() * 1e6)}.${extension}`);
}

/** Removes temporary edit files. Safe to call at start-up. */
export function clearDrafts(): void {
  try {
    const dir = new Directory(Paths.cache, DRAFT_DIR);
    if (dir.exists) dir.delete();
  } catch {
    // Temporary files only; ignore failures.
  }
}

interface ProcessOptions {
  rotate?: number;
  crop?: CropRect;
  maxLongSide?: number;
  compress?: number;
}

/** Rotates / crops / downsizes an image on-device and returns a new draft file. */
export async function processImage(uri: string, source: { width: number; height: number }, options: ProcessOptions): Promise<DraftImage> {
  const context = ImageManipulator.manipulate(uri);
  let width = source.width;
  let height = source.height;

  if (options.rotate && options.rotate % 360 !== 0) {
    context.rotate(options.rotate);
    if (Math.abs(options.rotate) % 180 === 90) [width, height] = [height, width];
  }
  if (options.crop) {
    const crop = clampCrop(options.crop, width, height);
    context.crop(crop);
    width = crop.width;
    height = crop.height;
  }
  if (options.maxLongSide) {
    const longSide = Math.max(width, height);
    if (longSide > options.maxLongSide) {
      const scale = options.maxLongSide / longSide;
      context.resize({ width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) });
    }
  }
  const ref = await context.renderAsync();
  const result = await ref.saveAsync({ format: SaveFormat.JPEG, compress: options.compress ?? 0.9 });
  return { uri: result.uri, width: result.width, height: result.height };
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

/** Opens the system photo picker. Modern iOS/Android pickers need no permission prompt. */
export async function pickFromLibrary(): Promise<DraftImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 1,
    exif: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;
  return { uri: asset.uri, width: asset.width, height: asset.height };
}

/** Copies a draft into the book's private folder and returns the stored relative path. */
export async function persistImage(bookId: number, type: BookImageType, draft: DraftImage): Promise<{ filePath: string }> {
  const dir = new Directory(Paths.document, IMAGE_ROOT, String(bookId));
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const name = `${type}-${Date.now()}.jpg`;
  const source = new File(draft.uri);
  const destination = new File(dir, name);
  source.copy(destination);
  return { filePath: `${IMAGE_ROOT}/${bookId}/${name}` };
}

export function deleteImageFile(relativePath: string): void {
  try {
    const file = new File(Paths.document, relativePath);
    if (file.exists) file.delete();
  } catch {
    // A missing file must not block the database operation.
  }
}

export function deleteBookImageFolder(bookId: number): void {
  try {
    const dir = new Directory(Paths.document, IMAGE_ROOT, String(bookId));
    if (dir.exists) dir.delete();
  } catch {
    // ignore
  }
}

export function imageFileExists(relativePath: string): boolean {
  try {
    return new File(Paths.document, relativePath).exists;
  } catch {
    return false;
  }
}
