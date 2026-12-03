import type { SQLiteDatabase } from 'expo-sqlite';
import { migrateDbIfNeeded } from './migrations';

export const DATABASE_NAME = 'my-bookshelf.db';

/** Passed to `<SQLiteProvider onInit>`: enables FK constraints and runs migrations. */
export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  await migrateDbIfNeeded(db);
}
