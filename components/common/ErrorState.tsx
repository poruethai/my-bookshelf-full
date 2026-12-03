import { CircleAlert } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import { Button } from './Button';
import { ThemedText } from './ThemedText';

interface ErrorStateProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export function ErrorState({ title: customTitle, message, retryLabel: customRetry, onRetry }: ErrorStateProps) {
  const { colors, spacing } = useTheme();
  const { t } = useI18n();
  const title = customTitle ?? t('common.error');
  const retryLabel = customRetry ?? t('common.retry');
  return (
    <View style={[styles.root, { padding: spacing.xxl }]} accessibilityRole="alert">
      <CircleAlert size={36} color={colors.danger} strokeWidth={1.6} />
      <ThemedText variant="heading" align="center" style={{ marginTop: spacing.md }}>
        {title}
      </ThemedText>
      <ThemedText variant="body" color="textSecondary" align="center" style={{ marginTop: spacing.sm }}>
        {message}
      </ThemedText>
      {onRetry ? (
        <Button label={retryLabel} variant="secondary" onPress={onRetry} style={{ marginTop: spacing.xl }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
