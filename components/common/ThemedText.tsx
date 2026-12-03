import { Text, type TextProps } from 'react-native';
import { useTheme, type ThemeColors, type TypographyVariant } from '@/theme';

type TextColorToken = {
  [K in keyof ThemeColors]: ThemeColors[K] extends string ? K : never;
}[keyof ThemeColors];

export interface ThemedTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColorToken;
  align?: 'left' | 'center' | 'right';
}

export function ThemedText({
  variant = 'body',
  color = 'text',
  align,
  style,
  ...rest
}: ThemedTextProps) {
  const { typography, colors } = useTheme();
  return (
    <Text
      style={[typography[variant], { color: colors[color] }, align ? { textAlign: align } : null, style]}
      {...rest}
    />
  );
}
