import { Canvas, ColorMatrix, Image as SkiaImage, useImage } from '@shopify/react-native-skia';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { adjustmentMatrix } from '@/services/imageAdjustments';
import { useTheme } from '@/theme';
import type { ImageAdjustments } from '@/types/image';

/** Live preview of brightness/contrast, rendered on-device with Skia. */
export function AdjustPreview({ uri, adjustments }: { uri: string; adjustments: ImageAdjustments }) {
  const { colors, palette } = useTheme();
  const image = useImage(uri);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (e: LayoutChangeEvent) => setSize(e.nativeEvent.layout);

  return (
    <View style={[styles.box, { backgroundColor: palette.brown950 }]} onLayout={onLayout}>
      {image && size.width > 0 ? (
        <Canvas style={StyleSheet.absoluteFill}>
          <SkiaImage image={image} x={12} y={12} width={size.width - 24} height={size.height - 24} fit="contain">
            <ColorMatrix matrix={adjustmentMatrix(adjustments)} />
          </SkiaImage>
        </Canvas>
      ) : (
        <ActivityIndicator color={colors.textOnDark} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
