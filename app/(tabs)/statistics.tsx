import { router } from 'expo-router';
import { ChartColumn } from 'lucide-react-native';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  MonthlyBars,
  ProgressBar,
  Screen,
  ScreenHeader,
  SectionTitle,
  StatTile,
  StatusBadge,
  ThemedText,
} from '@/components/common';
import { formatDateTime, formatNumber } from '@/constants/format';
import { useI18n } from '@/i18n/LanguageProvider';
import { useStatistics } from '@/hooks/useStatistics';
import { useTheme } from '@/theme';
import { READING_STATUSES } from '@/types/book';

export default function StatisticsScreen() {
  const { colors, spacing } = useTheme();
  const { t } = useI18n();
  const { data: stats, loading, error, reload } = useStatistics();
  const year = new Date().getFullYear();

  return (
    <Screen>
      <ScreenHeader overline="Statistics" title={t('stats.title')} subtitle={t('stats.subtitle')} />
      {loading && !stats ? (
        <LoadingState />
      ) : error && !stats ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : !stats || stats.totalBooks === 0 ? (
        <EmptyState icon={ChartColumn} title={t('stats.emptyTitle')} message={t('stats.emptyMessage')} />
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl }}
          refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={colors.primary} />}
        >
          <View style={[styles.grid, { borderBottomColor: colors.divider }]}>
            <StatTile label={t('stats.total')} value={formatNumber(stats.totalBooks)} unit={t('stats.unitBooks')} />
            <StatTile label={t('stats.completed')} value={formatNumber(stats.completedBooks)} unit={t('stats.unitBooks')} />
          </View>
          <View style={[styles.grid, { borderBottomColor: colors.divider }]}>
            <StatTile label={t('stats.reading')} value={formatNumber(stats.readingBooks)} unit={t('stats.unitBooks')} />
            <StatTile label={t('stats.pagesRead')} value={formatNumber(stats.totalPagesRead)} unit={t('stats.unitPages')} />
          </View>

          <SectionTitle
            right={
              <Pressable onPress={() => router.push('/settings')} hitSlop={8} accessibilityRole="button">
                <ThemedText variant="caption" color="primary">
                  {t('stats.setGoal')}
                </ThemedText>
              </Pressable>
            }
          >
            {t('stats.goalTitle', { year })}
          </SectionTitle>
          <ThemedText variant="body" style={{ marginBottom: spacing.sm }}>
            {t('stats.goalProgress', { done: stats.completedThisYear, goal: stats.yearlyGoal })}
          </ThemedText>
          <ProgressBar progress={stats.completedThisYear / Math.max(1, stats.yearlyGoal)} height={10} color={colors.success} />
          <ThemedText variant="caption" color="textMuted" style={{ marginTop: spacing.xs }}>
            {stats.completedThisYear >= stats.yearlyGoal
              ? t('stats.goalReached')
              : t('stats.goalRemaining', { count: stats.yearlyGoal - stats.completedThisYear })}
          </ThemedText>

          <SectionTitle>{t('stats.monthly')}</SectionTitle>
          <MonthlyBars data={stats.monthlyPages} />

          <SectionTitle>{t('stats.byStatus')}</SectionTitle>
          {READING_STATUSES.map((s) => (
            <View key={s} style={[styles.statusRow, { paddingVertical: spacing.xs }]}>
              <StatusBadge status={s} />
              <ThemedText variant="bodyStrong">{t('common.books', { count: stats.statusCounts[s] })}</ThemedText>
            </View>
          ))}

          <SectionTitle>{t('stats.recent')}</SectionTitle>
          {stats.recentSessions.length === 0 ? (
            <ThemedText variant="caption" color="textMuted">
              {t('common.noSessions')}
            </ThemedText>
          ) : (
            stats.recentSessions.map((session) => (
              <Pressable
                key={session.id}
                onPress={() => router.push({ pathname: '/book/[id]', params: { id: String(session.bookId) } })}
                style={[styles.sessionRow, { paddingVertical: spacing.sm, borderBottomColor: colors.divider }]}
                accessibilityRole="button"
              >
                <View style={styles.flex}>
                  <ThemedText variant="body" numberOfLines={1}>
                    {session.bookTitle}
                  </ThemedText>
                  <ThemedText variant="caption" color="textMuted">
                    {formatDateTime(session.startedAt)}
                  </ThemedText>
                </View>
                <ThemedText variant="bodyStrong" color="textSecondary">
                  {t('stats.sessionPages', { count: session.endPage - session.startPage })}
                </ThemedText>
              </Pressable>
            ))
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grid: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sessionRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
});
