import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { Db } from '@/database/types';

type Params = SQLInputValue[];

function normalise(params: unknown[]): Params {
  if (params.length === 1 && Array.isArray(params[0])) return params[0] as Params;
  return params as Params;
}

/** In-memory SQLite (Node's built-in driver) exposing the same API subset as expo-sqlite. */
export function createTestDb(): Db {
  const db = new DatabaseSync(':memory:');
  const adapter = {
    execAsync: async (sql: string) => {
      db.exec(sql);
    },
    runAsync: async (sql: string, ...params: unknown[]) => {
      const result = db.prepare(sql).run(...normalise(params));
      return { lastInsertRowId: Number(result.lastInsertRowid), changes: Number(result.changes) };
    },
    getAllAsync: async (sql: string, ...params: unknown[]) => db.prepare(sql).all(...normalise(params)),
    getFirstAsync: async (sql: string, ...params: unknown[]) => db.prepare(sql).get(...normalise(params)) ?? null,
    withTransactionAsync: async (task: () => Promise<void>) => {
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
  return adapter as unknown as Db;
}
