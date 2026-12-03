import { Canvas, FillType, Path, Skia } from '@shopify/react-native-skia';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import { Image as Photo, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useI18n } from '@/i18n/LanguageProvider';
import { QUAD_CORNERS, quadFromRect, scaleQuad, type Quad, type QuadCorner } from '@/services/perspective';
import { useTheme } from '@/theme';
import type { DraftImage } from '@/types/image';

export interface QuadCropEditorHandle {
  /** The four corners in source-image pixels */
  getQuad(): Quad;
  /** Back to the suggested starting corners */
  reset(): void;
  /** Corners on the edges of the whole photo */
  selectAll(): void;
}

interface QuadCropEditorProps {
  image: DraftImage;
  /** Starting corners in source-image pixels; null = whole photo */
  initialQuad: Quad | null;
}

/** Space around the photo so dots on its edges stay easy to grab. */
const FIT = 0.88;
const HANDLE_HIT = 48;
const LOUPE = 120;
const LOUPE_ZOOM = 2.5;
const CORNER_INDEX: Record<QuadCorner, number> = { tl: 0, tr: 1, br: 2, bl: 3 };

/**
 * Free four-corner crop: each dot is dragged on its own onto a corner of the book,
 * so tilted or angled photos can be straightened afterwards. A magnifier shows the
 * area under the finger while dragging, so no zooming is needed.
 * Works in display units (image px × base scale); converted back on getQuad().
 */
export const QuadCropEditor = forwardRef<QuadCropEditorHandle, QuadCropEditorProps>(function QuadCropEditor(
  { image, initialQuad },
  ref,
) {
  const { palette } = useTheme();
  const { t } = useI18n();
  const [box, setBox] = useState({ width: 0, height: 0 });

  const base = box.width > 0 ? Math.min(box.width / image.width, box.height / image.height) * FIT : 0;
  const dw = image.width * base;
  const dh = image.height * base;
  const left = (box.width - dw) / 2;
  const top = (box.height - dh) / 2;

  const quad = useSharedValue<Quad>(quadFromRect({ originX: 0, originY: 0, width: 0, height: 0 }));
  const bounds = useSharedValue({ w: 0, h: 0 });
  /** Index of the corner being dragged, -1 when none */
  const active = useSharedValue(-1);
  const start = useSharedValue({ x: 0, y: 0 });

  const startQuad = useMemo(
    () => (base > 0 ? scaleQuad(initialQuad ?? quadFromRect({ originX: 0, originY: 0, width: image.width, height: image.height }), base) : null),
    [base, initialQuad, image.width, image.height],
  );

  useEffect(() => {
    if (!startQuad) return;
    bounds.set({ w: dw, h: dh });
    quad.set(startQuad);
  }, [startQuad, dw, dh, bounds, quad]);

  useImperativeHandle(
    ref,
    () => ({
      getQuad: () => scaleQuad(quad.get(), base > 0 ? 1 / base : 1),
      reset: () => {
        if (startQuad) quad.set(startQuad);
      },
      selectAll: () => quad.set(quadFromRect({ originX: 0, originY: 0, width: dw, height: dh })),
    }),
    [base, dw, dh, quad, startQuad],
  );

  const gestures = useMemo(() => {
    const make = (corner: QuadCorner) =>
      Gesture.Pan()
        .minDistance(0)
        .onStart(() => {
          start.set(quad.get()[corner]);
          active.set(CORNER_INDEX[corner]);
        })
        .onUpdate((e) => {
          const { w, h } = bounds.get();
          const x = Math.min(w, Math.max(0, start.get().x + e.translationX));
          const y = Math.min(h, Math.max(0, start.get().y + e.translationY));
          quad.set({ ...quad.get(), [corner]: { x, y } });
        })
        .onFinalize(() => {
          active.set(-1);
        });
    return { tl: make('tl'), tr: make('tr'), br: make('br'), bl: make('bl') };
  }, [quad, bounds, active, start]);

  // Darken everything outside the four corners, and outline the kept area.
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

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox({ width, height });
  };

  return (
    <View style={[styles.box, { backgroundColor: palette.brown950 }]} onLayout={onLayout} accessibilityLabel={t('editor.cropFrame')}>
      {base > 0 ? (
        <View style={{ position: 'absolute', left, top, width: dw, height: dh }}>
          <Photo source={{ uri: image.uri }} style={{ width: dw, height: dh }} resizeMode="stretch" />
          <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
            <Path path={shade} color="rgba(15,10,6,0.62)" />
            <Path path={outline} color="#FBF7F0" style="stroke" strokeWidth={2} strokeJoin="round" />
          </Canvas>
          {QUAD_CORNERS.map((corner) => (
            <CornerHandle key={corner} corner={corner} quad={quad} active={active} gesture={gestures[corner]} label={t('editor.corner', { corner: corner.toUpperCase() })} />
          ))}
        </View>
      ) : null}
      {base > 0 ? <Loupe uri={image.uri} width={dw} height={dh} boxWidth={box.width} quad={quad} active={active} /> : null}
    </View>
  );
});

function CornerHandle({
  corner,
  quad,
  active,
  gesture,
  label,
}: {
  corner: QuadCorner;
  quad: SharedValue<Quad>;
  active: SharedValue<number>;
  gesture: ReturnType<typeof Gesture.Pan>;
  label: string;
}) {
  const index = CORNER_INDEX[corner];
  const position = useAnimatedStyle(() => {
    const p = quad.get()[corner];
    return { left: p.x - HANDLE_HIT / 2, top: p.y - HANDLE_HIT / 2 };
  });
  const dot = useAnimatedStyle(() => ({ transform: [{ scale: active.get() === index ? 1.25 : 1 }] }));
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.handleHit, position]} accessibilityLabel={label} hitSlop={8}>
        <Animated.View style={[styles.handleDot, dot]} />
      </Animated.View>
    </GestureDetector>
  );
}

/** Magnified view of the area under the dragged dot, shown in the corner away from the finger. */
function Loupe({
  uri,
  width,
  height,
  boxWidth,
  quad,
  active,
}: {
  uri: string;
  width: number;
  height: number;
  boxWidth: number;
  quad: SharedValue<Quad>;
  active: SharedValue<number>;
}) {
  const frame = useAnimatedStyle(() => {
    const index = active.get();
    const corner = QUAD_CORNERS[index];
    if (!corner) return { opacity: 0, left: 12 };
    const p = quad.get()[corner];
    // sit on the opposite side from the finger
    return { opacity: 1, left: p.x < width / 2 ? boxWidth - LOUPE - 12 : 12 };
  });
  const picture = useAnimatedStyle(() => {
    const corner = QUAD_CORNERS[active.get()];
    const p = corner ? quad.get()[corner] : { x: 0, y: 0 };
    return {
      transform: [{ translateX: LOUPE / 2 - p.x * LOUPE_ZOOM }, { translateY: LOUPE / 2 - p.y * LOUPE_ZOOM }],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.loupe, frame]}>
      <Animated.View style={[{ width: width * LOUPE_ZOOM, height: height * LOUPE_ZOOM }, picture]}>
        <Photo source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="stretch" />
      </Animated.View>
      <View style={[styles.cross, { width: 1, height: 28, left: LOUPE / 2 - 0.5, top: LOUPE / 2 - 14 }]} />
      <View style={[styles.cross, { width: 28, height: 1, left: LOUPE / 2 - 14, top: LOUPE / 2 - 0.5 }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, overflow: 'hidden' },
  handleHit: { position: 'absolute', width: HANDLE_HIT, height: HANDLE_HIT, alignItems: 'center', justifyContent: 'center' },
  handleDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FBF7F0', borderWidth: 3, borderColor: '#B5793C' },
  loupe: {
    position: 'absolute',
    top: 12,
    width: LOUPE,
    height: LOUPE,
    borderRadius: LOUPE / 2,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FBF7F0',
    backgroundColor: '#1A120C',
  },
  cross: { position: 'absolute', backgroundColor: '#E0A458' },
});
