import { notifyDataChanged } from '@/database/events';
import { bookRepository, imageRepository, shelfRepository } from '@/database/repositories';
import type { Db } from '@/database/types';
import type { BookImageType, BookInput, ReadingStatus } from '@/types/book';
import type { DraftImage } from '@/types/image';
import { translate } from '@/i18n';
import { deleteBookImageFolder, deleteImageFile, persistImage } from './imageService';

export type ImageChange = { action: 'keep' } | { action: 'remove' } | { action: 'replace'; draft: DraftImage };

export type ImageChanges = Record<BookImageType, ImageChange>;

export { ValidationError } from './errors';
import { ValidationError } from './errors';
import { insertAt } from '@/components/bookshelf/dragLayout';

export function validateBookInput(input: BookInput): BookInput {
  const title = input.title.trim();
  if (!title) throw new ValidationError(translate('error.titleRequired'));
  if (input.pageCount !== null && (!Number.isInteger(input.pageCount) || input.pageCount <= 0)) {
    throw new ValidationError(translate('error.pageCount'));
  }
  if (input.rating !== null && (input.rating < 1 || input.rating > 5)) {
    throw new ValidationError(translate('error.rating'));
  }
  if (Number.isNaN(Date.parse(input.createdAt))) throw new ValidationError(translate('error.dateAdded'));
  const clean = (value: string | null) => {
    const trimmed = value?.trim() ?? '';
    return trimmed.length ? trimmed : null;
  };
  return {
    ...input,
    title,
    author: input.author.trim(),
    isbn: clean(input.isbn),
    publisher: clean(input.publisher),
    category: clean(input.category),
    description: clean(input.description),
  };
}

async function applyImageChanges(db: Db, bookId: number, changes: ImageChanges): Promise<void> {
  for (const type of ['cover', 'spine'] as const) {
    const change = changes[type];
    if (change.action === 'keep') continue;
    const existing = await imageRepository.get(db, bookId, type);
    if (change.action === 'remove') {
      await imageRepository.delete(db, bookId, type);
    } else {
      const { filePath } = await persistImage(bookId, type, change.draft);
      await imageRepository.upsert(db, bookId, type, filePath, change.draft.width, change.draft.height);
    }
    if (existing) deleteImageFile(existing.filePath);
  }
}

export const bookService = {
  async createBook(db: Db, input: BookInput, images: ImageChanges, shelfId: number | null): Promise<number> {
    const valid = validateBookInput(input);
    let bookId = 0;
    await db.withTransactionAsync(async () => {
      bookId = await bookRepository.insert(db, valid);
      const targetShelf = shelfId ?? (await shelfRepository.first(db))?.id ?? null;
      if (targetShelf !== null) await shelfRepository.placeBook(db, bookId, targetShelf);
    });
    try {
      await applyImageChanges(db, bookId, images);
    } finally {
      notifyDataChanged();
    }
    return bookId;
  },

  async updateBook(db: Db, id: number, input: BookInput, images: ImageChanges, shelfId: number | null): Promise<void> {
    const valid = validateBookInput(input);
    await db.withTransactionAsync(async () => {
      await bookRepository.update(db, id, valid);
      if (shelfId !== null) await shelfRepository.placeBook(db, id, shelfId);
    });
    try {
      await applyImageChanges(db, id, images);
    } finally {
      notifyDataChanged();
    }
  },

  async replaceImage(db: Db, id: number, type: BookImageType, draft: DraftImage): Promise<void> {
    const changes: ImageChanges = { cover: { action: 'keep' }, spine: { action: 'keep' } };
    changes[type] = { action: 'replace', draft };
    await applyImageChanges(db, id, changes);
    notifyDataChanged();
  },

  async deleteBook(db: Db, id: number): Promise<void> {
    await bookRepository.delete(db, id); // cascades images rows, shelf link, sessions, notes
    deleteBookImageFolder(id);
    notifyDataChanged();
  },

  async setStatus(db: Db, id: number, status: ReadingStatus): Promise<void> {
    await bookRepository.updateStatus(db, id, status);
    notifyDataChanged();
  },

  async setRating(db: Db, id: number, rating: number | null): Promise<void> {
    await bookRepository.updateRating(db, id, rating);
    notifyDataChanged();
  },

  async moveToShelf(db: Db, bookId: number, shelfId: number): Promise<void> {
    await shelfRepository.placeBook(db, bookId, shelfId);
    notifyDataChanged();
  },

  /** Puts a book on a shelf at a position (counted without the book itself), e.g. after a drag on the bookshelf. */
  async moveBook(db: Db, bookId: number, shelfId: number, index: number): Promise<void> {
    await db.withTransactionAsync(async () => {
      await shelfRepository.placeBook(db, bookId, shelfId);
      const ids = await shelfRepository.bookIdsOnShelf(db, shelfId);
      await shelfRepository.setBookOrder(db, shelfId, insertAt(ids, bookId, index));
    });
    notifyDataChanged();
  },

  /** Moves a book one position left (-1) or right (+1) on its shelf. */
  async shiftOnShelf(db: Db, bookId: number, shelfId: number, direction: -1 | 1): Promise<void> {
    const ids = await shelfRepository.bookIdsOnShelf(db, shelfId);
    const index = ids.indexOf(bookId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ids.length) return;
    const swapWith = ids[target];
    if (swapWith === undefined) return;
    ids[target] = bookId;
    ids[index] = swapWith;
    await db.withTransactionAsync(() => shelfRepository.setBookOrder(db, shelfId, ids));
    notifyDataChanged();
  },
};
