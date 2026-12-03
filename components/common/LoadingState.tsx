import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

export function LoadingState({ message: custom }: { message?: string }) {
  const { colors, spacing } = useTheme();
  const { t } = useI18n();
  const message = custom ?? t('common.loading');
  return (
    <View style={styles.root} accessibilityRole="progressbar" accessibilityLabel={message}>
      <ActivityIndicator size="large" color={colors.primary} />
      <ThemedText variant="caption" color="textSecondary" style={{ marginTop: spacing.md }}>
        {message}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
