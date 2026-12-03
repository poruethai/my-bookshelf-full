import { Pressable } from 'react-native';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  tone?: { fg: string; bg: string };
}

export function Chip({ label, selected = false, onPress, tone }: ChipProps) {
  const { colors, radius, spacing } = useTheme();
  const fg = selected ? (tone?.fg ?? colors.onPrimary) : colors.textSecondary;
  const bg = selected ? (tone?.bg ?? colors.primary) : colors.surface;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => ({
        backgroundColor: bg,
        borderColor: selected ? (tone?.fg ?? colors.primary) : colors.border,
        borderWidth: 1,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs + 2,
        marginRight: spacing.sm,
        marginBottom: spacing.sm,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <ThemedText variant="caption" style={{ color: fg, fontWeight: selected ? '700' : '500' }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}
