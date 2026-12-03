import { StyleSheet, View } from 'react-native';
import type { WoodTone } from '@/constants/shelfColors';
import { useTheme } from '@/theme';

/** The horizontal wooden board books stand on: top face, front edge and cast shadow. */
export function WoodPlank({ tone }: { tone: WoodTone }) {
  const { bookshelf, colors, shadows } = useTheme();
  return (
    <View style={shadows.plank}>
      <View style={{ height: bookshelf.plankLipHeight, backgroundColor: tone.plankTop }} />
      <View style={{ height: bookshelf.plankThickness, backgroundColor: tone.plankFront }}>
        {/* Wood grain: a few faint streaks, no images or gradients needed */}
        <View style={[styles.grain, { top: 3, left: '6%', right: '38%', backgroundColor: colors.wood.grainLight }]} />
        <View style={[styles.grain, { top: 7, left: '30%', right: '8%', backgroundColor: colors.wood.grainDark }]} />
        <View style={[styles.grain, { top: 11, left: '12%', right: '55%', backgroundColor: colors.wood.grainDark }]} />
        <View style={[styles.grain, { top: 12, left: '62%', right: '14%', backgroundColor: colors.wood.grainLight }]} />
      </View>
      <View style={{ height: 2, backgroundColor: tone.plankEdge }} />
    </View>
  );
}

const styles = StyleSheet.create({
  grain: { position: 'absolute', height: 1, borderRadius: 1 },
});
