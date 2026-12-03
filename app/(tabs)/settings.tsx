import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Download, Languages, Minus, Plus, Rows3, ShieldCheck, Upload } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ActionRow, Chip, LoadingState, Screen, ScreenHeader, SectionTitle, ThemedText } from '@/components/common';
import { APP_NAME, PRIVACY_PROMISES } from '@/constants/app';
import { LANGUAGE_NAMES, LANGUAGES } from '@/i18n';
import { useI18n } from '@/i18n/LanguageProvider';
import { useStatistics } from '@/hooks/useStatistics';
import { exportBackup, pickBackup, restoreBackup } from '@/services/backupService';
import { readingService } from '@/services/readingService';
import { useTheme } from '@/theme';

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const { colors, spacing, radius } = useTheme();
  const version = Constants.expoConfig?.version ?? '—';
  const { data: stats } = useStatistics();
  const [goalOverride, setGoal] = useState<number | null>(null);
  const goal = goalOverride ?? stats?.yearlyGoal ?? null;
  const [busy, setBusy] = useState<string | null>(null);
  const { t, language, setLanguage } = useI18n();

  const changeGoal = async (delta: number) => {
    const next = Math.max(1, Math.min(1000, (goal ?? 12) + delta));
    setGoal(next);
    try {
      await readingService.setYearlyGoal(db, next);
    } catch (e) {
      Alert.alert(t('common.saveFailed'), e instanceof Error ? e.message : '');
    }
  };

  const doExport = async () => {
    setBusy(t('settings.exporting'));
    try {
      const result = await exportBackup(db);
      if (!result.shared) Alert.alert(t('settings.exportDone'), t('settings.exportSavedAt', { path: result.fileUri }));
    } catch (e) {
      Alert.alert(t('settings.exportFailed'), e instanceof Error ? e.message : '');
    } finally {
      setBusy(null);
    }
  };

  const doImport = async () => {
    try {
      const backup = await pickBackup();
      if (!backup) return;
      Alert.alert(
        t('settings.restoreTitle'),
        t('settings.restoreMessage', { books: backup.data.books.length, images: backup.data.book_images.length }),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('settings.restore'),
            style: 'destructive',
            onPress: async () => {
              setBusy(t('settings.restoring'));
              try {
                await restoreBackup(db, backup);
                setGoal(null);
                Alert.alert(t('settings.restoreDone'), t('settings.restoreDoneMessage'));
              } catch (e) {
                Alert.alert(t('settings.restoreFailed'), e instanceof Error ? e.message : '');
              } finally {
                setBusy(null);
              }
            },
          },
        ],
      );
    } catch (e) {
      Alert.alert(t('settings.openFileFailed'), e instanceof Error ? e.message : '');
    }
  };

  const box = [styles.section, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }];

  return (
    <Screen>
      <ScreenHeader overline="Settings" title={t('settings.title')} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl }}>
        <SectionTitle>{t('settings.language')}</SectionTitle>
        <View style={[box, styles.goalRow, { padding: spacing.lg, paddingBottom: spacing.sm }]}>
          <Languages size={20} color={colors.textSecondary} strokeWidth={1.8} style={{ marginRight: spacing.md, marginBottom: spacing.sm }} />
          <View style={[styles.flex, styles.wrap]}>
            {LANGUAGES.map((lang) => (
              <Chip
                key={lang}
                label={LANGUAGE_NAMES[lang]}
                selected={language === lang}
                onPress={() => {
                  setLanguage(lang).catch((e: unknown) => Alert.alert(t('common.saveFailed'), e instanceof Error ? e.message : ''));
                }}
              />
            ))}
          </View>
        </View>

        <SectionTitle>{t('settings.goal')}</SectionTitle>
        <View style={[box, styles.goalRow, { padding: spacing.lg }]}>
          <ThemedText variant="body" style={styles.flex}>
            {t('settings.goalLabel')}
          </ThemedText>
          <Stepper icon={Minus} label={t('settings.goalDecrease')} onPress={() => changeGoal(-1)} />
          <ThemedText variant="heading" style={{ minWidth: 48, textAlign: 'center' }}>
            {goal ?? '—'}
          </ThemedText>
          <Stepper icon={Plus} label={t('settings.goalIncrease')} onPress={() => changeGoal(1)} />
        </View>

        <SectionTitle>{t('settings.librarySection')}</SectionTitle>
        <View style={box}>
          <ActionRow icon={Rows3} label={t('common.manageShelves')} description={t('settings.manageShelvesHint')} showChevron onPress={() => router.push('/shelves')} />
        </View>

        <SectionTitle>{t('settings.backupSection')}</SectionTitle>
        <View style={box}>
          <ActionRow
            icon={Upload}
            label={t('settings.export')}
            description={t('settings.exportHint')}
            onPress={doExport}
            disabled={!!busy}
          />
          <ActionRow
            icon={Download}
            label={t('settings.import')}
            description={t('settings.importHint')}
            onPress={doImport}
            disabled={!!busy}
          />
        </View>

        <SectionTitle>{t('settings.privacy')}</SectionTitle>
        <View style={[box, { padding: spacing.lg }]}>
          {PRIVACY_PROMISES.map((item) => (
            <View key={item} style={[styles.row, { paddingVertical: spacing.sm }]}>
              <ShieldCheck size={18} color={colors.success} strokeWidth={1.8} />
              <ThemedText variant="body" style={[styles.flex, { marginLeft: spacing.md }]}>
                {t(item)}
              </ThemedText>
            </View>
          ))}
        </View>

        <SectionTitle>{t('settings.about')}</SectionTitle>
        <View style={[box, { padding: spacing.lg }]}>
          <ThemedText variant="subheading">{APP_NAME}</ThemedText>
          <ThemedText variant="caption" color="textSecondary">
            {t('settings.version', { version })}
          </ThemedText>
        </View>
      </ScrollView>
      {busy ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(251,247,240,0.85)' }]}>
          <LoadingState message={busy} />
        </View>
      ) : null}
    </Screen>
  );
}

function Stepper({ icon: Icon, label, onPress }: { icon: typeof Plus; label: string; onPress: () => void }) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={6}
      style={({ pressed }) => [styles.stepper, { borderColor: colors.borderStrong, borderRadius: radius.pill, backgroundColor: pressed ? colors.surfaceSunken : colors.surfaceRaised }]}
    >
      <Icon size={18} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  goalRow: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  stepper: { width: 36, height: 36, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
