import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { renderAdjusted } from '@/services/imageAdjustService.web';
import { useTheme } from '@/theme';
import type { ImageAdjustments } from '@/types/image';

/** Web: preview rendered on a small canvas with exactly the colour math used when saving. */
export function AdjustPreview({ uri, adjustments }: { uri: string; adjustments: ImageAdjustments }) {
  const { colors, palette } = useTheme();
  const [preview, setPreview] = useState<string | null>(null);
  const { brightness, contrast } = adjustments;

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      renderAdjusted(uri, { brightness, contrast }, 900)
        .then((draft) => {
          if (cancelled) URL.revokeObjectURL(draft.uri);
          else
            setPreview((old) => {
              if (old) URL.revokeObjectURL(old);
              return draft.uri;
            });
        })
        .catch(() => undefined);
    }, 60);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [uri, brightness, contrast]);

  return (
    <View style={[styles.box, { backgroundColor: palette.brown950 }]}>
      {preview ? (
        <Image source={{ uri: preview }} style={styles.image} resizeMode="contain" />
      ) : (
        <ActivityIndicator color={colors.textOnDark} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12 },
  image: { width: '100%', height: '100%' },
});
