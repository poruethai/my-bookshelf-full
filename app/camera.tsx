import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { Camera, Images, X } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, EmptyState, IconButton, LoadingState, Screen, ThemedText } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { pickFromLibrary } from '@/services/imageService';
import { useTheme } from '@/theme';
import { isBookImageType } from '@/types/book';
import type { ImageTarget } from '@/types/image';

export default function CameraScreen() {
  const params = useLocalSearchParams<{ target: string; bookId?: string }>();
  const target: ImageTarget = isBookImageType(params.target) ? params.target : 'spine';
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { colors, spacing, palette } = useTheme();

  const openEditor = (uri: string) => {
    router.replace({
      pathname: '/image-editor',
      params: { uri, target, ...(params.bookId ? { bookId: params.bookId } : {}) },
    });
  };

  const capture = async () => {
    if (!cameraRef.current || !ready || capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.92, exif: false });
      if (photo?.uri) openEditor(photo.uri);
      else setCapturing(false);
    } catch {
      setCapturing(false);
    }
  };

  const pick = async () => {
    const image = await pickFromLibrary();
    if (image) openEditor(image.uri);
  };

  if (!permission) {
    return (
      <Screen edges={['top', 'bottom']}>
        <LoadingState />
      </Screen>
    );
  }

  if (!permission.granted) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View style={{ alignItems: 'flex-end', padding: spacing.md }}>
          <IconButton icon={X} onPress={() => router.back()} accessibilityLabel={t('common.close')} />
        </View>
        <EmptyState
          icon={Camera}
          title={t('camera.permissionTitle')}
          message={t('camera.permissionMessage')}
          actionLabel={permission.canAskAgain ? t('camera.allow') : t('camera.openSettings')}
          onAction={() => (permission.canAskAgain ? requestPermission() : Linking.openSettings())}
        />
        <Button label={t('camera.pickInstead')} variant="ghost" icon={Images} onPress={pick} style={{ marginBottom: spacing.xxl }} />
      </Screen>
    );
  }

  const guide = target === 'spine' ? { width: '22%' as const, height: '78%' as const } : { width: '68%' as const, height: '70%' as const };

  return (
    <View style={[styles.root, { backgroundColor: palette.brown950 }]}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" onCameraReady={() => setReady(true)} />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
        <View style={[styles.guide, guide]} />
      </View>

      <View style={[styles.top, { paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.md }]}>
        <Pressable onPress={() => router.back()} style={styles.roundButton} accessibilityLabel={t('camera.close')} accessibilityRole="button">
          <X size={24} color={colors.textOnDark} />
        </Pressable>
        <View style={styles.tip}>
          <ThemedText variant="caption" color="textOnDark" align="center">
            {target === 'spine'
              ? t('camera.tipSpine')
              : t('camera.tipCover')}
          </ThemedText>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.xl }]}>
        <Pressable onPress={pick} style={styles.roundButton} accessibilityLabel={t('camera.pick')} accessibilityRole="button">
          <Images size={24} color={colors.textOnDark} />
        </Pressable>
        <Pressable
          onPress={capture}
          disabled={!ready || capturing}
          accessibilityLabel={t('common.camera')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.shutter, { opacity: !ready ? 0.5 : pressed ? 0.8 : 1 }]}
        >
          {capturing ? <ActivityIndicator color={palette.walnut600} /> : <View style={styles.shutterInner} />}
        </Pressable>
        <View style={{ width: 44 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  guide: { borderWidth: 2, borderColor: 'rgba(251,247,240,0.9)', borderRadius: 6, borderStyle: 'dashed' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'flex-start' },
  tip: { flex: 1, backgroundColor: 'rgba(31,22,16,0.6)', borderRadius: 10, padding: 8, marginHorizontal: 8 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  roundButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(31,22,16,0.6)', alignItems: 'center', justifyContent: 'center' },
  shutter: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: '#FBF7F0', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#FBF7F0' },
});
