export const READING_STATUSES = [
  'want_to_read',
  'reading',
  'completed',
  'on_hold',
  'dropped',
] as const;

export type ReadingStatus = (typeof READING_STATUSES)[number];

export const BOOK_IMAGE_TYPES = ['cover', 'spine'] as const;
export type BookImageType = (typeof BOOK_IMAGE_TYPES)[number];

export function isReadingStatus(value: unknown): value is ReadingStatus {
  return typeof value === 'string' && (READING_STATUSES as readonly string[]).includes(value);
}

export function isBookImageType(value: unknown): value is BookImageType {
  return typeof value === 'string' && (BOOK_IMAGE_TYPES as readonly string[]).includes(value);
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  publisher: string | null;
  pageCount: number | null;
  category: string | null;
  description: string | null;
  status: ReadingStatus;
  /** Personal rating 1–5, null when not rated */
  rating: number | null;
  finishedAt: string | null;
  /** ISO timestamp. Also used as "date added" and editable by the user. */
  createdAt: string;
  updatedAt: string;
}

export interface BookImage {
  id: number;
  bookId: number;
  imageType: BookImageType;
  /** Path relative to the app document directory, e.g. `books/12/spine-1700000000.jpg` */
  filePath: string;
  width: number | null;
  height: number | null;
  createdAt: string;
}

export interface Shelf {
  id: number;
  name: string;
  color: string | null;
  /** Back-panel colour key (see constants/shelfBackgrounds.ts); null = default */
  background: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface ShelfWithCount extends Shelf {
  bookCount: number;
}

export interface BookShelfLink {
  id: number;
  bookId: number;
  shelfId: number;
  sortOrder: number;
}

export interface ReadingSession {
  id: number;
  bookId: number;
  startPage: number;
  endPage: number;
  startedAt: string;
  endedAt: string | null;
}

export interface BookNote {
  id: number;
  bookId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

/** A book with its images and shelf placement, as used across screens. */
export interface BookWithDetails extends Book {
  cover: BookImage | null;
  spine: BookImage | null;
  shelfId: number | null;
  shelfName: string | null;
  shelfSortOrder: number;
  /** Highest page reached in any reading session */
  lastPageRead: number;
}

export interface BookInput {
  title: string;
  author: string;
  isbn: string | null;
  publisher: string | null;
  pageCount: number | null;
  category: string | null;
  description: string | null;
  status: ReadingStatus;
  rating: number | null;
  createdAt: string;
}

export type BookSortKey = 'title' | 'author' | 'created_at';

export interface BookQuery {
  search?: string;
  status?: ReadingStatus | null;
  sort?: BookSortKey;
  shelfId?: number | null;
}

/** A decoration standing on a shelf. `kind` is a key of SHELF_DECORATIONS. */
export interface ShelfDecoration {
  id: number;
  shelfId: number;
  kind: string;
  sortOrder: number;
}

export interface ShelfWithBooks extends ShelfWithCount {
  books: BookWithDetails[];
  decorations: ShelfDecoration[];
  /** Books and decorations together, in shelf order */
  items: ShelfItem[];
}

/** Anything standing on a shelf, in shelf order. */
export type ShelfItem = { type: 'book'; book: BookWithDetails } | { type: 'decoration'; decoration: ShelfDecoration };

/**
 * One number space for books and decorations on a shelf, used by drag & drop:
 * books keep their id, decorations use their negative id. 0 means "none".
 */
export function shelfItemId(item: ShelfItem): number {
  return item.type === 'book' ? item.book.id : -item.decoration.id;
}

export interface ReadingSessionInput {
  bookId: number;
  startPage: number;
  endPage: number;
  startedAt: string;
  endedAt: string | null;
}
