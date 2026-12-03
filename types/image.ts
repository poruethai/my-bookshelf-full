import type { BookImageType } from './book';

/** An image that has been edited but not yet saved into the book's folder. */
export interface DraftImage {
  uri: string;
  width: number;
  height: number;
}

/** Crop rectangle in source-image pixels. */
export interface CropRect {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export interface ImageAdjustments {
  /** -1 … 1, 0 = unchanged */
  brightness: number;
  /** -1 … 1, 0 = unchanged */
  contrast: number;
}

export type ImageTarget = BookImageType;
