import { notifyDataChanged } from '@/database/events';
import { bookRepository, noteRepository, sessionRepository, SETTINGS_KEYS, settingsRepository } from '@/database/repositories';
import type { Db } from '@/database/types';
import type { ReadingSessionInput } from '@/types/book';
import { translate } from '@/i18n';
import { ValidationError } from './errors';

export const readingService = {
  /** Logs a reading session. Marks the book completed when `markCompleted` is set. */
  async logSession(db: Db, input: ReadingSessionInput, options: { markCompleted: boolean }): Promise<void> {
    if (!Number.isInteger(input.startPage) || !Number.isInteger(input.endPage) || input.startPage < 0) {
      throw new ValidationError(translate('error.pagesInteger'));
    }
    if (input.endPage <= input.startPage) throw new ValidationError(translate('error.endAfterStart'));
    const book = await bookRepository.getRaw(db, input.bookId);
    if (!book) throw new ValidationError(translate('error.bookNotFound'));
    if (book.pageCount !== null && input.endPage > book.pageCount) {
      throw new ValidationError(translate('error.bookPages', { count: book.pageCount }));
    }
    await db.withTransactionAsync(async () => {
      await sessionRepository.insert(db, input);
      if (options.markCompleted) await bookRepository.updateStatus(db, input.bookId, 'completed');
      else if (book.status === 'want_to_read' || book.status === 'on_hold') {
        await bookRepository.updateStatus(db, input.bookId, 'reading');
      }
    });
    notifyDataChanged();
  },

  async deleteSession(db: Db, id: number): Promise<void> {
    await sessionRepository.delete(db, id);
    notifyDataChanged();
  },

  async addNote(db: Db, bookId: number, content: string): Promise<void> {
    const text = content.trim();
    if (!text) throw new ValidationError(translate('error.noteEmpty'));
    await noteRepository.insert(db, bookId, text);
    notifyDataChanged();
  },

  async updateNote(db: Db, id: number, content: string): Promise<void> {
    const text = content.trim();
    if (!text) throw new ValidationError(translate('error.noteEmpty'));
    await noteRepository.update(db, id, text);
    notifyDataChanged();
  },

  async deleteNote(db: Db, id: number): Promise<void> {
    await noteRepository.delete(db, id);
    notifyDataChanged();
  },

  async setYearlyGoal(db: Db, goal: number): Promise<void> {
    if (!Number.isInteger(goal) || goal < 1 || goal > 1000) throw new ValidationError(translate('error.goalRange'));
    await settingsRepository.set(db, SETTINGS_KEYS.yearlyGoal, String(goal));
    notifyDataChanged();
  },
};
