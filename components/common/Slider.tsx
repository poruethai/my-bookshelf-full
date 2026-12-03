import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
}

/** Lightweight slider built on gesture-handler (no extra dependency). */
export function Slider({ label, value, min, max, step = 0.01, onChange, formatValue }: SliderProps) {
  const { colors, radius, spacing } = useTheme();
  const [width, setWidth] = useState(0);

  const toValue = (x: number) => {
    if (width <= 0) return value;
    const ratio = Math.max(0, Math.min(1, x / width));
    const raw = min + ratio * (max - min);
    return Math.round(raw / step) * step;
  };

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onBegin((e) => onChange(toValue(e.x)))
    .onUpdate((e) => onChange(toValue(e.x)));

  const ratio = (value - min) / (max - min);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const adjustBy = (delta: number) => onChange(Math.max(min, Math.min(max, Math.round((value + delta) / step) * step)));

  return (
    <View style={{ marginBottom: spacing.lg }}>
      <View style={styles.labelRow}>
        <ThemedText variant="label" color="textSecondary">
          {label}
        </ThemedText>
        <ThemedText variant="caption" color="textMuted">
          {formatValue ? formatValue(value) : value.toFixed(2)}
        </ThemedText>
      </View>
      <GestureDetector gesture={pan}>
        <View
          onLayout={onLayout}
          style={styles.hitArea}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ text: formatValue ? formatValue(value) : String(value) }}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === 'increment') adjustBy((max - min) / 20);
            if (e.nativeEvent.actionName === 'decrement') adjustBy(-(max - min) / 20);
          }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        >
          <View style={[styles.track, { backgroundColor: colors.surfaceSunken, borderRadius: radius.pill }]}>
            <View
              style={{
                width: `${Math.max(0, Math.min(1, ratio)) * 100}%`,
                height: '100%',
                backgroundColor: colors.accent,
                borderRadius: radius.pill,
              }}
            />
          </View>
          <View
            pointerEvents="none"
            style={[
              styles.thumb,
              {
                left: Math.max(0, Math.min(1, ratio)) * width - 12,
                backgroundColor: colors.surfaceRaised,
                borderColor: colors.primary,
              },
            ]}
          />
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  hitArea: { height: 32, justifyContent: 'center' },
  track: { height: 6, overflow: 'hidden' },
  thumb: { position: 'absolute', width: 24, height: 24, borderRadius: 12, borderWidth: 2, top: 4 },
});
