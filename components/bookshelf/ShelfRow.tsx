import { useEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { ThemedText } from '@/components/common';
import { shelfBackgroundFor } from '@/constants/shelfBackgrounds';
import { woodToneFor } from '@/constants/shelfColors';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import type { BookWithDetails, ShelfWithBooks } from '@/types/book';
import { BookSpine } from './BookSpine';
import { useShelfDrag, type DropRowMeta, type ViewHandle } from './ShelfDragContext';
import { computeSpineSize, packIntoRows } from './spineLayout';
import { WoodPlank } from './WoodPlank';

interface ShelfRowProps {
  shelf: ShelfWithBooks;
  /** Position of the shelf in the bookcase, used to order drop rows */
  shelfIndex: number;
  innerWidth: number;
  onPressBook: (book: BookWithDetails) => void;
  onLongPressBook: (book: BookWithDetails) => void;
}

/** One named shelf. Books wrap onto additional planks when they don't fit the width. */
export function ShelfRow({ shelf, shelfIndex, innerWidth, onPressBook, onLongPressBook }: ShelfRowProps) {
  const { bookshelf, colors, spacing, fontFamily } = useTheme();
  const { t, shelfName } = useI18n();
  const tone = woodToneFor(shelf.color);
  const background = shelfBackgroundFor(shelf.background);
  const placed = shelf.books.map((book) => ({ book, size: computeSpineSize(book) }));
  const rows = packIntoRows(placed, innerWidth, bookshelf.spineGap);

  return (
    <View
      style={{ backgroundColor: background.color }}
      accessibilityLabel={t('shelf.rowLabel', { name: shelfName(shelf.name), count: shelf.books.length })}
    >
      {/* soft shading at the sides of the back panel for depth */}
      <View pointerEvents="none" style={[styles.sideShade, { left: 0 }]} />
      <View pointerEvents="none" style={[styles.sideShade, { right: 0 }]} />

      <View style={[styles.labelRow, { paddingHorizontal: bookshelf.shelfPaddingHorizontal, paddingTop: spacing.sm }]}>
        <View style={[styles.plaque, { backgroundColor: background.plaque, borderColor: background.plaqueBorder }]}>
          <ThemedText
            variant="caption"
            numberOfLines={1}
            style={[styles.plaqueText, { color: background.text, fontFamily: fontFamily.serif }]}
          >
            {shelfName(shelf.name)}
          </ThemedText>
        </View>
        <ThemedText variant="caption" style={{ marginLeft: spacing.sm, color: background.textMuted }}>
          {t('common.books', { count: shelf.books.length })}
        </ThemedText>
      </View>

      {rows.map((row, rowIndex) => {
        const tallest = row.reduce((max, item) => Math.max(max, item.size.height), 0);
        const rowHeight = Math.max(bookshelf.spineMinHeight, tallest) + 14;
        return (
          <View key={rowIndex}>
            <DropZone
              style={[
                styles.books,
                { height: rowHeight, paddingHorizontal: bookshelf.shelfPaddingHorizontal, columnGap: bookshelf.spineGap },
              ]}
              meta={{
                shelfId: shelf.id,
                order: shelfIndex * 1000 + rowIndex,
                padding: bookshelf.shelfPaddingHorizontal,
                gap: bookshelf.spineGap,
                ids: row.map((item) => item.book.id),
                widths: row.map((item) => item.size.width),
              }}
            >
              {row.length === 0 ? (
                <View style={styles.emptyShelf}>
                  <ThemedText variant="caption" style={{ color: background.textMuted }}>
                    {t('shelf.rowEmpty')}
                  </ThemedText>
                </View>
              ) : (
                row.map(({ book, size }) => (
                  <BookSpine key={book.id} book={book} size={size} onPress={onPressBook} onLongPress={onLongPressBook} />
                ))
              )}
              {/* back-wall shadow just above the plank */}
              <View pointerEvents="none" style={[styles.backShadow, { backgroundColor: colors.wood.plankShadow }]} />
            </DropZone>
            <WoodPlank tone={tone} />
          </View>
        );
      })}
    </View>
  );
}

/** A plank row that the bookshelf can measure, so dragged books can be dropped into it. */
function DropZone({ meta, style, children }: { meta: DropRowMeta; style: StyleProp<ViewStyle>; children: ReactNode }) {
  const drag = useShelfDrag();
  const view = useRef<ViewHandle>(null);
  const { shelfId, order, padding, gap } = meta;
  const ids = meta.ids.join(',');
  const widths = meta.widths.join(',');

  useEffect(() => {
    const node = view.current;
    if (!drag || !node) return;
    return drag.registerRow(`${shelfId}:${order}`, node, {
      shelfId,
      order,
      padding,
      gap,
      ids: ids ? ids.split(',').map(Number) : [],
      widths: widths ? widths.split(',').map(Number) : [],
    });
  }, [drag, shelfId, order, padding, gap, ids, widths]);

  return (
    <View ref={view} style={style} collapsable={false}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', alignItems: 'center' },
  plaque: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2, maxWidth: '70%' },
  plaqueText: { fontWeight: '400', letterSpacing: 0.3 },
  books: { flexDirection: 'row', alignItems: 'flex-end' },
  emptyShelf: { flex: 1, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  backShadow: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, opacity: 0.6, zIndex: -1 },
  sideShade: { position: 'absolute', top: 0, bottom: 0, width: 14, backgroundColor: 'rgba(20,12,6,0.18)' },
});