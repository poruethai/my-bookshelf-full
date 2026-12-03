import type { ComponentType } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight, type LucideProps } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

interface ActionRowProps {
  icon: ComponentType<LucideProps>;
  label: string;
  description?: string;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
  showChevron?: boolean;
}

export function ActionRow({ icon: Icon, label, description, onPress, destructive, disabled, showChevron }: ActionRowProps) {
  const { colors, spacing } = useTheme();
  const color = destructive ? colors.danger : colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.row,
        {
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.md,
          backgroundColor: pressed ? colors.surfaceSunken : 'transparent',
          opacity: disabled ? 0.4 : 1,
        },
      ]}
    >
      <Icon size={20} color={destructive ? colors.danger : colors.textSecondary} strokeWidth={1.8} />
      <View style={[styles.text, { marginLeft: spacing.lg }]}>
        <ThemedText variant="body" style={{ color }}>
          {label}
        </ThemedText>
        {description ? (
          <ThemedText variant="caption" color="textMuted">
            {description}
          </ThemedText>
        ) : null}
      </View>
      {showChevron ? <ChevronRight size={18} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
  text: { flex: 1 },
});
