import { View } from 'react-native';
import { useTheme } from '@/theme';

export function ProgressBar({ progress, color, height = 8 }: { progress: number; color?: string; height?: number }) {
  const { colors, radius } = useTheme();
  const pct = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
      style={{ height, backgroundColor: colors.surfaceSunken, borderRadius: radius.pill, overflow: 'hidden' }}
    >
      <View style={{ width: `${pct * 100}%`, height, backgroundColor: color ?? colors.accent, borderRadius: radius.pill }} />
    </View>
  );
}
