import { isDecorationKind } from '@/constants/decorations';
import { bookRepository, decorationRepository, noteRepository, sessionRepository, shelfRepository } from '@/database/repositories';
import type { BookNote, BookQuery, BookWithDetails, ReadingSession, ShelfItem, ShelfWithBooks } from '@/types/book';
import { useAsyncData } from './useAsyncData';

export function useBooks(query: BookQuery) {
  const key = JSON.stringify(query);
  return useAsyncData(`books:${key}`, (db) => bookRepository.list(db, query));
}

export function useBookshelf() {
  return useAsyncData<ShelfWithBooks[]>('bookshelf', async (db) => {
    const [shelves, books, decorations] = await Promise.all([
      shelfRepository.list(db),
      bookRepository.listForShelves(db),
      decorationRepository.list(db),
    ]);
    const fallbackShelfId = shelves[0]?.id ?? null;
    return shelves.map((shelf) => {
      const shelfBooks = books
        .filter((b) => (b.shelfId ?? fallbackShelfId) === shelf.id)
        .sort((a, b) => a.shelfSortOrder - b.shelfSortOrder || a.id - b.id);
      const shelfDecorations = decorations.filter((d) => d.shelfId === shelf.id && isDecorationKind(d.kind));
      // same order as shelfItemIds(): position, then books before decorations
      const items: { item: ShelfItem; order: number; kind: number; id: number }[] = [
        ...shelfBooks.map((book) => ({ item: { type: 'book' as const, book }, order: book.shelfSortOrder, kind: 0, id: book.id })),
        ...shelfDecorations.map((decoration) => ({ item: { type: 'decoration' as const, decoration }, order: decoration.sortOrder, kind: 1, id: decoration.id })),
      ];
      items.sort((a, b) => a.order - b.order || a.kind - b.kind || a.id - b.id);
      return { ...shelf, books: shelfBooks, decorations: shelfDecorations, items: items.map((i) => i.item) };
    });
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
