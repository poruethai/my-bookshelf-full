import type { ComponentType } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { useTheme } from '@/theme';

interface IconButtonProps {
  icon: ComponentType<LucideProps>;
  onPress: () => void;
  accessibilityLabel: string;
  variant?: 'filled' | 'plain';
}

export function IconButton({ icon: Icon, onPress, accessibilityLabel, variant = 'plain' }: IconButtonProps) {
  const { colors, radius } = useTheme();
  const filled = variant === 'filled';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        {
          borderRadius: radius.pill,
          backgroundColor: filled
            ? pressed
              ? colors.primaryPressed
              : colors.primary
            : pressed
              ? colors.surfaceSunken
              : 'transparent',
        },
      ]}
    >
      <Icon size={22} color={filled ? colors.onPrimary : colors.primary} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
