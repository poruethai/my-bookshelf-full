import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * The subset of expo-sqlite's database API the repositories use.
 * Keeping it narrow lets the same repositories run against Node's built-in
 * SQLite in tests (see tests/).
 */
export type Db = Pick<
  SQLiteDatabase,
  'execAsync' | 'runAsync' | 'getAllAsync' | 'getFirstAsync' | 'withTransactionAsync'
>;
