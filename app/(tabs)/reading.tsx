import { router } from 'expo-router';
import { BookOpen, BookOpenText } from 'lucide-react-native';
import { FlatList, View } from 'react-native';
import { BookListItem } from '@/components/books/BookListItem';
import { Button, EmptyState, ErrorState, LoadingState, Screen, ScreenHeader } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { useBooks } from '@/hooks/useBooks';
import { useTheme } from '@/theme';
import type { BookWithDetails } from '@/types/book';

export default function ReadingScreen() {
  const { spacing, colors } = useTheme();
  const { t } = useI18n();
  const { data: books, loading, error, reload } = useBooks({ status: 'reading', sort: 'title' });

  const openBook = (book: BookWithDetails) => router.push({ pathname: '/book/[id]', params: { id: String(book.id) } });
  const logReading = (book: BookWithDetails) =>
    router.push({ pathname: '/log-reading', params: { bookId: String(book.id) } });

  return (
    <Screen>
      <ScreenHeader
        overline="Reading"
        title={t('tabs.reading')}
        subtitle={books && books.length > 0 ? t('reading.subtitleCount', { count: books.length }) : t('reading.subtitle')}
      />
      {loading && !books ? (
        <LoadingState />
      ) : error && !books ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : !books || books.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={t('reading.emptyTitle')}
          message={t('reading.emptyMessage')}
          actionLabel={t('reading.goLibrary')}
          onAction={() => router.push('/library')}
        />
      ) : (
        <FlatList
          data={books}
          keyExtractor={(b) => String(b.id)}
          contentContainerStyle={{ paddingBottom: spacing.xxl }}
          renderItem={({ item }) => (
            <View style={{ borderBottomWidth: 1, borderBottomColor: colors.divider }}>
              <BookListItem book={item} onPress={openBook} showProgress />
              <Button
                label={t('common.logReading')}
                icon={BookOpenText}
                variant="ghost"
                onPress={() => logReading(item)}
                style={{ marginHorizontal: spacing.xl, marginBottom: spacing.sm, marginTop: spacing.sm, alignSelf: 'flex-end', minHeight: 36, paddingVertical: spacing.xs }}
              />
            </View>
          )}
        />
      )}
    </Screen>
  );
}
