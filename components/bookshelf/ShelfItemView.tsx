import { memo, useMemo } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { decorationInfo } from '@/constants/decorations';
import { useI18n } from '@/i18n/LanguageProvider';
import { shelfItemId, type ShelfItem } from '@/types/book';
import { SpineFace } from './BookSpine';
import { DecorationArt } from './DecorationArt';
import { useShelfDrag } from './ShelfDragContext';
import type { SpineSize } from './spineLayout';

interface ShelfItemViewProps {
  item: ShelfItem;
  size: SpineSize;
  onPress: (item: ShelfItem) => void;
}

/** Hold this long before an item lifts off the shelf. */
const LIFT_DELAY = 350;
/** Finger travel below this counts as a plain long press. */
const MOVE_SLOP = 10;

/** What an item looks like: the book's spine photo or a drawn decoration. */
export function ShelfItemFace({ item, size }: { item: ShelfItem; size: SpineSize }) {
  return item.type === 'book' ? <SpineFace book={item.book} size={size} /> : <DecorationArt kind={item.decoration.kind} />;
}

/**
 * A book or decoration standing on the shelf. Tap opens it;
 * long-press and drag moves it (only inside the bookshelf, which provides the drag context).
 */
export const ShelfItemView = memo(function ShelfItemView({ item, size, onPress }: ShelfItemViewProps) {
  const { t } = useI18n();
  const drag = useShelfDrag();
  const lift = useSharedValue(0);
  const fallbackDragged = useSharedValue(0);
  const draggedId = drag?.draggedId ?? fallbackDragged;
  const id = shelfItemId(item);

  const gesture = useMemo(() => {
    const tap = Gesture.Tap()
      .maxDuration(LIFT_DELAY)
      .onBegin(() => {
        lift.set(withSpring(1, { damping: 14, stiffness: 220 }));
      })
      .onEnd((_e, success) => {
        if (success) scheduleOnRN(onPress, item);
      })
      .onFinalize(() => {
        lift.set(withTiming(0, { duration: 180 }));
      });
    if (!drag) return tap;

    const { fingerX, fingerY, touchX, touchY, begin, end } = drag;
    const pan = Gesture.Pan()
      .activateAfterLongPress(LIFT_DELAY)
      .minDistance(0)
      .onStart((e) => {
        touchX.set(e.x);
        touchY.set(e.y);
        fingerX.set(e.absoluteX);
        fingerY.set(e.absoluteY);
        draggedId.set(id);
        scheduleOnRN(begin, item, size);
      })
      .onUpdate((e) => {
        fingerX.set(e.absoluteX);
        fingerY.set(e.absoluteY);
      })
      .onFinalize((e, success) => {
        if (draggedId.get() !== id) return; // never lifted (a tap or a scroll)
        const moved = Math.hypot(e.translationX, e.translationY) > MOVE_SLOP;
        scheduleOnRN(end, item, !success ? 'cancel' : moved ? 'drop' : 'menu');
      });
    return Gesture.Race(pan, tap);
  }, [item, id, size, drag, draggedId, lift, onPress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: draggedId.get() === id ? 0.25 : 1,
    transform: [{ translateY: -lift.get() * 6 }, { scale: 1 + lift.get() * 0.02 }],
  }));

  const label =
    item.type === 'book'
      ? item.book.author
        ? t('spine.by', { title: item.book.title, author: item.book.author })
        : item.book.title
      : t(decorationInfo(item.decoration.kind).labelKey);

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={animatedStyle}
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={item.type === 'book' ? t('spine.hint') : undefined}
        onAccessibilityTap={() => onPress(item)}
      >
        <ShelfItemFace item={item} size={size} />
      </Animated.View>
    </GestureDetector>
  );
});
