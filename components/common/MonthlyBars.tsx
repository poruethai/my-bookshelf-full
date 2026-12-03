import { StyleSheet, View } from 'react-native';
import { formatMonth, formatNumber } from '@/constants/format';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import type { MonthlyPages } from '@/types/statistics';
import { ThemedText } from './ThemedText';

/**
 * Single-series column chart of pages read per month.
 * One hue, thin rounded columns on a recessive baseline; value labels only on
 * non-zero months; the month list doubles as the accessible table.
 */
export function MonthlyBars({ data, height = 120 }: { data: MonthlyPages[]; height?: number }) {
  const { colors, palette, spacing } = useTheme();
  const { t } = useI18n();
  const max = Math.max(1, ...data.map((d) => d.pages));
  const summary = data.map((d) => `${formatMonth(d.month)} ${t('common.pages', { count: d.pages })}`).join(', ');

  return (
    <View accessible accessibilityLabel={t('stats.monthlyLabel', { summary })}>
      <View style={[styles.plot, { height, borderBottomColor: colors.border }]}>
        {data.map((d) => {
          const h = d.pages > 0 ? Math.max(4, (d.pages / max) * (height - 20)) : 0;
          return (
            <View key={d.month} style={styles.col}>
              {d.pages > 0 ? (
                <ThemedText variant="caption" color="textSecondary" style={styles.value}>
                  {formatNumber(d.pages)}
                </ThemedText>
              ) : null}
              <View style={[styles.bar, { height: h, backgroundColor: palette.walnut500 }]} />
            </View>
          );
        })}
      </View>
      <View style={[styles.labels, { marginTop: spacing.xs }]}>
        {data.map((d) => (
          <ThemedText key={d.month} variant="caption" color="textMuted" align="center" style={styles.col}>
            {formatMonth(d.month)}
          </ThemedText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: StyleSheet.hairlineWidth },
  col: { flex: 1, alignItems: 'center' },
  value: { fontSize: 11, marginBottom: 2 },
  bar: { width: 18, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  labels: { flexDirection: 'row' },
});
