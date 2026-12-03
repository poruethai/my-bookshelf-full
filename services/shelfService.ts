import { notifyDataChanged } from '@/database/events';
import { decorationRepository, setShelfItemOrder, shelfItemIds, shelfRepository } from '@/database/repositories';
import type { Db } from '@/database/types';
import { translate } from '@/i18n';
import { insertAt } from '@/components/bookshelf/dragLayout';
import { isDecorationKind } from '@/constants/decorations';
import { ValidationError } from './errors';

function cleanName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) throw new ValidationError(translate('error.shelfNameRequired'));
  if (trimmed.length > 40) throw new ValidationError(translate('error.shelfNameTooLong'));
  return trimmed;
}

export const shelfService = {
  async create(db: Db, name: string, color: string | null, background: string | null = null): Promise<number> {
    const id = await shelfRepository.insert(db, cleanName(name), color, background);
    notifyDataChanged();
    return id;
  },

  async update(db: Db, id: number, name: string, color: string | null, background: string | null = null): Promise<void> {
    await shelfRepository.update(db, id, cleanName(name), color, background);
    notifyDataChanged();
  },

  /**
   * Deletes a shelf. Its books are moved to `moveBooksTo` (or the first other shelf)
   * so no book is left without a shelf. The last remaining shelf cannot be deleted.
   */
  async delete(db: Db, id: number, moveBooksTo?: number): Promise<void> {
    const shelves = await shelfRepository.list(db);
    const others = shelves.filter((s) => s.id !== id);
    const target = others.find((s) => s.id === moveBooksTo) ?? others[0];
    if (!target) throw new ValidationError(translate('error.lastShelf'));
    await db.withTransactionAsync(async () => {
      const bookIds = await shelfRepository.bookIdsOnShelf(db, id);
      for (const bookId of bookIds) await shelfRepository.placeBook(db, bookId, target.id);
      for (const decorationId of await decorationRepository.idsOnShelf(db, id)) await decorationRepository.place(db, decorationId, target.id);
      await shelfRepository.delete(db, id);
    });
    notifyDataChanged();
  },

  async addDecoration(db: Db, shelfId: number, kind: string): Promise<void> {
    if (!isDecorationKind(kind)) throw new ValidationError(translate('common.error'));
    await decorationRepository.insert(db, shelfId, kind);
    notifyDataChanged();
  },

  async removeDecoration(db: Db, id: number): Promise<void> {
    await decorationRepository.delete(db, id);
    notifyDataChanged();
  },

  /**
   * Puts a book (positive id) or decoration (negative id) on a shelf at a position
   * counted without the item itself, e.g. after a drag on the bookshelf.
   */
  async moveItem(db: Db, itemId: number, shelfId: number, index: number): Promise<void> {
    await db.withTransactionAsync(async () => {
      if (itemId > 0) await shelfRepository.placeBook(db, itemId, shelfId);
      else await decorationRepository.place(db, -itemId, shelfId);
      const ids = await shelfItemIds(db, shelfId);
      await setShelfItemOrder(db, shelfId, insertAt(ids, itemId, index));
    });
    notifyDataChanged();
  },

  async move(db: Db, id: number, direction: -1 | 1): Promise<void> {
    const ids = (await shelfRepository.list(db)).map((s) => s.id);
    const index = ids.indexOf(id);
    const target = index + direction;
    const other = ids[target];
    if (index < 0 || other === undefined) return;
    ids[target] = id;
    ids[index] = other;
    await db.withTransactionAsync(() => shelfRepository.setOrder(db, ids));
    notifyDataChanged();
  },
};
