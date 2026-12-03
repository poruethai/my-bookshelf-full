import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { LibraryBig, Plus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, View } from 'react-native';
import { BookActionSheet } from '@/components/bookshelf/BookActionSheet';
import { Bookshelf } from '@/components/bookshelf/Bookshelf';
import { Button, ErrorState, IconButton, LoadingState, Screen, ScreenHeader, ThemedText } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { useBookshelf } from '@/hooks/useBooks';
import { bookService } from '@/services/bookService';
import { useTheme } from '@/theme';
import type { BookWithDetails } from '@/types/book';

export default function BookshelfScreen() {
  const db = useSQLiteContext();
  const { colors, spacing, radius } = useTheme();
  const { data: shelves, loading, error, reload } = useBookshelf();
  const [selected, setSelected] = useState<BookWithDetails | null>(null);
  const { t } = useI18n();

  const totalBooks = useMemo(() => (shelves ?? []).reduce((n, s) => n + s.books.length, 0), [shelves]);
  const missingSpines = useMemo(
    () => (shelves ?? []).reduce((n, s) => n + s.books.filter((b) => !b.spine).length, 0),
    [shelves],
  );
  const position = useMemo(() => {
    if (!selected || !shelves) return null;
    const shelf = shelves.find((s) => s.id === selected.shelfId);
    if (!shelf) return null;
    return { index: shelf.books.findIndex((b) => b.id === selected.id), count: shelf.books.length };
  }, [selected, shelves]);

  const openAddBook = () => router.push('/add-book');
  const openBook = (book: BookWithDetails) => router.push({ pathname: '/book/[id]', params: { id: String(book.id) } });
  const moveBook = (book: BookWithDetails, shelfId: number, index: number) => {
    bookService.moveBook(db, book.id, shelfId, index).catch((e: unknown) => {
      Alert.alert(t('common.failed'), e instanceof Error ? e.message : t('common.error'));
    });
  };

  return (
    <Screen>
      <ScreenHeader
        overline="My Bookshelf"
        title={t('tabs.bookshelf')}
        subtitle={totalBooks > 0 ? t('shelf.subtitleCount', { books: totalBooks, shelves: shelves?.length ?? 0 }) : t('shelf.subtitleEmpty')}
        right={<IconButton icon={Plus} variant="filled" onPress={openAddBook} accessibilityLabel={t('common.addBook')} />}
      />

      {loading && !shelves ? (
        <LoadingState message={t('shelf.loading')} />
      ) : error && !shelves ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : shelves ? (
        <View style={styles.flex}>
          {totalBooks === 0 ? (
            <View
              style={[
                styles.hint,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, margin: spacing.lg, padding: spacing.lg },
              ]}
            >
              <LibraryBig size={28} color={colors.textSecondary} strokeWidth={1.6} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <ThemedText variant="subheading">{t('shelf.emptyTitle')}</ThemedText>
                <ThemedText variant="caption" color="textSecondary">
                  {t('shelf.emptyMessage')}
                </ThemedText>
                <Button label={t('shelf.addFirst')} onPress={openAddBook} style={{ marginTop: spacing.md, alignSelf: 'flex-start' }} />
              </View>
            </View>
          ) : missingSpines > 0 ? (
            <ThemedText variant="caption" color="textMuted" style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.sm }}>
              {t('shelf.missingSpines', { count: missingSpines })}
            </ThemedText>
          ) : null}
          <Bookshelf
            shelves={shelves}
            onPressBook={openBook}
            onLongPressBook={setSelected}
            onMoveBook={moveBook}
            refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={colors.primary} />}
          />
        </View>
      ) : null}

      <BookActionSheet book={selected} shelves={shelves ?? []} position={position} onClose={() => setSelected(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hint: { flexDirection: 'row', borderWidth: StyleSheet.hairlineWidth, alignItems: 'flex-start' },
});
