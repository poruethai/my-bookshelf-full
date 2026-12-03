import { Star } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';

interface StarRatingProps {
  value: number | null;
  onChange?: (value: number | null) => void;
  size?: number;
}

/** Tap a star to rate 1–5; tap the current rating again to clear it. */
export function StarRating({ value, onChange, size = 26 }: StarRatingProps) {
  const { colors, palette } = useTheme();
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row' }} accessibilityRole="adjustable" accessibilityValue={{ min: 0, max: 5, now: value ?? 0 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = value !== null && n <= value;
        return (
          <Pressable
            key={n}
            disabled={!onChange}
            hitSlop={4}
            onPress={() => onChange?.(value === n ? null : n)}
            accessibilityLabel={t('common.stars', { count: n })}
            style={{ marginRight: 4 }}
          >
            <Star
              size={size}
              color={filled ? palette.amber : colors.borderStrong}
              fill={filled ? palette.amber : 'transparent'}
              strokeWidth={1.6}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
