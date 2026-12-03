/**
 * Pure geometry for drag-to-reorder on the bookshelf.
 * Functions are worklets so they can run on the UI thread during a drag,
 * and plain functions everywhere else (tests, JS thread).
 */

/** One plank row of books, measured in window coordinates when a drag starts. */
export interface DropRow {
  shelfId: number;
  /** Order of the row on screen (shelf order, then row order) */
  order: number;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Left padding before the first book */
  padding: number;
  gap: number;
  /** Books in this row, left to right */
  ids: number[];
  widths: number[];
}

export interface DropTarget {
  shelfId: number;
  /** Position on the shelf, counted without the dragged book */
  index: number;
  /** Where to draw the insertion marker, in window coordinates */
  markerX: number;
  markerY: number;
  markerHeight: number;
}

/**
 * Which shelf and position a book dropped at (px, py) lands on.
 * `scrollDelta` is how far the list has scrolled since the rows were measured.
 */
export function findDropTarget(rows: DropRow[], px: number, py: number, draggedId: number, scrollDelta: number): DropTarget | null {
  'worklet';
  if (rows.length === 0) return null;

  // the row under the finger, or the nearest one vertically
  let best: DropRow | null = null;
  let bestDistance = Infinity;
  for (const row of rows) {
    const top = row.y - scrollDelta;
    const distance = py < top ? top - py : py > top + row.height ? py - top - row.height : 0;
    if (distance < bestDistance) {
      best = row;
      bestDistance = distance;
    }
  }
  if (!best) return null;
  const row = best;
  const top = row.y - scrollDelta;

  // books of the same shelf in earlier rows come first
  let before = 0;
  for (const other of rows) {
    if (other.shelfId !== row.shelfId || other.order >= row.order) continue;
    for (const id of other.ids) if (id !== draggedId) before++;
  }

  let local = 0;
  let markerX = row.x + row.padding;
  let cursor = row.x + row.padding;
  let placed = false;
  for (let i = 0; i < row.ids.length; i++) {
    const width = row.widths[i] ?? 0;
    const id = row.ids[i];
    if (id !== draggedId) {
      if (!placed && px < cursor + width / 2) {
        markerX = cursor - row.gap / 2;
        placed = true;
      }
      if (!placed) local++;
    }
    cursor += width + row.gap;
    if (!placed && id !== draggedId) markerX = cursor - row.gap / 2;
  }

  return { shelfId: row.shelfId, index: before + local, markerX, markerY: top, markerHeight: row.height };
}

/** The shelf's book order after putting `bookId` at `index` (index counted without the book itself). */
export function insertAt(ids: number[], bookId: number, index: number): number[] {
  const rest = ids.filter((id) => id !== bookId);
  const at = Math.max(0, Math.min(index, rest.length));
  return [...rest.slice(0, at), bookId, ...rest.slice(at)];
}
