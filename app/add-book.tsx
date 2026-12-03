import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { useEffect } from 'react';
import { BookForm } from '@/components/books/BookForm';
import { ErrorState, IconButton, LoadingState, Screen, ScreenHeader } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { useShelves } from '@/hooks/useBooks';
import { imageDraftStore } from '@/stores/imageDraftStore';

export default function AddBookScreen() {
  const { data: shelves, loading, error, reload } = useShelves();
  const { t } = useI18n();

  useEffect(() => {
    imageDraftStore.clear();
  }, []);

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        overline="Add Book"
        title={t('common.addBook')}
        right={<IconButton icon={X} onPress={() => router.back()} accessibilityLabel={t('common.close')} />}
      />
      {loading && !shelves ? (
        <LoadingState />
      ) : error && !shelves ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : shelves ? (
        <BookForm
          shelves={shelves}
          onSaved={(id) => router.replace({ pathname: '/book/[id]', params: { id: String(id) } })}
        />
      ) : null}
    </Screen>
  );
}
