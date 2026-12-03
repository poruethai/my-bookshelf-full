import assert from 'node:assert/strict';
import { translate } from '@/i18n';
import { describe, it } from 'node:test';
import { migrateDbIfNeeded } from '@/database/migrations';
import { bookRepository, imageRepository, noteRepository, shelfRepository } from '@/database/repositories';
import { BackupFormatError, buildBackup, parseBackup, restoreBackupData } from '@/services/backupData';
import { createTestDb } from './testDb';

describe('backup', () => {
  it('round-trips all data through JSON into a fresh database', async () => {
    const source = createTestDb();
    await migrateDbIfNeeded(source);
    const shelfId = await shelfRepository.insert(source, 'ชั้นสอง', 'dark');
    const bookId = await bookRepository.insert(source, {
      title: 'แฮร์รี่', author: 'J.K.', isbn: null, publisher: 'นานมี', pageCount: 320, category: 'นิยาย',
      description: null, status: 'reading', rating: 5, createdAt: new Date().toISOString(),
    });
    await shelfRepository.placeBook(source, bookId, shelfId);
    await imageRepository.upsert(source, bookId, 'spine', `books/${bookId}/spine-1.jpg`, 50, 700);
    await noteRepository.insert(source, bookId, 'โน้ต');

    const backup = await buildBackup(source, async () => 'AAAA');
    const json = JSON.stringify(backup);

    const target = createTestDb();
    await migrateDbIfNeeded(target);
    await bookRepository.insert(target, {
      title: 'will be replaced', author: '', isbn: null, publisher: null, pageCount: null, category: null,
      description: null, status: 'want_to_read', rating: null, createdAt: new Date().toISOString(),
    });
    await restoreBackupData(target, parseBackup(json));

    const restored = await bookRepository.list(target);
    assert.equal(restored.length, 1);
    assert.equal(restored[0]?.title, 'แฮร์รี่');
    assert.equal(restored[0]?.shelfName, 'ชั้นสอง');
    assert.equal(restored[0]?.spine?.height, 700);
    assert.equal((await noteRepository.listForBook(target, bookId)).length, 1);
    // AUTOINCREMENT continues after restored ids
    const next = await shelfRepository.insert(target, 'ใหม่', null);
    assert.ok(next > shelfId);
  });

  it('rejects foreign, malformed and unsafe files', () => {
    assert.throws(() => parseBackup('not json'), BackupFormatError);
    assert.throws(() => parseBackup(JSON.stringify({ app: 'other' })), BackupFormatError);
    const base = {
      app: 'my-bookshelf', version: 1, exportedAt: '',
      data: { books: [], book_images: [], shelves: [], book_shelves: [], reading_sessions: [], book_notes: [], app_settings: [] },
    };
    assert.doesNotThrow(() => parseBackup(JSON.stringify(base)));
    const unsafe = structuredClone(base) as unknown as { data: { book_images: unknown[] } };
    unsafe.data.book_images.push({
      id: 1, book_id: 1, image_type: 'spine', file_path: '../../etc/passwd', width: null, height: null, created_at: '', data_base64: null,
    });
    assert.throws(() => parseBackup(JSON.stringify(unsafe)), { message: translate('backup.unsafePath') });
  });
});
