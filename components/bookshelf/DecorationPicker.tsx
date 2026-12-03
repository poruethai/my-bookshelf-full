import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/components/common';
import { DECORATION_KINDS, SHELF_DECORATIONS, type DecorationKind } from '@/constants/decorations';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import { DecorationArt } from './DecorationArt';

const TILE = 76;

interface DecorationPickerProps {
  /** Name of the shelf being decorated, or null when closed */
  shelfName: string | null;
  onPick: (kind: DecorationKind) => void;
  onClose: () => void;
}

/** Grid of built-in decorations to put on a shelf. */
export function DecorationPicker({ shelfName, onPick, onClose }: DecorationPickerProps) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();

  return (
    <BottomSheet
      visible={shelfName !== null}
      onClose={onClose}
      title={t('deco.pickTitle', { name: shelfName ?? '' })}
      subtitle={t('deco.pickHint')}
    >
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.grid, { paddingHorizontal: spacing.lg, gap: spacing.sm }]}>
        {DECORATION_KINDS.map((kind) => {
          const info = SHELF_DECORATIONS[kind];
          const scale = Math.min(1, (TILE - 10) / Math.max(info.width, info.height));
          return (
            <Pressable
              key={kind}
              onPress={() => onPick(kind)}
              accessibilityRole="button"
              accessibilityLabel={t(info.labelKey)}
              style={({ pressed }) => [
                styles.tile,
                { borderRadius: radius.md, backgroundColor: pressed ? colors.surfaceSunken : colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.art}>
                <DecorationArt kind={kind} scale={scale} />
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', paddingBottom: 8 },
  tile: { width: TILE + 8, height: TILE + 8, justifyContent: 'center', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth },
  art: { height: TILE, justifyContent: 'center', alignItems: 'center' },
});
