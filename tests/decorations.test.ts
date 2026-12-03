import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { migrateDbIfNeeded } from '@/database/migrations';
import { bookRepository, decorationRepository, shelfItemIds, shelfRepository } from '@/database/repositories';
import { buildBackup, parseBackup, restoreBackupData } from '@/services/backupData';
import { shelfService } from '@/services/shelfService';
import { createTestDb } from './testDb';

async function book(db: ReturnType<typeof createTestDb>, title: string) {
  return bookRepository.insert(db, {
    title, author: '', isbn: null, publisher: null, pageCount: null, category: null,
    description: null, status: 'want_to_read', rating: null, createdAt: new Date().toISOString(),
  });
}

describe('shelf decorations', () => {
  it('stand between books and keep their place after dragging', async () => {
    const db = createTestDb();
    await migrateDbIfNeeded(db);
    const shelf = (await shelfRepository.first(db))?.id ?? 0;
    const a = await book(db, 'A');
    const b = await book(db, 'B');
    await shelfRepository.placeBook(db, a, shelf);
    await shelfService.addDecoration(db, shelf, 'plant');
    await shelfRepository.placeBook(db, b, shelf);
    const plant = (await decorationRepository.list(db))[0]?.id ?? 0;
    assert.deepEqual(await shelfItemIds(db, shelf), [a, -plant, b]);

    // drag the plant to the front, then book B before it
    await shelfService.moveItem(db, -plant, shelf, 0);
    assert.deepEqual(await shelfItemIds(db, shelf), [-plant, a, b]);
    await shelfService.moveItem(db, b, shelf, 0);
    assert.deepEqual(await shelfItemIds(db, shelf), [b, -plant, a]);
  });

  it('move with their shelf when it is deleted, and survive a backup', async () => {
    const db = createTestDb();
    await migrateDbIfNeeded(db);
    const main = (await shelfRepository.first(db))?.id ?? 0;
    const second = await shelfRepository.insert(db, 'Second', 'oak');
    await shelfService.addDecoration(db, second, 'candle');
    await shelfService.delete(db, second, main);
    const [candle] = await decorationRepository.list(db);
    assert.equal(candle?.shelfId, main);

    const backup = parseBackup(JSON.stringify(await buildBackup(db, async () => null)));
    const target = createTestDb();
    await migrateDbIfNeeded(target);
    await restoreBackupData(target, backup);
    assert.equal((await decorationRepository.list(target))[0]?.kind, 'candle');

    // backups made before decorations existed still restore
    const old = JSON.parse(JSON.stringify(backup)) as { data: Record<string, unknown> };
    delete old.data.shelf_decorations;
    await restoreBackupData(target, parseBackup(JSON.stringify(old)));
    assert.equal((await decorationRepository.list(target)).length, 0);
  });
});
