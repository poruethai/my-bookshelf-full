import { bookshelfMetrics } from '@/theme/bookshelfMetrics';
import type { BookWithDetails } from '@/types/book';

export interface SpineSize {
  width: number;
  height: number;
}

/** Display pixels per centimetre for estimating a book's physical thickness. */
const PX_PER_CM = 8;
/** Typical paper thickness per page (cm) – used only when no spine photo exists. */
const CM_PER_PAGE = 0.006;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** A stable pseudo-random 0…1 from the book id so placeholder heights vary but never jump. */
function stableNoise(id: number): number {
  const x = Math.sin(id * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Size of a spine on the shelf.
 * - With a photo: keeps the photo's aspect ratio exactly. Thickness is estimated from the
 *   page count (or a default), height follows from the ratio and is clamped to the shelf.
 * - Without a photo: a placeholder with a believable size.
 */
export function computeSpineSize(book: Pick<BookWithDetails, 'id' | 'pageCount' | 'spine'>, scale = 1): SpineSize {
  const m = bookshelfMetrics;
  const thicknessFromPages =
    book.pageCount !== null ? clamp(book.pageCount * CM_PER_PAGE * PX_PER_CM, m.spineMinWidth, m.spineMaxWidth) : null;

  const spine = book.spine;
  if (spine?.width && spine.height && spine.width > 0 && spine.height > 0) {
    const ratio = spine.width / spine.height; // width / height of a standing spine
    let height = thicknessFromPages !== null ? thicknessFromPages / ratio : m.spineMaxHeight * 0.85;
    height = clamp(height, m.spineMinHeight, m.spineMaxHeight);
    let width = height * ratio;
    if (width > m.spineMaxWidth) {
      width = m.spineMaxWidth;
      height = width / ratio;
    } else if (width < m.spineMinWidth) {
      width = m.spineMinWidth;
      height = clamp(width / ratio, m.spineMinHeight, m.spineMaxHeight);
    }
    return { width: Math.round(width * scale), height: Math.round(height * scale) };
  }

  const noise = stableNoise(book.id);
  const height = m.spineMinHeight + (m.spineMaxHeight - m.spineMinHeight) * (0.45 + noise * 0.5);
  const width = thicknessFromPages ?? m.spineDefaultWidth + noise * 8;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export interface PlacedBook<T> {
  book: T;
  size: SpineSize;
}

/** Packs books left-to-right into rows that fit the shelf's inner width (like a real shelf). */
export function packIntoRows<T>(items: { book: T; size: SpineSize }[], innerWidth: number, gap: number): PlacedBook<T>[][] {
  const rows: PlacedBook<T>[][] = [];
  let current: PlacedBook<T>[] = [];
  let used = 0;
  for (const item of items) {
    const needed = item.size.width + (current.length ? gap : 0);
    if (current.length && used + needed > innerWidth) {
      rows.push(current);
      current = [];
      used = 0;
    }
    used += item.size.width + (current.length ? gap : 0);
    current.push(item);
  }
  if (current.length || rows.length === 0) rows.push(current);
  return rows;
}
