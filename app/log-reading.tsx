import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Check, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { Button, Chip, ErrorState, IconButton, LoadingState, Screen, ScreenHeader, TextField, ThemedText } from '@/components/common';
import { parseOptionalInt } from '@/constants/format';
import { useI18n } from '@/i18n/LanguageProvider';
import { useBook } from '@/hooks/useBooks';
import { readingService } from '@/services/readingService';
import { useTheme } from '@/theme';

export default function LogReadingScreen() {
  const { bookId: rawId } = useLocalSearchParams<{ bookId: string }>();
  const bookId = Number(rawId);
  const db = useSQLiteContext();
  const { spacing } = useTheme();
  const { t } = useI18n();
  const { data, loading, error, reload } = useBook(bookId);
  const book = data?.book ?? null;

  const [startPageInput, setStartPage] = useState<string | null>(null);
  const startPage = startPageInput ?? (book ? String(book.lastPageRead) : '');
  const [endPage, setEndPage] = useState('');
  const [minutes, setMinutes] = useState('');
  const [completedOverride, setMarkCompleted] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  const end = parseOptionalInt(endPage);
  // Default: tick "finished" when the end page reaches the last page; the user can override.
  const markCompleted = completedOverride ?? (!!book?.pageCount && typeof end === 'number' && end >= book.pageCount);

  const save = async () => {
    const start = parseOptionalInt(startPage);
    const mins = parseOptionalInt(minutes);
    if (typeof start !== 'number' || typeof end !== 'number') {
      Alert.alert(t('common.incomplete'), t('log.missing'));
      return;
    }
    if (mins === undefined) {
      Alert.alert(t('common.invalid'), t('log.minutesInvalid'));
      return;
    }
    const endedAt = new Date();
    const startedAt = new Date(endedAt.getTime() - (mins ?? 0) * 60_000);
    setSaving(true);
    try {
      await readingService.logSession(
        db,
        { bookId, startPage: start, endPage: end, startedAt: startedAt.toISOString(), endedAt: endedAt.toISOString() },
        { markCompleted },
      );
      router.back();
    } catch (e) {
      setSaving(false);
      Alert.alert(t('common.saveFailed'), e instanceof Error ? e.message : '');
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader
        overline="Reading log"
        title={t('common.logReading')}
        subtitle={book?.title}
        right={<IconButton icon={X} onPress={() => router.back()} accessibilityLabel={t('common.close')} />}
      />
      {loading && !data ? (
        <LoadingState />
      ) : error && !data ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : !book ? (
        <ErrorState title={t('common.bookNotFound')} message={t('common.bookMaybeDeleted')} retryLabel={t('common.back')} onRetry={() => router.back()} />
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={{ padding: spacing.xl }} keyboardShouldPersistTaps="handled">
            <TextField label={t('log.startPage')} value={startPage} onChangeText={(t) => setStartPage(t.replace(/\D/g, ''))} keyboardType="number-pad" />
            <TextField
              label={t('log.endPage')}
              required
              value={endPage}
              onChangeText={(t) => {
                setEndPage(t.replace(/\D/g, ''));
                setMarkCompleted(null);
              }}
              keyboardType="number-pad"
              autoFocus
              hint={book.pageCount ? t('log.totalPages', { count: book.pageCount }) : undefined}
            />
            <TextField
              label={t('log.minutes')}
              value={minutes}
              onChangeText={(t) => setMinutes(t.replace(/\D/g, ''))}
              keyboardType="number-pad"
            />
            <Chip label={markCompleted ? `✓ ${t('log.finished')}` : t('log.finished')} selected={markCompleted} onPress={() => setMarkCompleted(!markCompleted)} />
            {typeof end === 'number' && Number(startPage) < end ? (
              <ThemedText variant="caption" color="textSecondary" style={{ marginTop: spacing.sm }}>
                {t('log.pagesThisSession', { count: end - Number(startPage) })}
              </ThemedText>
            ) : null}
            <Button label={t('common.save')} icon={Check} onPress={save} loading={saving} style={{ marginTop: spacing.xl }} />
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
