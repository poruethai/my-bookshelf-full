import { translate } from '@/i18n';
import type { Book, BookInput, BookQuery, BookWithDetails, ReadingStatus } from '@/types/book';
import { nowIso } from '../time';
import type { Db } from '../types';
import { mapBook, mapBookImage, type BookImageRow, type BookRow } from './rows';

interface BookDetailsRow extends BookRow {
  shelf_id: number | null;
  shelf_name: string | null;
  shelf_sort_order: number | null;
  last_page_read: number | null;
}

const DETAILS_SELECT = `
  SELECT b.*,
         bs.shelf_id AS shelf_id,
         s.name AS shelf_name,
         bs.sort_order AS shelf_sort_order,
         (SELECT MAX(rs.end_page) FROM reading_sessions rs WHERE rs.book_id = b.id) AS last_page_read
  FROM books b
  LEFT JOIN book_shelves bs ON bs.book_id = b.id
  LEFT JOIN shelves s ON s.id = bs.shelf_id
`;

async function attachDetails(db: Db, rows: BookDetailsRow[]): Promise<BookWithDetails[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => '?').join(',');
  const imageRows = await db.getAllAsync<BookImageRow>(
    `SELECT * FROM book_images WHERE book_id IN (${placeholders})`,
    ids,
  );
  const byBook = new Map<number, { cover: BookWithDetails['cover']; spine: BookWithDetails['spine'] }>();
  for (const imageRow of imageRows) {
    const image = mapBookImage(imageRow);
    if (!image) continue;
    const entry = byBook.get(image.bookId) ?? { cover: null, spine: null };
    entry[image.imageType] = image;
    byBook.set(image.bookId, entry);
  }
  return rows.map((row) => {
    const images = byBook.get(row.id);
    return {
      ...mapBook(row),
      cover: images?.cover ?? null,
      spine: images?.spine ?? null,
      shelfId: row.shelf_id,
      shelfName: row.shelf_name,
      shelfSortOrder: row.shelf_sort_order ?? 0,
      lastPageRead: row.last_page_read ?? 0,
    };
  });
}

const SORT_SQL: Record<NonNullable<BookQuery['sort']>, string> = {
  title: 'b.title COLLATE NOCASE ASC, b.id ASC',
  author: 'b.author COLLATE NOCASE ASC, b.title COLLATE NOCASE ASC',
  created_at: 'b.created_at DESC, b.id DESC',
};

export const bookRepository = {
  async list(db: Db, query: BookQuery = {}): Promise<BookWithDetails[]> {
    const where: string[] = [];
    const params: (string | number)[] = [];
    const search = query.search?.trim();
    if (search) {
      where.push(
        "(b.title LIKE ? ESCAPE '\\' OR b.author LIKE ? ESCAPE '\\' OR IFNULL(b.isbn, '') LIKE ? ESCAPE '\\' OR IFNULL(b.publisher, '') LIKE ? ESCAPE '\\' OR IFNULL(b.category, '') LIKE ? ESCAPE '\\')",
      );
      const like = `%${search.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
      params.push(like, like, like, like, like);
    }
    if (query.status) {
      where.push('b.status = ?');
      params.push(query.status);
    }
    if (query.shelfId != null) {
      where.push('bs.shelf_id = ?');
      params.push(query.shelfId);
    }
    const sql = `${DETAILS_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${SORT_SQL[query.sort ?? 'created_at']}`;
    const rows = await db.getAllAsync<BookDetailsRow>(sql, params);
    return attachDetails(db, rows);
  },

  /** Books on shelves, ordered for the virtual bookshelf. */
  async listForShelves(db: Db): Promise<BookWithDetails[]> {
    const rows = await db.getAllAsync<BookDetailsRow>(
      `${DETAILS_SELECT} ORDER BY bs.shelf_id ASC, bs.sort_order ASC, b.id ASC`,
    );
    return attachDetails(db, rows);
  },

  async getById(db: Db, id: number): Promise<BookWithDetails | null> {
    const rows = await db.getAllAsync<BookDetailsRow>(`${DETAILS_SELECT} WHERE b.id = ?`, [id]);
    const [book] = await attachDetails(db, rows);
    return book ?? null;
  },

  async insert(db: Db, input: BookInput): Promise<number> {
    const now = nowIso();
    const result = await db.runAsync(
      `INSERT INTO books (title, author, isbn, publisher, page_count, category, description, status, rating, finished_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title,
        input.author,
        input.isbn,
        input.publisher,
        input.pageCount,
        input.category,
        input.description,
        input.status,
        input.rating,
        input.status === 'completed' ? now : null,
        input.createdAt,
        now,
      ],
    );
    return result.lastInsertRowId;
  },

  async update(db: Db, id: number, input: BookInput): Promise<void> {
    const existing = await db.getFirstAsync<BookRow>('SELECT * FROM books WHERE id = ?', [id]);
    if (!existing) throw new Error(translate('error.bookNotFound'));
    const finishedAt = resolveFinishedAt(existing.status, existing.finished_at, input.status);
    await db.runAsync(
      `UPDATE books SET title = ?, author = ?, isbn = ?, publisher = ?, page_count = ?, category = ?, description = ?,
         status = ?, rating = ?, finished_at = ?, created_at = ?, updated_at = ? WHERE id = ?`,
      [
        input.title,
        input.author,
        input.isbn,
        input.publisher,
        input.pageCount,
        input.category,
        input.description,
        input.status,
        input.rating,
        finishedAt,
        input.createdAt,
        nowIso(),
        id,
      ],
    );
  },

  async updateStatus(db: Db, id: number, status: ReadingStatus): Promise<void> {
    const existing = await db.getFirstAsync<BookRow>('SELECT * FROM books WHERE id = ?', [id]);
    if (!existing) throw new Error(translate('error.bookNotFound'));
    const finishedAt = resolveFinishedAt(existing.status, existing.finished_at, status);
    await db.runAsync('UPDATE books SET status = ?, finished_at = ?, updated_at = ? WHERE id = ?', [
      status,
      finishedAt,
      nowIso(),
      id,
    ]);
  },

  async updateRating(db: Db, id: number, rating: number | null): Promise<void> {
    await db.runAsync('UPDATE books SET rating = ?, updated_at = ? WHERE id = ?', [rating, nowIso(), id]);
  },

  async delete(db: Db, id: number): Promise<void> {
    await db.runAsync('DELETE FROM books WHERE id = ?', [id]);
  },

  async count(db: Db): Promise<number> {
    const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM books');
    return row?.n ?? 0;
  },

  async getRaw(db: Db, id: number): Promise<Book | null> {
    const row = await db.getFirstAsync<BookRow>('SELECT * FROM books WHERE id = ?', [id]);
    return row ? mapBook(row) : null;
  },
};

function resolveFinishedAt(previous: string, previousFinishedAt: string | null, next: ReadingStatus): string | null {
  if (next !== 'completed') return null;
  if (previous === 'completed' && previousFinishedAt) return previousFinishedAt;
  return nowIso();
}
