import type { ComponentType } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: ComponentType<LucideProps>;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  disabled = false,
  loading = false,
  style,
  accessibilityHint,
}: ButtonProps) {
  const { colors, radius, spacing } = useTheme();

  const palette: Record<ButtonVariant, { bg: string; pressed: string; fg: string; border: string }> = {
    primary: { bg: colors.primary, pressed: colors.primaryPressed, fg: colors.onPrimary, border: colors.primary },
    secondary: { bg: colors.surface, pressed: colors.surfaceSunken, fg: colors.primary, border: colors.borderStrong },
    ghost: { bg: 'transparent', pressed: colors.surfaceSunken, fg: colors.primary, border: 'transparent' },
    danger: { bg: colors.danger, pressed: colors.danger, fg: colors.onPrimary, border: colors.danger },
  };
  const tone = palette[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed ? tone.pressed : tone.bg,
          borderColor: tone.border,
          borderRadius: radius.md,
          paddingHorizontal: spacing.lg,
          opacity: isDisabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={tone.fg} />
      ) : (
        <View style={styles.content}>
          {Icon ? <Icon size={18} color={tone.fg} strokeWidth={2} style={{ marginRight: spacing.sm }} /> : null}
          <ThemedText variant="label" style={{ color: tone.fg }}>
            {label}
          </ThemedText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 46, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  content: { flexDirection: 'row', alignItems: 'center' },
});
