import { router } from 'expo-router';
import { Library, Plus, Rows3, Search, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { BookListItem } from '@/components/books/BookListItem';
import { Chip, EmptyState, ErrorState, IconButton, LoadingState, Screen, ScreenHeader, ThemedText } from '@/components/common';
import { statusKey } from '@/constants/readingStatus';
import type { TranslationKey } from '@/i18n';
import { useI18n } from '@/i18n/LanguageProvider';
import { useBooks } from '@/hooks/useBooks';
import { useTheme } from '@/theme';
import { READING_STATUSES, type BookSortKey, type BookWithDetails, type ReadingStatus } from '@/types/book';

const SORTS: { key: BookSortKey; label: TranslationKey }[] = [
  { key: 'created_at', label: 'library.sortDate' },
  { key: 'title', label: 'library.sortTitle' },
  { key: 'author', label: 'library.sortAuthor' },
];

export default function LibraryScreen() {
  const { colors, spacing, radius, typography, status: statusColors } = useTheme();
  const { t } = useI18n();
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ReadingStatus | null>(null);
  const [sort, setSort] = useState<BookSortKey>('created_at');

  // Debounce typing so each keystroke doesn't hit the database
  useEffect(() => {
    const handle = setTimeout(() => setSearch(searchText), 200);
    return () => clearTimeout(handle);
  }, [searchText]);

  const { data: books, loading, error, reload } = useBooks({ search, status, sort });
  const filtering = search.trim().length > 0 || status !== null;

  const openBook = (book: BookWithDetails) => router.push({ pathname: '/book/[id]', params: { id: String(book.id) } });

  return (
    <Screen>
      <ScreenHeader
        overline="Library"
        title={t('tabs.library')}
        subtitle={books ? t(filtering ? 'library.countFiltered' : 'library.count', { count: books.length }) : undefined}
        right={
          <View style={[styles.row, { gap: 8 }]}>
            <IconButton icon={Rows3} onPress={() => router.push('/shelves')} accessibilityLabel={t('common.manageShelves')} />
            <IconButton icon={Plus} variant="filled" onPress={() => router.push('/add-book')} accessibilityLabel={t('common.addBook')} />
          </View>
        }
      />

      <View style={{ paddingHorizontal: spacing.xl }}>
        <View
          style={[
            styles.search,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md },
          ]}
        >
          <Search size={18} color={colors.textMuted} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder={t('library.search')}
            placeholderTextColor={colors.textMuted}
            style={[typography.body, styles.searchInput, { color: colors.text, marginLeft: spacing.sm }]}
            returnKeyType="search"
            accessibilityLabel={t('library.searchLabel')}
            autoCorrect={false}
          />
          {searchText ? (
            <Pressable onPress={() => setSearchText('')} hitSlop={8} accessibilityLabel={t('library.clearSearch')}>
              <X size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.md }}>
          <Chip label={t('library.all')} selected={status === null} onPress={() => setStatus(null)} />
          {READING_STATUSES.map((s) => (
            <Chip
              key={s}
              label={t(statusKey(s))}
              selected={status === s}
              tone={statusColors[s]}
              onPress={() => setStatus(status === s ? null : s)}
            />
          ))}
        </ScrollView>
        <View style={[styles.row, { paddingHorizontal: spacing.xl, paddingBottom: spacing.sm }]}>
          <ThemedText variant="caption" color="textMuted" style={{ marginRight: spacing.sm }}>
            {t('library.sortBy')}
          </ThemedText>
          {SORTS.map((s) => (
            <Pressable key={s.key} onPress={() => setSort(s.key)} hitSlop={6} style={{ marginRight: spacing.md }} accessibilityRole="button" accessibilityState={{ selected: sort === s.key }}>
              <ThemedText variant="caption" style={{ color: sort === s.key ? colors.primary : colors.textMuted, fontWeight: sort === s.key ? '700' : '400' }}>
                {t(s.label)}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      {loading && !books ? (
        <LoadingState />
      ) : error && !books ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : books && books.length === 0 ? (
        filtering ? (
          <EmptyState icon={Search} title={t('library.noResultsTitle')} message={t('library.noResultsMessage')} />
        ) : (
          <EmptyState
            icon={Library}
            title={t('library.emptyTitle')}
            message={t('library.emptyMessage')}
            actionLabel={t('common.addBook')}
            onAction={() => router.push('/add-book')}
          />
        )
      ) : (
        <FlatList
          data={books ?? []}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <BookListItem book={item} onPress={openBook} />}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: spacing.xxl }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, height: 44 },
  searchInput: { flex: 1, paddingVertical: 0 },
});
