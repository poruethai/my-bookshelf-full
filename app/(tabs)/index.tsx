import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { LibraryBig, Plus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, View } from 'react-native';
import { Bookshelf } from '@/components/bookshelf/Bookshelf';
import { DecorationPicker } from '@/components/bookshelf/DecorationPicker';
import { Button, ErrorState, IconButton, LoadingState, Screen, ScreenHeader, ThemedText } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { useBookshelf } from '@/hooks/useBooks';
import { decorationInfo, type DecorationKind } from '@/constants/decorations';
import { shelfService } from '@/services/shelfService';
import { useTheme } from '@/theme';
import type { ShelfItem, ShelfWithBooks } from '@/types/book';

export default function BookshelfScreen() {
  const db = useSQLiteContext();
  const { colors, spacing, radius } = useTheme();
  const { data: shelves, loading, error, reload } = useBookshelf();
  const [decorating, setDecorating] = useState<ShelfWithBooks | null>(null);
  const { t, shelfName } = useI18n();

  const totalBooks = useMemo(() => (shelves ?? []).reduce((n, s) => n + s.books.length, 0), [shelves]);
  const missingSpines = useMemo(
    () => (shelves ?? []).reduce((n, s) => n + s.books.filter((b) => !b.spine).length, 0),
    [shelves],
  );

  const openAddBook = () => router.push('/add-book');
  const run = (task: Promise<void>) =>
    task.catch((e: unknown) => {
      Alert.alert(t('common.failed'), e instanceof Error ? e.message : t('common.error'));
    });

  const pressItem = (item: ShelfItem) => {
    if (item.type === 'book') {
      router.push({ pathname: '/book/[id]', params: { id: String(item.book.id) } });
      return;
    }
    const { decoration } = item;
    Alert.alert(t('deco.removeTitle', { name: t(decorationInfo(decoration.kind).labelKey) }), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('deco.remove'), style: 'destructive', onPress: () => run(shelfService.removeDecoration(db, decoration.id)) },
    ]);
  };
  const moveItem = (itemId: number, shelfId: number, index: number) => run(shelfService.moveItem(db, itemId, shelfId, index));
  const addDecoration = (kind: DecorationKind) => {
    if (decorating) run(shelfService.addDecoration(db, decorating.id, kind));
    setDecorating(null);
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
            onPressItem={pressItem}
            onAddDecoration={setDecorating}
            onMoveItem={moveItem}
            refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={colors.primary} />}
          />
        </View>
      ) : null}

      <DecorationPicker shelfName={decorating ? shelfName(decorating.name) : null} onPick={addDecoration} onClose={() => setDecorating(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hint: { flexDirection: 'row', borderWidth: StyleSheet.hairlineWidth, alignItems: 'flex-start' },
});
