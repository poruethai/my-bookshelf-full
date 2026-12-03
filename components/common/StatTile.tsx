import { View } from 'react-native';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

export function StatTile({ label, value, unit }: { label: string; value: string; unit?: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flex: 1, paddingVertical: spacing.md }} accessible accessibilityLabel={`${label} ${value} ${unit ?? ''}`}>
      <ThemedText variant="caption" color="textMuted">
        {label}
      </ThemedText>
      <ThemedText variant="title">
        {value}
        {unit ? (
          <ThemedText variant="caption" color="textSecondary">
            {' '}
            {unit}
          </ThemedText>
        ) : null}
      </ThemedText>
    </View>
  );
}
