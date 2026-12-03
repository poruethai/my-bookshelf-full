import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Check, Crop, Maximize, RotateCcw, RotateCw, Scan, X } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AdjustPreview } from '@/components/books/AdjustPreview';
import { QuadCropEditor, type QuadCropEditorHandle } from '@/components/books/QuadCropEditor';
import { Button, ErrorState, IconButton, LoadingState, Slider, ThemedText } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { translate } from '@/i18n';
import { bookService } from '@/services/bookService';
import { applyAdjustments } from '@/services/imageAdjustService';
import { NO_ADJUSTMENTS } from '@/services/imageAdjustments';
import { MAX_LONG_SIDE, getImageSize, processImage } from '@/services/imageService';
import { quadFromRect, type Quad } from '@/services/perspective';
import { warpQuad } from '@/services/perspectiveService';
import { getSpineDetector } from '@/services/spineDetection';
import { imageDraftStore } from '@/stores/imageDraftStore';
import { useTheme } from '@/theme';
import { isBookImageType } from '@/types/book';
import type { DraftImage, ImageAdjustments, ImageTarget } from '@/types/image';

type Step = 'crop' | 'adjust';

/** Working copy cap: big enough for precise cropping, small enough to stay responsive. */
const WORKING_LONG_SIDE = 2400;

export default function ImageEditorScreen() {
  const params = useLocalSearchParams<{ uri: string; target: string; bookId?: string }>();
  const target: ImageTarget = isBookImageType(params.target) ? params.target : 'spine';
  const bookId = params.bookId ? Number(params.bookId) : null;
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors, spacing, palette } = useTheme();
  const editorRef = useRef<QuadCropEditorHandle>(null);
  const { t } = useI18n();

  const [working, setWorking] = useState<DraftImage | null>(null);
  const [initialQuad, setInitialQuad] = useState<Quad | null>(null);
  const [step, setStep] = useState<Step>('crop');
  const [cropped, setCropped] = useState<DraftImage | null>(null);
  const [adjustments, setAdjustments] = useState<ImageAdjustments>(NO_ADJUSTMENTS);
  const [busy, setBusy] = useState<string | null>(() => translate('editor.preparing'));
  const [error, setError] = useState<string | null>(null);

  const prepare = useCallback(
    async (image: DraftImage) => {
      setWorking(image);
      const suggestion = await getSpineDetector().suggestCrop({ ...image, target });
      setInitialQuad(suggestion ? quadFromRect(suggestion) : null);
    },
    [target],
  );

  // Normalise orientation/size once so crop coordinates match exactly what we see.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!params.uri) throw new Error(translate('editor.noImage'));
        const size = await getImageSize(params.uri);
        const normalised = await processImage(params.uri, size, { maxLongSide: WORKING_LONG_SIDE, compress: 0.95 });
        if (!cancelled) await prepare(normalised);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : translate('editor.openFailed'));
      } finally {
        if (!cancelled) setBusy(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.uri, prepare]);

  const rotate = async (degrees: number) => {
    if (!working) return;
    setBusy(t('editor.rotating'));
    try {
      const rotated = await processImage(working.uri, working, { rotate: degrees, compress: 0.95 });
      await prepare(rotated);
    } catch (e) {
      Alert.alert(t('editor.rotateFailed'), e instanceof Error ? e.message : '');
    } finally {
      setBusy(null);
    }
  };

  const goToAdjust = async () => {
    if (!working || !editorRef.current) return;
    setBusy(t('editor.cropping'));
    try {
      // cut out the four-corner area and straighten it into a flat rectangle
      const result = await warpQuad(working, editorRef.current.getQuad(), MAX_LONG_SIDE[target]);
      setCropped(result);
      setStep('adjust');
    } catch (e) {
      Alert.alert(t('editor.cropFailed'), e instanceof Error ? e.message : '');
    } finally {
      setBusy(null);
    }
  };

  const save = async () => {
    if (!cropped) return;
    setBusy(t('editor.saving'));
    try {
      const final = await applyAdjustments(cropped, adjustments);
      if (bookId !== null && Number.isFinite(bookId)) {
        await bookService.replaceImage(db, bookId, target, final);
      } else {
        imageDraftStore.set(target, final);
      }
      router.back();
    } catch (e) {
      setBusy(null);
      Alert.alert(t('editor.saveFailed'), e instanceof Error ? e.message : '');
    }
  };

  const title = target === 'spine' ? t('editor.titleSpine') : t('editor.titleCover');
  const percent = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`;

  return (
    <View style={[styles.root, { backgroundColor: palette.brown950, paddingTop: insets.top }]}>
      <View style={[styles.header, { paddingHorizontal: spacing.md }]}>
        <IconButton icon={X} onPress={() => router.back()} accessibilityLabel={t('common.cancel')} />
        <View style={styles.headerText}>
          <ThemedText variant="subheading" color="textOnDark" align="center">
            {title}
          </ThemedText>
          <ThemedText variant="caption" color="textOnDarkMuted" align="center">
            {step === 'crop' ? t('editor.step1') : t('editor.step2')}
          </ThemedText>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.flex}>
        {error ? (
          <View style={[styles.flex, { backgroundColor: colors.background }]}>
            <ErrorState message={error} retryLabel={t('common.close')} onRetry={() => router.back()} />
          </View>
        ) : step === 'crop' && working ? (
          <QuadCropEditor ref={editorRef} image={working} initialQuad={initialQuad} />
        ) : step === 'adjust' && cropped ? (
          <AdjustPreview uri={cropped.uri} adjustments={adjustments} />
        ) : null}
        {busy ? (
          <View style={[StyleSheet.absoluteFill, styles.busy]}>
            <LoadingState message={busy} />
          </View>
        ) : null}
      </View>

      {!error ? (
        <View style={[styles.panel, { backgroundColor: colors.background, paddingBottom: insets.bottom + spacing.md, padding: spacing.lg }]}>
          {step === 'crop' ? (
            <>
              <ThemedText variant="caption" color="textSecondary" align="center" style={{ marginBottom: spacing.sm }}>
                {target === 'spine' ? t('editor.hintSpine') : t('editor.hintCover')}
              </ThemedText>
              <View style={styles.toolRow}>
                <IconButton icon={RotateCcw} onPress={() => rotate(-90)} accessibilityLabel={t('editor.rotateLeft')} />
                <IconButton icon={RotateCw} onPress={() => rotate(90)} accessibilityLabel={t('editor.rotateRight')} />
                <IconButton icon={Maximize} onPress={() => editorRef.current?.selectAll()} accessibilityLabel={t('editor.fullImage')} />
                <IconButton icon={Scan} onPress={() => editorRef.current?.reset()} accessibilityLabel={t('editor.resetCorners')} />
              </View>
              <Button label={t('editor.next')} icon={Crop} onPress={goToAdjust} disabled={!working || !!busy} style={{ marginTop: spacing.md }} />
            </>
          ) : (
            <>
              <Slider
                label={t('editor.brightness')}
                value={adjustments.brightness}
                min={-0.5}
                max={0.5}
                onChange={(brightness) => setAdjustments((a) => ({ ...a, brightness }))}
                formatValue={percent}
              />
              <Slider
                label={t('editor.contrast')}
                value={adjustments.contrast}
                min={-0.5}
                max={0.5}
                onChange={(contrast) => setAdjustments((a) => ({ ...a, contrast }))}
                formatValue={percent}
              />
              <View style={styles.buttonRow}>
                <Button
                  label={t('editor.backToCrop')}
                  variant="secondary"
                  onPress={() => {
                    setStep('crop');
                    setAdjustments(NO_ADJUSTMENTS);
                  }}
                  style={styles.flex}
                />
                <View style={{ width: spacing.md }} />
                <Button label={t('editor.saveImage')} icon={Check} onPress={save} disabled={!!busy} style={styles.flex} />
              </View>
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  headerText: { flex: 1 },
  busy: { backgroundColor: 'rgba(251,247,240,0.85)' },
  panel: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  toolRow: { flexDirection: 'row', justifyContent: 'space-around' },
  buttonRow: { flexDirection: 'row' },
});
