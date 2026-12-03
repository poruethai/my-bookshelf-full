import type { BookNote } from '@/types/book';
import { nowIso } from '../time';
import type { Db } from '../types';
import { mapNote, type BookNoteRow } from './rows';

export const noteRepository = {
  async listForBook(db: Db, bookId: number): Promise<BookNote[]> {
    const rows = await db.getAllAsync<BookNoteRow>(
      'SELECT * FROM book_notes WHERE book_id = ? ORDER BY created_at DESC, id DESC',
      [bookId],
    );
    return rows.map(mapNote);
  },

  async insert(db: Db, bookId: number, content: string): Promise<number> {
    const now = nowIso();
    const result = await db.runAsync(
      'INSERT INTO book_notes (book_id, content, created_at, updated_at) VALUES (?, ?, ?, ?)',
      [bookId, content, now, now],
    );
    return result.lastInsertRowId;
  },

  async update(db: Db, id: number, content: string): Promise<void> {
    await db.runAsync('UPDATE book_notes SET content = ?, updated_at = ? WHERE id = ?', [content, nowIso(), id]);
  },

  async delete(db: Db, id: number): Promise<void> {
    await db.runAsync('DELETE FROM book_notes WHERE id = ?', [id]);
  },
};
