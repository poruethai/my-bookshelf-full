import { Canvas, FillType, Path, Skia } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';
import type { Quad } from '@/services/perspective';

interface QuadOverlayProps {
  quad: SharedValue<Quad>;
  bounds: SharedValue<{ w: number; h: number }>;
}

/** Darkens everything outside the four corners and outlines the kept area (Skia; web: QuadOverlay.web.tsx). */
export function QuadOverlay({ quad, bounds }: QuadOverlayProps) {
  const shade = useDerivedValue(() => {
    const q = quad.get();
    const { w, h } = bounds.get();
    return Skia.PathBuilder.Make()
      .addRect(Skia.XYWHRect(0, 0, w, h))
      .addPoly([q.tl, q.tr, q.br, q.bl], true)
      .setFillType(FillType.EvenOdd)
      .build();
  });
  const outline = useDerivedValue(() => {
    const q = quad.get();
    return Skia.PathBuilder.Make().addPoly([q.tl, q.tr, q.br, q.bl], true).build();
  });

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path path={shade} color="rgba(15,10,6,0.62)" />
      <Path path={outline} color="#FBF7F0" style="stroke" strokeWidth={2} strokeJoin="round" />
    </Canvas>
  );
}
