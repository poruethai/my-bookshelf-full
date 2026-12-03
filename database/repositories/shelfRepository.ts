import type { Shelf, ShelfWithCount } from '@/types/book';
import { nowIso } from '../time';
import type { Db } from '../types';
import { mapShelf, type ShelfRow } from './rows';

export const shelfRepository = {
  async list(db: Db): Promise<ShelfWithCount[]> {
    const rows = await db.getAllAsync<ShelfRow & { book_count: number }>(
      `SELECT s.*, (SELECT COUNT(*) FROM book_shelves bs WHERE bs.shelf_id = s.id) AS book_count
       FROM shelves s ORDER BY s.sort_order ASC, s.id ASC`,
    );
    return rows.map((row) => ({ ...mapShelf(row), bookCount: row.book_count }));
  },

  async getById(db: Db, id: number): Promise<Shelf | null> {
    const row = await db.getFirstAsync<ShelfRow>('SELECT * FROM shelves WHERE id = ?', [id]);
    return row ? mapShelf(row) : null;
  },

  async first(db: Db): Promise<Shelf | null> {
    const row = await db.getFirstAsync<ShelfRow>('SELECT * FROM shelves ORDER BY sort_order ASC, id ASC LIMIT 1');
    return row ? mapShelf(row) : null;
  },

  async insert(db: Db, name: string, color: string | null, background: string | null = null): Promise<number> {
    const max = await db.getFirstAsync<{ m: number | null }>('SELECT MAX(sort_order) AS m FROM shelves');
    const result = await db.runAsync(
      'INSERT INTO shelves (name, color, background, sort_order, created_at) VALUES (?, ?, ?, ?, ?)',
      [name, color, background, (max?.m ?? -1) + 1, nowIso()],
    );
    return result.lastInsertRowId;
  },

  async update(db: Db, id: number, name: string, color: string | null, background: string | null = null): Promise<void> {
    await db.runAsync('UPDATE shelves SET name = ?, color = ?, background = ? WHERE id = ?', [name, color, background, id]);
  },

  async delete(db: Db, id: number): Promise<void> {
    await db.runAsync('DELETE FROM shelves WHERE id = ?', [id]);
  },

  async setOrder(db: Db, orderedIds: number[]): Promise<void> {
    for (const [index, id] of orderedIds.entries()) {
      await db.runAsync('UPDATE shelves SET sort_order = ? WHERE id = ?', [index, id]);
    }
  },

  /** Places a book at the end of a shelf (moving it if it was elsewhere). */
  async placeBook(db: Db, bookId: number, shelfId: number): Promise<void> {
    const current = await db.getFirstAsync<{ shelf_id: number }>('SELECT shelf_id FROM book_shelves WHERE book_id = ?', [
      bookId,
    ]);
    if (current?.shelf_id === shelfId) return;
    const max = await db.getFirstAsync<{ m: number | null }>(
      'SELECT MAX(sort_order) AS m FROM book_shelves WHERE shelf_id = ?',
      [shelfId],
    );
    await db.runAsync(
      `INSERT INTO book_shelves (book_id, shelf_id, sort_order) VALUES (?, ?, ?)
       ON CONFLICT (book_id) DO UPDATE SET shelf_id = excluded.shelf_id, sort_order = excluded.sort_order`,
      [bookId, shelfId, (max?.m ?? -1) + 1],
    );
  },

  async bookIdsOnShelf(db: Db, shelfId: number): Promise<number[]> {
    const rows = await db.getAllAsync<{ book_id: number }>(
      'SELECT book_id FROM book_shelves WHERE shelf_id = ? ORDER BY sort_order ASC, id ASC',
      [shelfId],
    );
    return rows.map((r) => r.book_id);
  },

  async setBookOrder(db: Db, shelfId: number, orderedBookIds: number[]): Promise<void> {
    for (const [index, bookId] of orderedBookIds.entries()) {
      await db.runAsync('UPDATE book_shelves SET sort_order = ? WHERE shelf_id = ? AND book_id = ?', [
        index,
        shelfId,
        bookId,
      ]);
    }
  },
};
