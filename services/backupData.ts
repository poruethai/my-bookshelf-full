import type { Db } from '@/database/types';
import { translate } from '@/i18n';
import { isBookImageType, isReadingStatus } from '@/types/book';

export const BACKUP_APP_ID = 'my-bookshelf';
export const BACKUP_VERSION = 1;

type Primitive = string | number | null;

export interface BackupBook {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  publisher: string | null;
  page_count: number | null;
  category: string | null;
  description: string | null;
  status: string;
  rating: number | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BackupImage {
  id: number;
  book_id: number;
  image_type: string;
  file_path: string;
  width: number | null;
  height: number | null;
  created_at: string;
  /** JPEG bytes as base64; null if the file was missing at export time */
  data_base64: string | null;
}

export interface BackupShelf {
  id: number;
  name: string;
  color: string | null;
  /** Added in schema v2; missing in older backups */
  background?: string | null;
  sort_order: number;
  created_at: string;
}

export interface BackupBookShelf {
  id: number;
  book_id: number;
  shelf_id: number;
  sort_order: number;
}

export interface BackupSession {
  id: number;
  book_id: number;
  start_page: number;
  end_page: number;
  started_at: string;
  ended_at: string | null;
}

export interface BackupNote {
  id: number;
  book_id: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface BackupDecoration {
  id: number;
  shelf_id: number;
  kind: string;
  sort_order: number;
  created_at: string;
}

export interface BackupSetting {
  key: string;
  value: string;
}

export interface BackupFile {
  app: typeof BACKUP_APP_ID;
  version: number;
  exportedAt: string;
  data: {
    books: BackupBook[];
    book_images: BackupImage[];
    shelves: BackupShelf[];
    book_shelves: BackupBookShelf[];
    reading_sessions: BackupSession[];
    book_notes: BackupNote[];
    app_settings: BackupSetting[];
    /** Added later: missing in older backups */
    shelf_decorations?: BackupDecoration[];
  };
}

export type ReadImage = (relativePath: string) => Promise<string | null>;

export async function buildBackup(db: Db, readImage: ReadImage): Promise<BackupFile> {
  const images = await db.getAllAsync<Omit<BackupImage, 'data_base64'>>('SELECT * FROM book_images ORDER BY id');
  const imagesWithData: BackupImage[] = [];
  for (const image of images) {
    imagesWithData.push({ ...image, data_base64: await readImage(image.file_path) });
  }
  return {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      books: await db.getAllAsync<BackupBook>('SELECT * FROM books ORDER BY id'),
      book_images: imagesWithData,
      shelves: await db.getAllAsync<BackupShelf>('SELECT * FROM shelves ORDER BY id'),
      book_shelves: await db.getAllAsync<BackupBookShelf>('SELECT * FROM book_shelves ORDER BY id'),
      reading_sessions: await db.getAllAsync<BackupSession>('SELECT * FROM reading_sessions ORDER BY id'),
      book_notes: await db.getAllAsync<BackupNote>('SELECT * FROM book_notes ORDER BY id'),
      app_settings: await db.getAllAsync<BackupSetting>('SELECT * FROM app_settings ORDER BY key'),
      shelf_decorations: await db.getAllAsync<BackupDecoration>('SELECT * FROM shelf_decorations ORDER BY id'),
    },
  };
}

// ---------- validation ----------

type Rec = Record<string, unknown>;

function isRecord(value: unknown): value is Rec {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNullableStr = (v: unknown): v is string | null => v === null || typeof v === 'string';
const isNullableInt = (v: unknown): v is number | null => v === null || isInt(v);

type Shape = Record<string, (v: unknown) => boolean>;

function matches(value: unknown, shape: Shape): boolean {
  if (!isRecord(value)) return false;
  return Object.entries(shape).every(([key, check]) => check(value[key]));
}

const SHAPES = {
  books: {
    id: isInt, title: isStr, author: isStr, isbn: isNullableStr, publisher: isNullableStr,
    page_count: isNullableInt, category: isNullableStr, description: isNullableStr,
    status: isReadingStatus, rating: isNullableInt, finished_at: isNullableStr, created_at: isStr, updated_at: isStr,
  },
  book_images: {
    id: isInt, book_id: isInt, image_type: isBookImageType, file_path: isStr,
    width: isNullableInt, height: isNullableInt, created_at: isStr, data_base64: isNullableStr,
  },
  shelves: { id: isInt, name: isStr, color: isNullableStr, background: (v: unknown) => v === undefined || isNullableStr(v), sort_order: isInt, created_at: isStr },
  book_shelves: { id: isInt, book_id: isInt, shelf_id: isInt, sort_order: isInt },
  reading_sessions: { id: isInt, book_id: isInt, start_page: isInt, end_page: isInt, started_at: isStr, ended_at: isNullableStr },
  book_notes: { id: isInt, book_id: isInt, content: isStr, created_at: isStr, updated_at: isStr },
  app_settings: { key: isStr, value: isStr },
  shelf_decorations: { id: isInt, shelf_id: isInt, kind: isStr, sort_order: isInt, created_at: isStr },
} satisfies Record<keyof BackupFile['data'], Shape>;

/** Tables that older backups may not have. */
const OPTIONAL_TABLES: ReadonlySet<string> = new Set(['shelf_decorations']);

export class BackupFormatError extends Error {}

export function parseBackup(json: string): BackupFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new BackupFormatError(translate('backup.invalid'));
  }
  if (!isRecord(parsed) || parsed.app !== BACKUP_APP_ID) {
    throw new BackupFormatError(translate('backup.wrongApp'));
  }
  if (!isInt(parsed.version) || parsed.version > BACKUP_VERSION) {
    throw new BackupFormatError(translate('backup.newer'));
  }
  const data = parsed.data;
  if (!isRecord(data)) throw new BackupFormatError(translate('backup.incomplete'));
  for (const [table, shape] of Object.entries(SHAPES)) {
    const rows = data[table];
    if (rows === undefined && OPTIONAL_TABLES.has(table)) continue;
    if (!Array.isArray(rows) || !rows.every((row) => matches(row, shape))) {
      throw new BackupFormatError(translate('backup.badTable', { table }));
    }
  }
  const relativePathOk = (p: string) => /^books\/\d+\/[\w.-]+$/.test(p);
  const images = data.book_images as BackupImage[];
  if (!images.every((img) => relativePathOk(img.file_path))) {
    throw new BackupFormatError(translate('backup.unsafePath'));
  }
  return {
    app: BACKUP_APP_ID,
    version: parsed.version,
    exportedAt: isStr(parsed.exportedAt) ? parsed.exportedAt : '',
    data: data as BackupFile['data'],
  };
}

function insertRows(db: Db, table: string, rows: Rec[], columns: string[]): Promise<void>[] {
  const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
  return rows.map((row) => db.runAsync(sql, columns.map((c) => (row[c] ?? null) as Primitive)).then(() => undefined));
}

/** Replaces all database content with the backup (in one transaction). Image files are handled by the caller. */
export async function restoreBackupData(db: Db, backup: BackupFile): Promise<void> {
  const d = backup.data;
  await db.withTransactionAsync(async () => {
    await db.execAsync(
      'DELETE FROM shelf_decorations; DELETE FROM book_notes; DELETE FROM reading_sessions; DELETE FROM book_shelves; DELETE FROM book_images; DELETE FROM books; DELETE FROM shelves; DELETE FROM app_settings;',
    );
    const run = async (table: keyof BackupFile['data'], rows: object[], columns: string[]) => {
      for (const p of insertRows(db, table, rows as Rec[], columns)) await p;
    };
    await run('shelves', d.shelves, ['id', 'name', 'color', 'background', 'sort_order', 'created_at']);
    await run('books', d.books, [
      'id', 'title', 'author', 'isbn', 'publisher', 'page_count', 'category', 'description',
      'status', 'rating', 'finished_at', 'created_at', 'updated_at',
    ]);
    await run('book_images', d.book_images, ['id', 'book_id', 'image_type', 'file_path', 'width', 'height', 'created_at']);
    await run('book_shelves', d.book_shelves, ['id', 'book_id', 'shelf_id', 'sort_order']);
    await run('reading_sessions', d.reading_sessions, ['id', 'book_id', 'start_page', 'end_page', 'started_at', 'ended_at']);
    await run('book_notes', d.book_notes, ['id', 'book_id', 'content', 'created_at', 'updated_at']);
    await run('app_settings', d.app_settings, ['key', 'value']);
    await run('shelf_decorations', d.shelf_decorations ?? [], ['id', 'shelf_id', 'kind', 'sort_order', 'created_at']);
    if (d.shelves.length === 0) {
      await db.runAsync("INSERT INTO shelves (name, color, sort_order, created_at) VALUES (?, 'oak', 0, ?)", [
        translate('shelf.defaultName'),
        new Date().toISOString(),
      ]);
    }
  });
}
