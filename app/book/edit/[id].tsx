import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { BookForm } from '@/components/books/BookForm';
import { ErrorState, LoadingState, Screen } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { useBook, useShelves } from '@/hooks/useBooks';
import { imageDraftStore } from '@/stores/imageDraftStore';

export default function EditBookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = Number(id);
  const book = useBook(bookId);
  const shelves = useShelves();
  const { t } = useI18n();

  useEffect(() => {
    imageDraftStore.clear();
  }, []);

  const loading = (book.loading && !book.data) || (shelves.loading && !shelves.data);
  const error = book.error ?? shelves.error;

  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: t('nav.editBook') }} />
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error.message} onRetry={book.reload} />
      ) : !book.data?.book ? (
        <ErrorState title={t('common.bookNotFound')} message={t('common.bookMaybeDeleted')} retryLabel={t('common.back')} onRetry={() => router.back()} />
      ) : shelves.data ? (
        // key: remount the form once the stored book is loaded
        <BookForm key={book.data.book.id} book={book.data.book} shelves={shelves.data} onSaved={() => router.back()} />
      ) : null}
    </Screen>
  );
}
