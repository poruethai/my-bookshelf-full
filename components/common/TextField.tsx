import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string | null;
  hint?: string;
  required?: boolean;
}

export function TextField({ label, error, hint, required, style, multiline, ...rest }: TextFieldProps) {
  const { colors, radius, spacing, typography } = useTheme();
  return (
    <View style={{ marginBottom: spacing.lg }}>
      <ThemedText variant="label" color="textSecondary" style={{ marginBottom: spacing.xs }}>
        {label}
        {required ? <ThemedText variant="label" color="danger"> *</ThemedText> : null}
      </ThemedText>
      <TextInput
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        accessibilityLabel={label}
        style={[
          typography.body,
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.surfaceRaised,
            borderColor: error ? colors.danger : colors.border,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
            minHeight: multiline ? 96 : 46,
            textAlignVertical: multiline ? 'top' : 'center',
            lineHeight: multiline ? 23 : undefined,
            includeFontPadding: false,
            paddingVertical: multiline ? spacing.sm : 0,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <ThemedText variant="caption" color="danger" style={{ marginTop: spacing.xs }}>
          {error}
        </ThemedText>
      ) : hint ? (
        <ThemedText variant="caption" color="textMuted" style={{ marginTop: spacing.xs }}>
          {hint}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1 },
});
