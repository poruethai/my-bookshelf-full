import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.sm }}>
      <ThemedText variant="overline" color="textMuted" style={{ flex: 1 }}>
        {children}
      </ThemedText>
      {right}
    </View>
  );
}
