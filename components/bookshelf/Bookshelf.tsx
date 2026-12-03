import { useCallback, useMemo, useRef, useState, type ReactElement } from 'react';
import { StyleSheet, useWindowDimensions, View, type RefreshControlProps } from 'react-native';
import Animated, {
  scrollTo,
  useAnimatedRef,
  useAnimatedStyle,
  useFrameCallback,
  useScrollOffset,
  useSharedValue,
} from 'react-native-reanimated';
import { useTheme } from '@/theme';
import type { BookWithDetails, ShelfWithBooks } from '@/types/book';
import { SpineFace } from './BookSpine';
import { findDropTarget, type DropRow, type DropTarget } from './dragLayout';
import { ShelfDragContext, type DropRowMeta, type ShelfDrag, type ViewHandle } from './ShelfDragContext';
import { ShelfRow } from './ShelfRow';
import type { SpineSize } from './spineLayout';

interface BookshelfProps {
  shelves: ShelfWithBooks[];
  onPressBook: (book: BookWithDetails) => void;
  onLongPressBook: (book: BookWithDetails) => void;
  /** A book was dragged to `index` on `shelfId` (index counted without the book itself) */
  onMoveBook: (book: BookWithDetails, shelfId: number, index: number) => void;
  refreshControl?: ReactElement<RefreshControlProps>;
  bottomInset?: number;
}

const OUTER_MARGIN = 12;
/** Distance from the top/bottom edge where a dragged book starts scrolling the shelf */
const EDGE = 70;
const MAX_SCROLL_SPEED = 12;

/** The wooden bookcase: frame, dark back panel and one ShelfRow per shelf. Scrolls vertically. */
export function Bookshelf({ shelves, onPressBook, onLongPressBook, onMoveBook, refreshControl, bottomInset = 0 }: BookshelfProps) {
  const { bookshelf, colors, palette, shadows } = useTheme();
  const { width } = useWindowDimensions();
  const caseWidth = Math.min(width, 720) - OUTER_MARGIN * 2;
  const innerWidth = caseWidth - bookshelf.sidePanelWidth * 2 - bookshelf.shelfPaddingHorizontal * 2;

  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollOffset(scrollRef);
  const hostRef = useRef<ViewHandle>(null);
  const rowsRef = useRef(new Map<string, { view: ViewHandle; meta: DropRowMeta }>());

  const draggedId = useSharedValue(-1);
  const fingerX = useSharedValue(0);
  const fingerY = useSharedValue(0);
  const touchX = useSharedValue(0);
  const touchY = useSharedValue(0);
  const host = useSharedValue({ x: 0, y: 0, height: 0 });
  const rows = useSharedValue<DropRow[]>([]);
  const scrollAtStart = useSharedValue(0);
  const target = useSharedValue<DropTarget | null>(null);
  const [ghost, setGhost] = useState<{ book: BookWithDetails; size: SpineSize } | null>(null);

  // While dragging: scroll near the edges and keep the drop target up to date.
  const frame = useFrameCallback(() => {
    if (draggedId.get() < 0) return;
    const { y, height } = host.get();
    const local = fingerY.get() - y;
    let speed = 0;
    if (local < EDGE) speed = -MAX_SCROLL_SPEED * Math.min(1, (EDGE - local) / EDGE);
    else if (local > height - EDGE) speed = MAX_SCROLL_SPEED * Math.min(1, (local - (height - EDGE)) / EDGE);
    if (speed !== 0) scrollTo(scrollRef, 0, Math.max(0, scrollOffset.get() + speed), false);
    target.set(findDropTarget(rows.get(), fingerX.get(), fingerY.get(), draggedId.get(), scrollOffset.get() - scrollAtStart.get()));
  }, false);

  const measureAll = useCallback(() => {
    hostRef.current?.measureInWindow((x, y, _w, height) => host.set({ x, y, height }));
    scrollAtStart.set(scrollOffset.get());
    const entries = [...rowsRef.current.values()];
    const measured: DropRow[] = [];
    entries.forEach(({ view, meta }) => {
      view.measureInWindow((x, y, w, h) => {
        measured.push({ ...meta, x, y, width: w, height: h });
        if (measured.length === entries.length) rows.set(measured.sort((a, b) => a.order - b.order));
      });
    });
  }, [host, rows, scrollAtStart, scrollOffset]);

  const drag = useMemo<ShelfDrag>(
    () => ({
      draggedId,
      fingerX,
      fingerY,
      touchX,
      touchY,
      begin: (book, size) => {
        setGhost({ book, size });
        measureAll();
        frame.setActive(true);
      },
      end: (book, result) => {
        frame.setActive(false);
        const drop = target.get();
        draggedId.set(-1);
        target.set(null);
        rows.set([]);
        setGhost(null);
        if (result === 'menu') onLongPressBook(book);
        else if (result === 'drop' && drop) onMoveBook(book, drop.shelfId, drop.index);
      },
      registerRow: (key, view, meta) => {
        rowsRef.current.set(key, { view, meta });
        return () => {
          rowsRef.current.delete(key);
        };
      },
    }),
    [draggedId, fingerX, fingerY, touchX, touchY, measureAll, frame, target, rows, onLongPressBook, onMoveBook],
  );

  const ghostStyle = useAnimatedStyle(() => ({
    opacity: draggedId.get() < 0 ? 0 : 1,
    transform: [
      { translateX: fingerX.get() - host.get().x - touchX.get() },
      { translateY: fingerY.get() - host.get().y - touchY.get() - 10 },
      { scale: 1.08 },
      { rotate: '-3deg' },
    ],
  }));
  const markerStyle = useAnimatedStyle(() => {
    const t = target.get();
    if (!t) return { opacity: 0 };
    return { opacity: 1, left: t.markerX - host.get().x - 1.5, top: t.markerY - host.get().y + 4, height: t.markerHeight - 8 };
  });

  return (
    <ShelfDragContext.Provider value={drag}>
      <View
        ref={hostRef}
        style={styles.host}
        collapsable={false}
        onLayout={() => hostRef.current?.measureInWindow((x, y, _w, height) => host.set({ x, y, height }))}
      >
        <Animated.ScrollView
          ref={scrollRef}
          refreshControl={refreshControl}
          scrollEnabled={ghost === null}
          contentContainerStyle={{ paddingHorizontal: OUTER_MARGIN, paddingBottom: bottomInset + 24, alignItems: 'center' }}
          showsVerticalScrollIndicator={false}
        >
          <View style={[{ width: caseWidth }, shadows.lg]}>
            {/* crown moulding */}
            <View style={[styles.crown, { backgroundColor: colors.wood.sidePanel }]} />
            <View style={[styles.crownLip, { backgroundColor: palette.walnut500 }]} />
            <View style={styles.body}>
              <View style={[styles.side, { width: bookshelf.sidePanelWidth, backgroundColor: colors.wood.sidePanel }]}>
                <View style={[styles.sideHighlight, { backgroundColor: 'rgba(255,240,215,0.08)' }]} />
              </View>
              <View style={[styles.back, { backgroundColor: colors.wood.backPanel }]}>
                {/* soft vertical shading on the back wall for depth */}
                <View pointerEvents="none" style={[styles.backShadeLeft, { backgroundColor: colors.wood.backPanelShade }]} />
                <View pointerEvents="none" style={[styles.backShadeRight, { backgroundColor: colors.wood.backPanelShade }]} />
                {shelves.map((shelf, index) => (
                  <ShelfRow
                    key={shelf.id}
                    shelf={shelf}
                    shelfIndex={index}
                    innerWidth={innerWidth}
                    onPressBook={onPressBook}
                    onLongPressBook={onLongPressBook}
                  />
                ))}
              </View>
              <View style={[styles.side, { width: bookshelf.sidePanelWidth, backgroundColor: colors.wood.sidePanel }]}>
                <View style={[styles.sideShadow, { backgroundColor: 'rgba(20,12,6,0.2)' }]} />
              </View>
            </View>
            <View style={[styles.base, { backgroundColor: colors.wood.sidePanel }]} />
          </View>
        </Animated.ScrollView>

        {/* drag overlay: insertion marker and the lifted book following the finger */}
        <Animated.View pointerEvents="none" style={[styles.marker, { backgroundColor: palette.amber }, markerStyle]} />
        {ghost ? (
          <Animated.View pointerEvents="none" style={[styles.ghost, shadows.lg, ghostStyle]}>
            <SpineFace book={ghost.book} size={ghost.size} />
          </Animated.View>
        ) : null}
      </View>
    </ShelfDragContext.Provider>
  );
}

const styles = StyleSheet.create({
  host: { flex: 1 },
  crown: { height: 10, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  crownLip: { height: 3 },
  body: { flexDirection: 'row' },
  side: { alignSelf: 'stretch' },
  sideHighlight: { position: 'absolute', top: 0, bottom: 0, right: 2, width: 2 },
  sideShadow: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 3 },
  back: { flex: 1, overflow: 'hidden' },
  backShadeLeft: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 14, opacity: 0.35 },
  backShadeRight: { position: 'absolute', top: 0, bottom: 0, right: 0, width: 14, opacity: 0.35 },
  base: { height: 14, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  marker: { position: 'absolute', width: 3, borderRadius: 1.5, opacity: 0 },
  ghost: { position: 'absolute', left: 0, top: 0 },
});
