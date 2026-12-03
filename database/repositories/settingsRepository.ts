import type { Db } from '../types';

export const SETTINGS_KEYS = {
  yearlyGoal: 'yearly_reading_goal',
  language: 'language',
} as const;

export type SettingKey = (typeof SETTINGS_KEYS)[keyof typeof SETTINGS_KEYS];

export const settingsRepository = {
  async get(db: Db, key: SettingKey): Promise<string | null> {
    const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM app_settings WHERE key = ?', [key]);
    return row?.value ?? null;
  },

  async set(db: Db, key: SettingKey, value: string): Promise<void> {
    await db.runAsync(
      'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
      [key, value],
    );
  },

  async getNumber(db: Db, key: SettingKey, fallback: number): Promise<number> {
    const raw = await this.get(db, key);
    const parsed = raw === null ? NaN : Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  },
};
