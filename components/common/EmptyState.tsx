import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { Button } from './Button';
import { ThemedText } from './ThemedText';

interface EmptyStateProps {
  icon: ComponentType<LucideProps>;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={[styles.root, { padding: spacing.xxl }]}>
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: colors.surfaceSunken, borderRadius: radius.pill, marginBottom: spacing.lg },
        ]}
      >
        <Icon size={32} color={colors.textSecondary} strokeWidth={1.6} />
      </View>
      <ThemedText variant="heading" align="center">
        {title}
      </ThemedText>
      {message ? (
        <ThemedText variant="body" color="textSecondary" align="center" style={{ marginTop: spacing.sm }}>
          {message}
        </ThemedText>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} style={{ marginTop: spacing.xl, minWidth: 200 }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconWrap: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
});
