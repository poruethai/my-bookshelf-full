import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  overline?: string;
  right?: ReactNode;
}

export function ScreenHeader({ title, subtitle, overline, right }: ScreenHeaderProps) {
  const { spacing } = useTheme();
  return (
    <View style={[styles.row, { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md }]}>
      <View style={styles.text}>
        {overline ? (
          <ThemedText variant="overline" color="textMuted">
            {overline}
          </ThemedText>
        ) : null}
        <ThemedText variant="title" accessibilityRole="header">
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText variant="caption" color="textSecondary">
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {right ? <View style={{ marginLeft: spacing.md }}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  text: {
    flex: 1,
    gap: 1,
  },
});
