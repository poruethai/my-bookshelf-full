import { READING_STATUSES, type ReadingStatus } from '@/types/book';
import type { ReadingStatistics } from '@/types/statistics';
import type { Db } from '../types';
import { sessionRepository } from './sessionRepository';
import { SETTINGS_KEYS, settingsRepository } from './settingsRepository';

export const DEFAULT_YEARLY_GOAL = 12;

export const statisticsRepository = {
  async load(db: Db, now: Date = new Date()): Promise<ReadingStatistics> {
    const statusRows = await db.getAllAsync<{ status: string; n: number }>(
      'SELECT status, COUNT(*) AS n FROM books GROUP BY status',
    );
    const statusCounts = Object.fromEntries(READING_STATUSES.map((s) => [s, 0])) as Record<ReadingStatus, number>;
    let totalBooks = 0;
    for (const row of statusRows) {
      totalBooks += row.n;
      if ((READING_STATUSES as readonly string[]).includes(row.status)) {
        statusCounts[row.status as ReadingStatus] = row.n;
      }
    }

    const yearStart = new Date(now.getFullYear(), 0, 1).toISOString();
    const completedYear = await db.getFirstAsync<{ n: number }>(
      "SELECT COUNT(*) AS n FROM books WHERE status = 'completed' AND finished_at >= ?",
      [yearStart],
    );

    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const monthly = await sessionRepository.monthlyPages(db, sixMonthsAgo.toISOString());
    const monthlyMap = new Map(monthly.map((m) => [m.month, m.pages]));
    const monthlyPages = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return { month: key, pages: monthlyMap.get(key) ?? 0 };
    });

    return {
      totalBooks,
      completedBooks: statusCounts.completed,
      readingBooks: statusCounts.reading,
      totalPagesRead: await sessionRepository.totalPagesRead(db),
      completedThisYear: completedYear?.n ?? 0,
      yearlyGoal: await settingsRepository.getNumber(db, SETTINGS_KEYS.yearlyGoal, DEFAULT_YEARLY_GOAL),
      statusCounts,
      monthlyPages,
      recentSessions: await sessionRepository.recent(db, 15),
    };
  },
};
