import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { subscribeDataChanged } from '@/database/events';
import type { Db } from '@/database/types';

export interface AsyncData<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  reload: () => void;
}

/**
 * Loads data from SQLite, reloads when `key` changes and whenever a service
 * reports a data change. Handles loading and error state for screens.
 */
export function useAsyncData<T>(key: string, loader: (db: Db) => Promise<T>): AsyncData<T> {
  const db = useSQLiteContext();
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const requestId = useRef(0);
  const [state, setState] = useState<{ data: T | null; loading: boolean; error: Error | null }>({
    data: null,
    loading: true,
    error: null,
  });

  const load = useCallback(() => {
    const id = ++requestId.current;
    setState((prev) => ({ ...prev, loading: prev.data === null, error: null }));
    loaderRef
      .current(db)
      .then((data) => {
        if (id === requestId.current) setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (id === requestId.current) {
          setState((prev) => ({
            data: prev.data,
            loading: false,
            error: error instanceof Error ? error : new Error(String(error)),
          }));
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` identifies the query
  }, [db, key]);

  useEffect(() => {
    load();
    return subscribeDataChanged(load);
  }, [load]);

  useEffect(
    () => () => {
      requestId.current += 1;
    },
    [],
  );

  return { ...state, reload: load };
}
