import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Save, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WoodPlank } from '@/components/bookshelf/WoodPlank';
import { Button, ErrorState, IconButton, LoadingState, Screen, ScreenHeader, TextField, ThemedText } from '@/components/common';
import {
  DEFAULT_SHELF_BACKGROUND,
  isShelfBackgroundKey,
  SHELF_BACKGROUND_KEYS,
  SHELF_BACKGROUNDS,
  type ShelfBackgroundKey,
} from '@/constants/shelfBackgrounds';
import { SHELF_COLOR_KEYS, SHELF_WOOD_TONES, type ShelfColorKey } from '@/constants/shelfColors';
import { useI18n } from '@/i18n/LanguageProvider';
import { useShelves } from '@/hooks/useBooks';
import { shelfService } from '@/services/shelfService';
import { useTheme } from '@/theme';
import type { ShelfWithCount } from '@/types/book';

const DEFAULT_WOOD: ShelfColorKey = 'oak';

function isWoodKey(value: string | null): value is ShelfColorKey {
  return !!value && value in SHELF_WOOD_TONES;
}

export default function ShelfFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const shelfId = id ? Number(id) : null;
  const { data: shelves, loading, error, reload } = useShelves();
  const { t } = useI18n();
  const editing = shelfId !== null;
  const shelf = editing ? shelves?.find((s) => s.id === shelfId) : undefined;

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        overline={editing ? 'Edit Shelf' : 'New Shelf'}
        title={editing ? t('shelves.edit') : t('shelves.add')}
        right={<IconButton icon={X} onPress={() => router.back()} accessibilityLabel={t('common.close')} />}
      />
      {!editing ? (
        <ShelfForm />
      ) : loading && !shelves ? (
        <LoadingState />
      ) : error && !shelves ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : shelf ? (
        <ShelfForm shelf={shelf} />
      ) : (
        <ErrorState message={t('nav.notFound')} />
      )}
    </Screen>
  );
}

function ShelfForm({ shelf }: { shelf?: ShelfWithCount }) {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radius } = useTheme();
  const { t, shelfName } = useI18n();
  const [name, setName] = useState(shelf ? shelfName(shelf.name) : '');
  const [color, setColor] = useState<ShelfColorKey>(shelf && isWoodKey(shelf.color) ? shelf.color : DEFAULT_WOOD);
  const [background, setBackground] = useState<ShelfBackgroundKey>(
    shelf && isShelfBackgroundKey(shelf.background) ? shelf.background : DEFAULT_SHELF_BACKGROUND,
  );
  const [saving, setSaving] = useState(false);

  const tone = SHELF_WOOD_TONES[color];
  const back = SHELF_BACKGROUNDS[background];

  const save = async () => {
    setSaving(true);
    try {
      if (shelf) await shelfService.update(db, shelf.id, name, color, background);
      else await shelfService.create(db, name, color, background);
      router.back();
    } catch (e) {
      Alert.alert(t('common.failed'), e instanceof Error ? e.message : t('common.error'));
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: insets.bottom + 120 }}
      >
        <View style={[styles.preview, { borderRadius: radius.md, marginBottom: spacing.xl }]}>
          <View style={[styles.previewBack, { backgroundColor: back.color, padding: spacing.md }]}>
            <View style={[styles.plaque, { backgroundColor: back.plaque, borderColor: back.plaqueBorder }]}>
              <ThemedText variant="caption" numberOfLines={1} style={[styles.plaqueText, { color: back.text }]}>
                {name.trim() || t('shelves.namePlaceholder')}
              </ThemedText>
            </View>
          </View>
          <WoodPlank tone={tone} />
        </View>

        <TextField label={t('shelves.name')} value={name} onChangeText={setName} placeholder={t('shelves.namePlaceholder')} maxLength={40} />

        <ThemedText variant="label" color="textSecondary" style={{ marginBottom: spacing.sm }}>
          {t('shelves.wood')}
        </ThemedText>
        <View style={[styles.swatchGrid, { marginBottom: spacing.xl }]}>
          {SHELF_COLOR_KEYS.map((key) => {
            const option = SHELF_WOOD_TONES[key];
            const selected = key === color;
            return (
              <Pressable
                key={key}
                onPress={() => setColor(key)}
                accessibilityRole="button"
                accessibilityLabel={t(option.labelKey)}
                accessibilityState={{ selected }}
                style={[styles.swatchItem, { marginRight: spacing.lg }]}
              >
                <View
                  style={[
                    styles.woodSwatch,
                    {
                      backgroundColor: option.plankFront,
                      borderTopColor: option.plankTop,
                      borderWidth: selected ? 2 : 0,
                      borderColor: colors.primary,
                    },
                  ]}
                />
                <ThemedText variant="caption" color={selected ? 'primary' : 'textMuted'}>
                  {t(option.labelKey)}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        <ThemedText variant="label" color="textSecondary" style={{ marginBottom: spacing.sm }}>
          {t('shelves.background')}
        </ThemedText>
        <View style={styles.swatchGrid}>
          {SHELF_BACKGROUND_KEYS.map((key) => {
            const option = SHELF_BACKGROUNDS[key];
            const selected = key === background;
            return (
              <Pressable
                key={key}
                onPress={() => setBackground(key)}
                accessibilityRole="button"
                accessibilityLabel={t(option.labelKey)}
                accessibilityState={{ selected }}
                style={[styles.swatchItem, { marginRight: spacing.lg }]}
              >
                <View
                  style={[
                    styles.backSwatch,
                    {
                      backgroundColor: option.color,
                      borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
                      borderColor: selected ? colors.primary : colors.borderStrong,
                    },
                  ]}
                >
                  <View style={[styles.backSwatchPlank, { backgroundColor: tone.plankFront, borderTopColor: tone.plankTop }]} />
                </View>
                <ThemedText variant="caption" color={selected ? 'primary' : 'textMuted'}>
                  {t(option.labelKey)}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { backgroundColor: colors.background, borderTopColor: colors.border, padding: spacing.lg, paddingBottom: insets.bottom + spacing.md },
        ]}
      >
        <Button label={t('common.save')} icon={Save} onPress={save} loading={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  preview: { overflow: 'hidden' },
  previewBack: { height: 96, justifyContent: 'flex-start' },
  plaque: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2, maxWidth: '80%' },
  plaqueText: { fontWeight: '600', letterSpacing: 0.3 },
  swatchGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  swatchItem: { alignItems: 'center' },
  woodSwatch: { width: 56, height: 24, borderTopWidth: 5, borderRadius: 3 },
  backSwatch: { width: 56, height: 36, borderRadius: 3, justifyContent: 'flex-end', overflow: 'hidden' },
  backSwatchPlank: { height: 8, borderTopWidth: 2 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: StyleSheet.hairlineWidth },
});