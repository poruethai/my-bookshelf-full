import type { ReadingStatus } from './book';

export interface MonthlyPages {
  /** `YYYY-MM` */
  month: string;
  pages: number;
}

export interface RecentSession {
  id: number;
  bookId: number;
  bookTitle: string;
  startPage: number;
  endPage: number;
  startedAt: string;
  endedAt: string | null;
}

export interface ReadingStatistics {
  totalBooks: number;
  completedBooks: number;
  readingBooks: number;
  totalPagesRead: number;
  completedThisYear: number;
  yearlyGoal: number;
  statusCounts: Record<ReadingStatus, number>;
  monthlyPages: MonthlyPages[];
  recentSessions: RecentSession[];
}
