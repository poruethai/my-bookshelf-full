import { StyleSheet, View } from 'react-native';
import { statusKey } from '@/constants/readingStatus';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import type { ReadingStatus } from '@/types/book';
import { ThemedText } from './ThemedText';

export function StatusBadge({ status }: { status: ReadingStatus }) {
  const { status: statusColors, radius, spacing } = useTheme();
  const { t } = useI18n();
  const tone = statusColors[status];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: tone.bg, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xxs },
      ]}
    >
      <ThemedText variant="caption" style={{ color: tone.fg, fontWeight: '600' }}>
        {t(statusKey(status))}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start' },
});
