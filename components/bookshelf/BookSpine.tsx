import { ImagePlus } from 'lucide-react-native';
import { memo, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useI18n } from '@/i18n/LanguageProvider';
import { resolveImageUri } from '@/services/imageService';
import { useTheme } from '@/theme';
import type { BookWithDetails } from '@/types/book';
import { useShelfDrag } from './ShelfDragContext';
import type { SpineSize } from './spineLayout';

interface BookSpineProps {
  book: BookWithDetails;
  size: SpineSize;
  onPress: (book: BookWithDetails) => void;
  onLongPress: (book: BookWithDetails) => void;
}

/** Hold this long before a book lifts off the shelf. */
const LIFT_DELAY = 350;
/** Finger travel below this counts as a plain long press (opens the menu). */
const MOVE_SLOP = 10;

/**
 * One book standing on the shelf, showing the user's real spine photo.
 * Tap opens it. Long-press and drag moves it (inside the bookshelf);
 * long-press and release without moving opens the menu.
 */
export const BookSpine = memo(function BookSpine({ book, size, onPress, onLongPress }: BookSpineProps) {
  const { t } = useI18n();
  const drag = useShelfDrag();
  const lift = useSharedValue(0);
  const fallbackDragged = useSharedValue(-1);
  const draggedId = drag?.draggedId ?? fallbackDragged;

  const gesture = useMemo(() => {
    const tap = Gesture.Tap()
      .maxDuration(LIFT_DELAY)
      .onBegin(() => {
        lift.set(withSpring(1, { damping: 14, stiffness: 220 }));
      })
      .onEnd((_e, success) => {
        if (success) scheduleOnRN(onPress, book);
      })
      .onFinalize(() => {
        lift.set(withTiming(0, { duration: 180 }));
      });

    if (!drag) {
      const hold = Gesture.LongPress()
        .minDuration(LIFT_DELAY)
        .onStart(() => {
          scheduleOnRN(onLongPress, book);
        });
      return Gesture.Exclusive(hold, tap);
    }

    const { fingerX, fingerY, touchX, touchY, begin, end } = drag;
    const pan = Gesture.Pan()
      .activateAfterLongPress(LIFT_DELAY)
      .minDistance(0)
      .onStart((e) => {
        touchX.set(e.x);
        touchY.set(e.y);
        fingerX.set(e.absoluteX);
        fingerY.set(e.absoluteY);
        draggedId.set(book.id);
        scheduleOnRN(begin, book, size);
      })
      .onUpdate((e) => {
        fingerX.set(e.absoluteX);
        fingerY.set(e.absoluteY);
      })
      .onFinalize((e, success) => {
        if (draggedId.get() !== book.id) return; // never lifted (a tap or a scroll)
        const moved = Math.hypot(e.translationX, e.translationY) > MOVE_SLOP;
        scheduleOnRN(end, book, !success ? 'cancel' : moved ? 'drop' : 'menu');
      });
    return Gesture.Race(pan, tap);
  }, [book, size, drag, draggedId, lift, onPress, onLongPress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: draggedId.get() === book.id ? 0.25 : 1,
    transform: [{ translateY: -lift.get() * 6 }, { scale: 1 + lift.get() * 0.02 }],
  }));

  const label = book.author ? t('spine.by', { title: book.title, author: book.author }) : book.title;

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={animatedStyle}
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={t('spine.hint')}
        accessibilityActions={[{ name: 'activate' }, { name: 'longpress' }]}
        onAccessibilityAction={(e) => (e.nativeEvent.actionName === 'longpress' ? onLongPress(book) : onPress(book))}
      >
        <SpineFace book={book} size={size} />
      </Animated.View>
    </GestureDetector>
  );
});

/** The look of a spine: the user's photo, or a clearly-marked placeholder asking for one. */
export function SpineFace({ book, size }: { book: BookWithDetails; size: SpineSize }) {
  const { colors, shadows } = useTheme();
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  const hasPhoto = !!book.spine && !failed;

  return (
    <View style={[{ width: size.width, height: size.height }, shadows.book]}>
      {hasPhoto && book.spine ? (
        <View style={[styles.fill, styles.clip]}>
          <Image source={{ uri: resolveImageUri(book.spine.filePath) }} style={styles.fill} resizeMode="cover" onError={() => setFailed(true)} />
          {/* Subtle curvature & depth so the photo reads as a physical spine */}
          <View pointerEvents="none" style={[styles.edgeLeft, { backgroundColor: 'rgba(255,248,235,0.16)' }]} />
          <View pointerEvents="none" style={[styles.edgeRight, { backgroundColor: 'rgba(20,12,6,0.28)' }]} />
          <View pointerEvents="none" style={[styles.topShade, { backgroundColor: 'rgba(20,12,6,0.18)' }]} />
        </View>
      ) : (
        <View
          style={[
            styles.fill,
            styles.placeholder,
            { backgroundColor: colors.spinePlaceholder.background, borderColor: colors.spinePlaceholder.border },
          ]}
        >
          <ImagePlus size={Math.min(16, size.width - 6)} color={colors.spinePlaceholder.icon} strokeWidth={1.8} />
          <View
            style={[
              styles.verticalTextWrap,
              {
                width: size.height - 34,
                height: size.width,
                left: (size.width - (size.height - 34)) / 2,
                top: 28 + (size.height - 34 - size.width) / 2,
                transform: [{ rotate: '-90deg' }],
              },
            ]}
          >
            <Text numberOfLines={1} style={[styles.verticalText, { color: colors.textSecondary, fontSize: Math.min(11, size.width * 0.38) }]}>
              {failed ? t('spine.missingFile') : book.title}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  clip: { overflow: 'hidden', borderTopLeftRadius: 1.5, borderTopRightRadius: 1.5 },
  edgeLeft: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 2 },
  edgeRight: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 3 },
  topShade: { position: 'absolute', left: 0, right: 0, top: 0, height: 2 },
  placeholder: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 2,
    alignItems: 'center',
    paddingTop: 6,
    overflow: 'hidden',
  },
  verticalTextWrap: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  verticalText: { fontWeight: '600', textAlign: 'center' },
});
