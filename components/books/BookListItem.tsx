import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ProgressBar, StatusBadge, ThemedText } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import type { BookWithDetails } from '@/types/book';
import { BookCover } from './BookCover';

interface BookListItemProps {
  book: BookWithDetails;
  onPress: (book: BookWithDetails) => void;
  onLongPress?: (book: BookWithDetails) => void;
  showProgress?: boolean;
}

export const BookListItem = memo(function BookListItem({ book, onPress, onLongPress, showProgress }: BookListItemProps) {
  const { colors, spacing } = useTheme();
  const { t, shelfName } = useI18n();
  const progress = book.pageCount ? book.lastPageRead / book.pageCount : 0;
  return (
    <Pressable
      onPress={() => onPress(book)}
      onLongPress={onLongPress ? () => onLongPress(book) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${book.title} ${book.author}`}
      style={({ pressed }) => [
        styles.row,
        {
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.md,
          backgroundColor: pressed ? colors.surfaceSunken : 'transparent',
          borderBottomColor: colors.divider,
        },
      ]}
    >
      <BookCover image={book.cover} title={book.title} width={52} height={76} />
      <View style={[styles.text, { marginLeft: spacing.lg }]}>
        <ThemedText variant="bodyStrong" numberOfLines={2}>
          {book.title}
        </ThemedText>
        {book.author ? (
          <ThemedText variant="caption" color="textSecondary" numberOfLines={1}>
            {book.author}
          </ThemedText>
        ) : null}
        <View style={[styles.meta, { marginTop: spacing.xs }]}>
          <StatusBadge status={book.status} />
          {book.shelfName ? (
            <ThemedText variant="caption" color="textMuted" numberOfLines={1} style={{ marginLeft: spacing.sm, flexShrink: 1 }}>
              · {shelfName(book.shelfName)}
            </ThemedText>
          ) : null}
        </View>
        {showProgress && book.pageCount ? (
          <View style={{ marginTop: spacing.sm }}>
            <ProgressBar progress={progress} height={6} />
            <ThemedText variant="caption" color="textMuted" style={{ marginTop: 2 }}>
              {t('list.progress', { page: book.lastPageRead, total: book.pageCount, percent: Math.round(progress * 100) })}
            </ThemedText>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  text: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center' },
});
