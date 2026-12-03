import type { BookImage, BookImageType } from '@/types/book';
import { nowIso } from '../time';
import type { Db } from '../types';
import { mapBookImage, type BookImageRow } from './rows';

export const imageRepository = {
  async listForBook(db: Db, bookId: number): Promise<BookImage[]> {
    const rows = await db.getAllAsync<BookImageRow>('SELECT * FROM book_images WHERE book_id = ?', [bookId]);
    return rows.map(mapBookImage).filter((image): image is BookImage => image !== null);
  },

  async get(db: Db, bookId: number, type: BookImageType): Promise<BookImage | null> {
    const row = await db.getFirstAsync<BookImageRow>(
      'SELECT * FROM book_images WHERE book_id = ? AND image_type = ?',
      [bookId, type],
    );
    return row ? mapBookImage(row) : null;
  },

  /** Inserts or replaces the single image of a type for a book. */
  async upsert(
    db: Db,
    bookId: number,
    type: BookImageType,
    filePath: string,
    width: number | null,
    height: number | null,
  ): Promise<void> {
    await db.runAsync(
      `INSERT INTO book_images (book_id, image_type, file_path, width, height, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (book_id, image_type) DO UPDATE SET
         file_path = excluded.file_path, width = excluded.width, height = excluded.height, created_at = excluded.created_at`,
      [bookId, type, filePath, width, height, nowIso()],
    );
  },

  async delete(db: Db, bookId: number, type: BookImageType): Promise<void> {
    await db.runAsync('DELETE FROM book_images WHERE book_id = ? AND image_type = ?', [bookId, type]);
  },

  async listAllPaths(db: Db): Promise<string[]> {
    const rows = await db.getAllAsync<{ file_path: string }>('SELECT file_path FROM book_images');
    return rows.map((r) => r.file_path);
  },
};
