import { bookRepository, noteRepository, sessionRepository, shelfRepository } from '@/database/repositories';
import type { BookNote, BookQuery, BookWithDetails, ReadingSession, ShelfWithBooks } from '@/types/book';
import { useAsyncData } from './useAsyncData';

export function useBooks(query: BookQuery) {
  const key = JSON.stringify(query);
  return useAsyncData(`books:${key}`, (db) => bookRepository.list(db, query));
}

export function useBookshelf() {
  return useAsyncData<ShelfWithBooks[]>('bookshelf', async (db) => {
    const [shelves, books] = await Promise.all([shelfRepository.list(db), bookRepository.listForShelves(db)]);
    const fallbackShelfId = shelves[0]?.id ?? null;
    return shelves.map((shelf) => ({
      ...shelf,
      books: books
        .filter((b) => (b.shelfId ?? fallbackShelfId) === shelf.id)
        .sort((a, b) => a.shelfSortOrder - b.shelfSortOrder || a.id - b.id),
    }));
  });
}

export interface BookDetailData {
  book: BookWithDetails | null;
  sessions: ReadingSession[];
  notes: BookNote[];
}

export function useBook(id: number) {
  return useAsyncData<BookDetailData>(`book:${id}`, async (db) => {
    const book = await bookRepository.getById(db, id);
    if (!book) return { book: null, sessions: [], notes: [] };
    const [sessions, notes] = await Promise.all([
      sessionRepository.listForBook(db, id),
      noteRepository.listForBook(db, id),
    ]);
    return { book, sessions, notes };
  });
}

export function useShelves() {
  return useAsyncData('shelves', (db) => shelfRepository.list(db));
}
