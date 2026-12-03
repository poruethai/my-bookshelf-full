import type { ShelfDecoration } from '@/types/book';
import { nowIso } from '../time';
import type { Db } from '../types';

interface DecorationRow {
  id: number;
  shelf_id: number;
  kind: string;
  sort_order: number;
}

const mapDecoration = (row: DecorationRow): ShelfDecoration => ({
  id: row.id,
  shelfId: row.shelf_id,
  kind: row.kind,
  sortOrder: row.sort_order,
});

/** Next free position on a shelf, counting books and decorations together. */
export async function nextShelfPosition(db: Db, shelfId: number): Promise<number> {
  const row = await db.getFirstAsync<{ m: number | null }>(
    `SELECT MAX(m) AS m FROM (
       SELECT MAX(sort_order) AS m FROM book_shelves WHERE shelf_id = ?
       UNION ALL
       SELECT MAX(sort_order) AS m FROM shelf_decorations WHERE shelf_id = ?
     )`,
    [shelfId, shelfId],
  );
  return (row?.m ?? -1) + 1;
}

export const decorationRepository = {
  async list(db: Db): Promise<ShelfDecoration[]> {
    const rows = await db.getAllAsync<DecorationRow>('SELECT * FROM shelf_decorations ORDER BY shelf_id, sort_order, id');
    return rows.map(mapDecoration);
  },

  async insert(db: Db, shelfId: number, kind: string): Promise<number> {
    const position = await nextShelfPosition(db, shelfId);
    const result = await db.runAsync(
      'INSERT INTO shelf_decorations (shelf_id, kind, sort_order, created_at) VALUES (?, ?, ?, ?)',
      [shelfId, kind, position, nowIso()],
    );
    return result.lastInsertRowId;
  },

  async delete(db: Db, id: number): Promise<void> {
    await db.runAsync('DELETE FROM shelf_decorations WHERE id = ?', [id]);
  },

  /** Puts a decoration at the end of a shelf (moving it if it was elsewhere). */
  async place(db: Db, id: number, shelfId: number): Promise<void> {
    const current = await db.getFirstAsync<{ shelf_id: number }>('SELECT shelf_id FROM shelf_decorations WHERE id = ?', [id]);
    if (!current || current.shelf_id === shelfId) return;
    const position = await nextShelfPosition(db, shelfId);
    await db.runAsync('UPDATE shelf_decorations SET shelf_id = ?, sort_order = ? WHERE id = ?', [shelfId, position, id]);
  },

  async idsOnShelf(db: Db, shelfId: number): Promise<number[]> {
    const rows = await db.getAllAsync<{ id: number }>('SELECT id FROM shelf_decorations WHERE shelf_id = ? ORDER BY sort_order, id', [shelfId]);
    return rows.map((r) => r.id);
  },
};

/**
 * Everything on a shelf in display order, as shelf-item ids
 * (books: their id, decorations: minus their id).
 */
export async function shelfItemIds(db: Db, shelfId: number): Promise<number[]> {
  const rows = await db.getAllAsync<{ item: number }>(
    `SELECT item FROM (
       SELECT book_id AS item, sort_order, 0 AS kind, id FROM book_shelves WHERE shelf_id = ?
       UNION ALL
       SELECT -id AS item, sort_order, 1 AS kind, id FROM shelf_decorations WHERE shelf_id = ?
     ) ORDER BY sort_order, kind, id`,
    [shelfId, shelfId],
  );
  return rows.map((r) => r.item);
}

/** Writes positions 0…n for books and decorations on a shelf. */
export async function setShelfItemOrder(db: Db, shelfId: number, itemIds: number[]): Promise<void> {
  for (const [index, item] of itemIds.entries()) {
    if (item > 0) {
      await db.runAsync('UPDATE book_shelves SET sort_order = ? WHERE shelf_id = ? AND book_id = ?', [index, shelfId, item]);
    } else {
      await db.runAsync('UPDATE shelf_decorations SET sort_order = ? WHERE shelf_id = ? AND id = ?', [index, shelfId, -item]);
    }
  }
}
