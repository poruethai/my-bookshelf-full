import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { BookOpenText, Camera, Pencil, Trash2 } from 'lucide-react-native';
import { Alert, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookCover } from '@/components/books/BookCover';
import { NoteList } from '@/components/books/NoteList';
import {
  Button,
  Chip,
  ErrorState,
  IconButton,
  LoadingState,
  ProgressBar,
  Screen,
  SectionTitle,
  StarRating,
  StatusBadge,
  ThemedText,
} from '@/components/common';
import { formatDate, formatDateTime, formatNumber } from '@/constants/format';
import { statusKey } from '@/constants/readingStatus';
import { useI18n } from '@/i18n/LanguageProvider';
import { useImageUri } from '@/hooks/useImageUri';
import { useBook } from '@/hooks/useBooks';
import { bookService } from '@/services/bookService';
import { readingService } from '@/services/readingService';
import { useTheme } from '@/theme';
import { READING_STATUSES, type BookWithDetails, type ReadingStatus } from '@/types/book';

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bookId = Number(id);
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radius, status: statusColors, shadows } = useTheme();
  const { data, loading, error, reload } = useBook(bookId);
  const { t, shelfName } = useI18n();

  const book = data?.book ?? null;
  const spineUri = useImageUri(book?.spine?.filePath);

  const run = async (task: () => Promise<void>) => {
    try {
      await task();
    } catch (e) {
      Alert.alert(t('common.failed'), e instanceof Error ? e.message : t('common.error'));
    }
  };

  const confirmDelete = (target: BookWithDetails) =>
    Alert.alert(t('action.deleteTitle'), t('detail.deleteMessage', { title: target.title }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await bookService.deleteBook(db, target.id);
            router.back();
          }),
      },
    ]);

  const changeStatus = (status: ReadingStatus) => book && run(() => bookService.setStatus(db, book.id, status));
  const replaceImage = (target: 'cover' | 'spine') =>
    book && router.push({ pathname: '/camera', params: { target, bookId: String(book.id) } });

  if (loading && !data) {
    return (
      <Screen edges={['bottom']}>
        <LoadingState />
      </Screen>
    );
  }
  if (error && !data) {
    return (
      <Screen edges={['bottom']}>
        <ErrorState message={error.message} onRetry={reload} />
      </Screen>
    );
  }
  if (!book || !data) {
    return (
      <Screen edges={['bottom']}>
        <ErrorState title={t('common.bookNotFound')} message={t('common.bookMaybeDeleted')} retryLabel={t('common.back')} onRetry={() => router.back()} />
      </Screen>
    );
  }

  const progress = book.pageCount ? book.lastPageRead / book.pageCount : 0;
  const info: [string, string][] = [
    [t('detail.author'), book.author || '—'],
    [t('detail.publisher'), book.publisher ?? '—'],
    ['ISBN', book.isbn ?? '—'],
    [t('detail.pages'), book.pageCount ? t('common.pages', { count: formatNumber(book.pageCount) }) : '—'],
    [t('detail.category'), book.category ?? '—'],
    [t('detail.shelf'), book.shelfName ? shelfName(book.shelfName) : '—'],
    [t('detail.dateAdded'), formatDate(book.createdAt)],
  ];
  if (book.finishedAt) info.push([t('detail.finishedAt'), formatDate(book.finishedAt)]);

  return (
    <Screen edges={[]}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <View style={styles.row}>
              <IconButton icon={Pencil} accessibilityLabel={t('common.edit')} onPress={() => router.push({ pathname: '/book/edit/[id]', params: { id: String(book.id) } })} />
              <IconButton icon={Trash2} accessibilityLabel={t('action.deleteBook')} onPress={() => confirmDelete(book)} />
            </View>
          ),
        }}
      />
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: insets.bottom + spacing.xxl }}>
        {/* Images: front cover and real spine photo */}
        <View style={[styles.row, { alignItems: 'flex-end' }]}>
          <Pressable onPress={() => replaceImage('cover')} accessibilityLabel={book.cover ? t('detail.changeCover') : t('detail.addCover')}>
            <BookCover image={book.cover} title={book.title} width={130} height={190} />
          </Pressable>
          <View style={{ width: spacing.lg }} />
          <Pressable onPress={() => replaceImage('spine')} accessibilityLabel={book.spine ? t('detail.changeSpine') : t('detail.addSpine')}>
            {book.spine ? (
              <View style={[shadows.md, { borderRadius: 2 }]}>
                <Image
                  source={spineUri ? { uri: spineUri } : undefined}
                  style={{
                    height: 190,
                    width: Math.max(18, Math.min(80, 190 * ((book.spine.width ?? 1) / (book.spine.height ?? 6)))),
                    borderRadius: 2,
                  }}
                  resizeMode="cover"
                />
              </View>
            ) : (
              <View
                style={[
                  styles.spinePlaceholder,
                  { borderColor: colors.spinePlaceholder.border, backgroundColor: colors.spinePlaceholder.background, borderRadius: radius.sm },
                ]}
              >
                <Camera size={18} color={colors.spinePlaceholder.icon} />
                <ThemedText variant="caption" color="textMuted" align="center" style={{ marginTop: 4 }}>
                  {t('detail.addSpineShort')}
                </ThemedText>
              </View>
            )}
          </Pressable>
          <View style={[styles.flex, { marginLeft: spacing.lg }]}>
            <ThemedText variant="caption" color="textMuted">
              {t('detail.tapImage')}
            </ThemedText>
          </View>
        </View>

        <ThemedText variant="title" style={{ marginTop: spacing.xl }}>
          {book.title}
        </ThemedText>
        {book.author ? (
          <ThemedText variant="body" color="textSecondary">
            {book.author}
          </ThemedText>
        ) : null}
        <View style={{ marginTop: spacing.sm }}>
          <StatusBadge status={book.status} />
        </View>

        <SectionTitle>{t('detail.status')}</SectionTitle>
        <View style={styles.wrap}>
          {READING_STATUSES.map((s) => (
            <Chip key={s} label={t(statusKey(s))} selected={book.status === s} tone={statusColors[s]} onPress={() => changeStatus(s)} />
          ))}
        </View>

        <SectionTitle>{t('detail.rating')}</SectionTitle>
        <StarRating value={book.rating} onChange={(r) => run(() => bookService.setRating(db, book.id, r))} />

        <SectionTitle>{t('detail.progress')}</SectionTitle>
        {book.pageCount ? (
          <>
            <ProgressBar progress={progress} />
            <ThemedText variant="caption" color="textSecondary" style={{ marginTop: spacing.xs }}>
              {t('detail.progressText', { page: formatNumber(book.lastPageRead), total: formatNumber(book.pageCount), percent: Math.round(progress * 100) })}
            </ThemedText>
          </>
        ) : (
          <ThemedText variant="caption" color="textMuted">
            {t('detail.progressNoPages')}
          </ThemedText>
        )}
        <Button
          label={t('common.logReading')}
          icon={BookOpenText}
          variant="secondary"
          onPress={() => router.push({ pathname: '/log-reading', params: { bookId: String(book.id) } })}
          style={{ marginTop: spacing.md }}
        />

        <SectionTitle>{t('detail.info')}</SectionTitle>
        <View style={[styles.infoBox, { borderColor: colors.border, borderRadius: radius.lg }]}>
          {info.map(([label, value], index) => (
            <View
              key={label}
              style={[
                styles.infoRow,
                { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 2 },
                index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider },
              ]}
            >
              <ThemedText variant="caption" color="textMuted" style={{ width: 96 }}>
                {label}
              </ThemedText>
              <ThemedText variant="body" style={styles.flex} selectable>
                {value}
              </ThemedText>
            </View>
          ))}
        </View>

        {book.description ? (
          <>
            <SectionTitle>{t('detail.description')}</SectionTitle>
            <ThemedText variant="body" color="textSecondary">
              {book.description}
            </ThemedText>
          </>
        ) : null}

        <SectionTitle>{t('detail.notes')}</SectionTitle>
        <NoteList bookId={book.id} notes={data.notes} />

        <SectionTitle>{t('detail.history')}</SectionTitle>
        {data.sessions.length === 0 ? (
          <ThemedText variant="caption" color="textMuted">
            {t('common.noSessions')}
          </ThemedText>
        ) : (
          data.sessions.map((session) => (
            <Pressable
              key={session.id}
              onLongPress={() =>
                Alert.alert(t('detail.deleteSessionTitle'), t('detail.deleteSessionMessage'), [
                  { text: t('common.cancel'), style: 'cancel' },
                  { text: t('common.delete'), style: 'destructive', onPress: () => run(() => readingService.deleteSession(db, session.id)) },
                ])
              }
              style={[styles.infoRow, { paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider }]}
              accessibilityHint={t('detail.longPressDelete')}
            >
              <ThemedText variant="body" style={styles.flex}>
                {t('detail.sessionPages', { start: session.startPage, end: session.endPage })}
                <ThemedText variant="caption" color="textMuted">
                  {'  '}({t('common.pages', { count: session.endPage - session.startPage })})
                </ThemedText>
              </ThemedText>
              <ThemedText variant="caption" color="textMuted">
                {formatDateTime(session.startedAt)}
              </ThemedText>
            </Pressable>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  spinePlaceholder: { width: 44, height: 190, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  infoBox: { borderWidth: StyleSheet.hairlineWidth },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
});
