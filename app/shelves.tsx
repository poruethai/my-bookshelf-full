import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, EmptyState, ErrorState, LoadingState, Screen, ThemedText } from '@/components/common';
import { shelfBackgroundFor } from '@/constants/shelfBackgrounds';
import { woodToneFor } from '@/constants/shelfColors';
import { useI18n } from '@/i18n/LanguageProvider';
import { useShelves } from '@/hooks/useBooks';
import { shelfService } from '@/services/shelfService';
import { useTheme } from '@/theme';
import type { ShelfWithCount } from '@/types/book';

export default function ShelvesScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radius } = useTheme();
  const { data: shelves, loading, error, reload } = useShelves();
  const { t, shelfName } = useI18n();

  const run = async (task: () => Promise<void>) => {
    try {
      await task();
      return true;
    } catch (e) {
      Alert.alert(t('common.failed'), e instanceof Error ? e.message : t('common.error'));
      return false;
    }
  };

  const confirmDelete = (shelf: ShelfWithCount) => {
    if ((shelves?.length ?? 0) <= 1) {
      Alert.alert(t('shelves.deleteBlockedTitle'), t('error.lastShelf'));
      return;
    }
    const target = shelves?.find((s) => s.id !== shelf.id);
    Alert.alert(
      t('shelves.deleteTitle'),
      shelf.bookCount > 0
        ? t('shelves.deleteMove', { count: shelf.bookCount, name: shelfName(shelf.name), target: target ? shelfName(target.name) : '' })
        : t('shelves.deleteConfirm', { name: shelfName(shelf.name) }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('shelves.deleteShelf'), style: 'destructive', onPress: () => run(() => shelfService.delete(db, shelf.id, target?.id)) },
      ],
    );
  };

  return (
    <Screen edges={[]}>
      {loading && !shelves ? (
        <LoadingState />
      ) : error && !shelves ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : (
        <FlatList
          data={shelves ?? []}
          keyExtractor={(s) => String(s.id)}
          contentContainerStyle={{ padding: spacing.xl, paddingBottom: insets.bottom + 100 }}
          ListHeaderComponent={
            <ThemedText variant="caption" color="textSecondary" style={{ marginBottom: spacing.md }}>
              {t('shelves.orderHint')}
            </ThemedText>
          }
          ListEmptyComponent={<EmptyState icon={Plus} title={t('shelves.empty')} />}
          renderItem={({ item, index }) => {
            const tone = woodToneFor(item.color);
            const back = shelfBackgroundFor(item.background);
            return (
              <View
                style={[
                  styles.item,
                  { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md },
                ]}
              >
                <View style={[styles.preview, { backgroundColor: back.color, borderRadius: radius.xs }]}>
                  <View style={[styles.swatch, { backgroundColor: tone.plankFront, borderTopColor: tone.plankTop }]} />
                </View>
                <View style={[styles.flex, { marginLeft: spacing.md }]}>
                  <ThemedText variant="bodyStrong" numberOfLines={1}>
                    {shelfName(item.name)}
                  </ThemedText>
                  <ThemedText variant="caption" color="textMuted">
                    {t('common.books', { count: item.bookCount })} · {t(tone.labelKey)} · {t(back.labelKey)}
                  </ThemedText>
                </View>
                <IconAction icon={ChevronUp} label={t('shelves.moveUp')} disabled={index === 0} onPress={() => run(() => shelfService.move(db, item.id, -1))} />
                <IconAction
                  icon={ChevronDown}
                  label={t('shelves.moveDown')}
                  disabled={index === (shelves?.length ?? 0) - 1}
                  onPress={() => run(() => shelfService.move(db, item.id, 1))}
                />
                <IconAction icon={Pencil} label={t('shelves.rename')} onPress={() => router.push({ pathname: '/shelf-form', params: { id: String(item.id) } })} />
                <IconAction icon={Trash2} label={t('shelves.deleteShelf')} danger onPress={() => confirmDelete(item)} />
              </View>
            );
          }}
        />
      )}

      <View style={[styles.footer, { padding: spacing.lg, paddingBottom: insets.bottom + spacing.md, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <Button label={t('shelves.add')} icon={Plus} onPress={() => router.push('/shelf-form')} />
      </View>
    </Screen>
  );
}

function IconAction({
  icon: Icon,
  label,
  onPress,
  disabled,
  danger,
}: {
  icon: typeof Pencil;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={4} accessibilityLabel={label} accessibilityRole="button" style={[styles.iconAction, { opacity: disabled ? 0.3 : 1 }]}>
      <Icon size={20} color={danger ? colors.danger : colors.textSecondary} strokeWidth={1.8} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  item: { flexDirection: 'row', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth },
  preview: { width: 36, height: 28, justifyContent: 'flex-end', overflow: 'hidden' },
  swatch: { height: 10, borderTopWidth: 3 },
  iconAction: { width: 36, height: 40, alignItems: 'center', justifyContent: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: StyleSheet.hairlineWidth },
});