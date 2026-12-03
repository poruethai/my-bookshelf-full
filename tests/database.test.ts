import assert from 'node:assert/strict';
import { translate } from '@/i18n';
import { beforeEach, describe, it } from 'node:test';
import { defaultShelfName, LATEST_SCHEMA_VERSION, migrateDbIfNeeded } from '@/database/migrations';
import {
  bookRepository,
  imageRepository,
  noteRepository,
  sessionRepository,
  shelfRepository,
  statisticsRepository,
} from '@/database/repositories';
import type { Db } from '@/database/types';
import { readingService } from '@/services/readingService';
import { shelfService } from '@/services/shelfService';
import type { BookInput } from '@/types/book';
import { createTestDb } from './testDb';

const input = (overrides: Partial<BookInput> = {}): BookInput => ({
  title: 'Book',
  author: 'Author',
  isbn: null,
  publisher: null,
  pageCount: 300,
  category: null,
  description: null,
  status: 'want_to_read',
  rating: null,
  createdAt: new Date('2026-01-15T12:00:00Z').toISOString(),
  ...overrides,
});

let db: Db;

beforeEach(async () => {
  db = createTestDb();
  await migrateDbIfNeeded(db);
});

describe('migrations', () => {
  it('creates schema, default shelf, and is idempotent', async () => {
    const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    assert.equal(version?.user_version, LATEST_SCHEMA_VERSION);
    await migrateDbIfNeeded(db);
    const shelves = await shelfRepository.list(db);
    assert.equal(shelves.length, 1);
    assert.equal(shelves[0]?.name, defaultShelfName());
    const tables = await db.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'");
    for (const t of ['books', 'book_images', 'shelves', 'book_shelves', 'reading_sessions', 'book_notes']) {
      assert.ok(tables.some((r) => r.name === t), `missing ${t}`);
    }
  });

  it('rejects invalid status and rating via CHECK constraints', async () => {
    await assert.rejects(bookRepository.insert(db, input({ rating: 9 })));
    await assert.rejects(db.runAsync("INSERT INTO books (title, status, created_at, updated_at) VALUES ('x', 'bogus', '', '')"));
  });
});

describe('books CRUD', () => {
  it('creates, reads, updates, searches, sorts and deletes with cascade', async () => {
    const shelf = (await shelfRepository.first(db))!;
    const a = await bookRepository.insert(db, input({ title: 'Zebra', author: 'Bob' }));
    const b = await bookRepository.insert(db, input({ title: 'apple', author: 'Alice', isbn: '9786160000001', createdAt: '2026-02-01T00:00:00.000Z' }));
    await shelfRepository.placeBook(db, a, shelf.id);
    await shelfRepository.placeBook(db, b, shelf.id);
    await imageRepository.upsert(db, a, 'spine', 'books/1/spine-1.jpg', 60, 600);
    await imageRepository.upsert(db, a, 'spine', 'books/1/spine-2.jpg', 70, 600); // replace, not duplicate
    await noteRepository.insert(db, a, 'great');
    await sessionRepository.insert(db, { bookId: a, startPage: 0, endPage: 50, startedAt: new Date().toISOString(), endedAt: null });

    const book = (await bookRepository.getById(db, a))!;
    assert.equal(book.spine?.filePath, 'books/1/spine-2.jpg');
    assert.equal(book.spine?.width, 70);
    assert.equal(book.shelfName, defaultShelfName());
    assert.equal(book.lastPageRead, 50);

    assert.deepEqual((await bookRepository.list(db, { sort: 'title' })).map((x) => x.title), ['apple', 'Zebra']);
    assert.deepEqual((await bookRepository.list(db, { sort: 'author' })).map((x) => x.author), ['Alice', 'Bob']);
    assert.deepEqual((await bookRepository.list(db, { sort: 'created_at' })).map((x) => x.title), ['apple', 'Zebra']);
    assert.equal((await bookRepository.list(db, { search: '978616' })).length, 1);
    assert.equal((await bookRepository.list(db, { search: '100%' })).length, 0, 'LIKE wildcards are escaped');

    await bookRepository.update(db, a, input({ title: 'Zebra 2', status: 'completed' }));
    const updated = (await bookRepository.getById(db, a))!;
    assert.equal(updated.title, 'Zebra 2');
    assert.ok(updated.finishedAt, 'finished_at set on completion');
    assert.equal((await bookRepository.list(db, { status: 'completed' })).length, 1);

    await bookRepository.delete(db, a);
    for (const table of ['book_images', 'book_notes', 'reading_sessions', 'book_shelves']) {
      const row = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table} WHERE book_id = ?`, [a]);
      assert.equal(row?.n, 0, `${table} cascaded`);
    }
  });
});

describe('shelves', () => {
  it('moves books when a shelf is deleted and protects the last shelf', async () => {
    const main = (await shelfRepository.first(db))!;
    const second = await shelfService.create(db, '  นิยาย  ', 'walnut');
    const book = await bookRepository.insert(db, input());
    await shelfRepository.placeBook(db, book, second);
    assert.equal((await shelfRepository.getById(db, second))?.name, 'นิยาย');

    await shelfService.move(db, second, -1);
    assert.deepEqual((await shelfRepository.list(db)).map((s) => s.id), [second, main.id]);

    await shelfService.delete(db, second);
    assert.equal((await bookRepository.getById(db, book))?.shelfId, main.id);
    await assert.rejects(shelfService.delete(db, main.id), { message: translate('error.lastShelf') });
    await assert.rejects(shelfService.create(db, '   ', null));
  });
});

describe('reading', () => {
  it('logs sessions, validates pages and computes statistics', async () => {
    const id = await bookRepository.insert(db, input({ pageCount: 100 }));
    await assert.rejects(
      readingService.logSession(db, { bookId: id, startPage: 10, endPage: 5, startedAt: new Date().toISOString(), endedAt: null }, { markCompleted: false }),
    );
    await assert.rejects(
      readingService.logSession(db, { bookId: id, startPage: 0, endPage: 150, startedAt: new Date().toISOString(), endedAt: null }, { markCompleted: false }),
    );
    await readingService.logSession(db, { bookId: id, startPage: 0, endPage: 40, startedAt: new Date().toISOString(), endedAt: null }, { markCompleted: false });
    assert.equal((await bookRepository.getRaw(db, id))?.status, 'reading', 'want_to_read → reading');
    await readingService.logSession(db, { bookId: id, startPage: 40, endPage: 100, startedAt: new Date().toISOString(), endedAt: null }, { markCompleted: true });

    await readingService.setYearlyGoal(db, 20);
    const stats = await statisticsRepository.load(db);
    assert.equal(stats.totalBooks, 1);
    assert.equal(stats.completedBooks, 1);
    assert.equal(stats.totalPagesRead, 100);
    assert.equal(stats.completedThisYear, 1);
    assert.equal(stats.yearlyGoal, 20);
    assert.equal(stats.monthlyPages.length, 6);
    assert.equal(stats.monthlyPages.at(-1)?.pages, 100);
    assert.equal(stats.recentSessions.length, 2);
  });
});

describe('shelf background', () => {
  it('migrates to v2 and stores a background per shelf', async () => {
    const id = await shelfService.create(db, 'Cozy', 'cherry', 'sage');
    assert.equal((await shelfRepository.getById(db, id))?.background, 'sage');
    await shelfService.update(db, id, 'Cozy', 'cherry', 'cream');
    assert.equal((await shelfRepository.getById(db, id))?.background, 'cream');
    assert.equal((await shelfRepository.first(db))?.background, null, 'existing shelf keeps default');
  });
});
