import type { ReadingSession, ReadingSessionInput } from '@/types/book';
import type { MonthlyPages, RecentSession } from '@/types/statistics';
import type { Db } from '../types';
import { mapSession, type ReadingSessionRow } from './rows';

export const sessionRepository = {
  async listForBook(db: Db, bookId: number): Promise<ReadingSession[]> {
    const rows = await db.getAllAsync<ReadingSessionRow>(
      'SELECT * FROM reading_sessions WHERE book_id = ? ORDER BY started_at DESC, id DESC',
      [bookId],
    );
    return rows.map(mapSession);
  },

  async insert(db: Db, input: ReadingSessionInput): Promise<number> {
    const result = await db.runAsync(
      'INSERT INTO reading_sessions (book_id, start_page, end_page, started_at, ended_at) VALUES (?, ?, ?, ?, ?)',
      [input.bookId, input.startPage, input.endPage, input.startedAt, input.endedAt],
    );
    return result.lastInsertRowId;
  },

  async delete(db: Db, id: number): Promise<void> {
    await db.runAsync('DELETE FROM reading_sessions WHERE id = ?', [id]);
  },

  async totalPagesRead(db: Db): Promise<number> {
    const row = await db.getFirstAsync<{ n: number | null }>(
      'SELECT SUM(end_page - start_page) AS n FROM reading_sessions',
    );
    return row?.n ?? 0;
  },

  async monthlyPages(db: Db, sinceIso: string): Promise<MonthlyPages[]> {
    return db.getAllAsync<MonthlyPages>(
      `SELECT substr(started_at, 1, 7) AS month, SUM(end_page - start_page) AS pages
       FROM reading_sessions WHERE started_at >= ? GROUP BY month ORDER BY month ASC`,
      [sinceIso],
    );
  },

  async recent(db: Db, limit: number): Promise<RecentSession[]> {
    const rows = await db.getAllAsync<ReadingSessionRow & { book_title: string }>(
      `SELECT rs.*, b.title AS book_title FROM reading_sessions rs
       JOIN books b ON b.id = rs.book_id
       ORDER BY rs.started_at DESC, rs.id DESC LIMIT ?`,
      [limit],
    );
    return rows.map((row) => ({ ...mapSession(row), bookTitle: row.book_title }));
  },
};
