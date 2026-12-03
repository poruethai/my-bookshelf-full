import { translate } from '@/i18n';
import type { Db } from './types';

interface Migration {
  version: number;
  up: string;
}

/**
 * Ordered schema migrations, tracked with `PRAGMA user_version`.
 * Never edit a shipped migration: add a new one instead.
 */
export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    up: `
      CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL DEFAULT '',
        isbn TEXT,
        publisher TEXT,
        page_count INTEGER CHECK (page_count IS NULL OR page_count > 0),
        category TEXT,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'want_to_read'
          CHECK (status IN ('want_to_read', 'reading', 'completed', 'on_hold', 'dropped')),
        rating INTEGER CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
        finished_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_books_title ON books (title COLLATE NOCASE);
      CREATE INDEX IF NOT EXISTS idx_books_author ON books (author COLLATE NOCASE);
      CREATE INDEX IF NOT EXISTS idx_books_status ON books (status);
      CREATE INDEX IF NOT EXISTS idx_books_created_at ON books (created_at);

      CREATE TABLE IF NOT EXISTS book_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id INTEGER NOT NULL REFERENCES books (id) ON DELETE CASCADE,
        image_type TEXT NOT NULL CHECK (image_type IN ('cover', 'spine')),
        file_path TEXT NOT NULL,
        width INTEGER,
        height INTEGER,
        created_at TEXT NOT NULL,
        UNIQUE (book_id, image_type)
      );
      CREATE INDEX IF NOT EXISTS idx_book_images_book_id ON book_images (book_id);

      CREATE TABLE IF NOT EXISTS shelves (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        color TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_shelves_sort_order ON shelves (sort_order);

      CREATE TABLE IF NOT EXISTS book_shelves (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id INTEGER NOT NULL UNIQUE REFERENCES books (id) ON DELETE CASCADE,
        shelf_id INTEGER NOT NULL REFERENCES shelves (id) ON DELETE CASCADE,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_book_shelves_shelf ON book_shelves (shelf_id, sort_order);

      CREATE TABLE IF NOT EXISTS reading_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id INTEGER NOT NULL REFERENCES books (id) ON DELETE CASCADE,
        start_page INTEGER NOT NULL CHECK (start_page >= 0),
        end_page INTEGER NOT NULL,
        started_at TEXT NOT NULL,
        ended_at TEXT,
        CHECK (end_page >= start_page)
      );
      CREATE INDEX IF NOT EXISTS idx_reading_sessions_book ON reading_sessions (book_id);
      CREATE INDEX IF NOT EXISTS idx_reading_sessions_started ON reading_sessions (started_at);

      CREATE TABLE IF NOT EXISTS book_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id INTEGER NOT NULL REFERENCES books (id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_book_notes_book ON book_notes (book_id);

      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `,
  },
  {
    // Per-shelf back-panel colour. Existing shelves keep NULL = default background.
    version: 2,
    up: 'ALTER TABLE shelves ADD COLUMN background TEXT;',
  },
  {
    // Decorations (plants, candles …) standing between the books. Their sort_order
    // shares one sequence with book_shelves.sort_order on the same shelf.
    version: 3,
    up: `
      CREATE TABLE IF NOT EXISTS shelf_decorations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shelf_id INTEGER NOT NULL REFERENCES shelves (id) ON DELETE CASCADE,
        kind TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_shelf_decorations_shelf ON shelf_decorations (shelf_id, sort_order);
    `,
  },
  {
    // Six trial decoration kinds were dropped again: remove any that were placed.
    version: 4,
    up: `DELETE FROM shelf_decorations WHERE kind IN ('apothecary', 'scroll', 'owl', 'belljar', 'musicbox', 'crackedvase');`,
  },
  {
    // The film camera decoration was dropped too.
    version: 5,
    up: `DELETE FROM shelf_decorations WHERE kind = 'camera';`,
  },
  {
    // The pothos plant decoration was dropped as well.
    version: 6,
    up: `DELETE FROM shelf_decorations WHERE kind = 'pothos';`,
  },
  {
    // Trimmed the original set: cactus, lily vase, picture frame, mug and cat are gone.
    version: 7,
    up: `DELETE FROM shelf_decorations WHERE kind IN ('cactus', 'vase', 'frame', 'mug', 'cat');`,
  },
];

export const LATEST_SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1]?.version ?? 0;

/** Name of the shelf created on first launch (in the device language at that time). */
export function defaultShelfName(): string {
  return translate('shelf.defaultName');
}

export async function migrateDbIfNeeded(db: Db): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentVersion = row?.user_version ?? 0;

  if (currentVersion >= LATEST_SCHEMA_VERSION) return;

  if (currentVersion === 0) {
    await db.execAsync('PRAGMA journal_mode = WAL;');
  }

  for (const migration of MIGRATIONS) {
    if (migration.version <= currentVersion) continue;
    await db.withTransactionAsync(async () => {
      await db.execAsync(migration.up);
      if (migration.version === 1) {
        const now = new Date().toISOString();
        await db.runAsync(
          'INSERT INTO shelves (name, color, sort_order, created_at) VALUES (?, ?, 0, ?)',
          defaultShelfName(),
          'oak',
          now,
        );
      }
      await db.execAsync(`PRAGMA user_version = ${migration.version}`);
    });
    currentVersion = migration.version;
  }
}
