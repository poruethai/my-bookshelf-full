import { isBookImageType, isReadingStatus, type Book, type BookImage, type BookNote, type ReadingSession, type Shelf } from '@/types/book';

export interface BookRow {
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

export interface BookImageRow {
  id: number;
  book_id: number;
  image_type: string;
  file_path: string;
  width: number | null;
  height: number | null;
  created_at: string;
}

export interface ShelfRow {
  id: number;
  name: string;
  color: string | null;
  background: string | null;
  sort_order: number;
  created_at: string;
}

export interface ReadingSessionRow {
  id: number;
  book_id: number;
  start_page: number;
  end_page: number;
  started_at: string;
  ended_at: string | null;
}

export interface BookNoteRow {
  id: number;
  book_id: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export function mapBook(row: BookRow): Book {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    isbn: row.isbn,
    publisher: row.publisher,
    pageCount: row.page_count,
    category: row.category,
    description: row.description,
    status: isReadingStatus(row.status) ? row.status : 'want_to_read',
    rating: row.rating,
    finishedAt: row.finished_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBookImage(row: BookImageRow): BookImage | null {
  if (!isBookImageType(row.image_type)) return null;
  return {
    id: row.id,
    bookId: row.book_id,
    imageType: row.image_type,
    filePath: row.file_path,
    width: row.width,
    height: row.height,
    createdAt: row.created_at,
  };
}

export function mapShelf(row: ShelfRow): Shelf {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    background: row.background ?? null,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  };
}

export function mapSession(row: ReadingSessionRow): ReadingSession {
  return {
    id: row.id,
    bookId: row.book_id,
    startPage: row.start_page,
    endPage: row.end_page,
    startedAt: row.started_at,
    endedAt: row.ended_at,
  };
}

export function mapNote(row: BookNoteRow): BookNote {
  return { id: row.id, bookId: row.book_id, content: row.content, createdAt: row.created_at, updatedAt: row.updated_at };
}
