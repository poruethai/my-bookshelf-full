import { statisticsRepository } from '@/database/repositories';
import { useAsyncData } from './useAsyncData';

export function useStatistics() {
  return useAsyncData('statistics', (db) => statisticsRepository.load(db));
}
