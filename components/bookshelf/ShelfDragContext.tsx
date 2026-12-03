import { createContext, useContext, type ComponentRef } from 'react';
import type { View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import type { ShelfItem } from '@/types/book';
import type { DropRow } from './dragLayout';
import type { SpineSize } from './spineLayout';

/** Native handle of a View (for measuring) */
export type ViewHandle = ComponentRef<typeof View>;

export type DropRowMeta = Omit<DropRow, 'x' | 'y' | 'width' | 'height'>;

/** Shared drag state of the bookshelf, read by every item and plank row. */
export interface ShelfDrag {
  /** Shelf-item id being dragged (books +id, decorations -id), 0 when none */
  draggedId: SharedValue<number>;
  /** Finger position in window coordinates */
  fingerX: SharedValue<number>;
  fingerY: SharedValue<number>;
  /** Where the finger touched the item, so the lifted item doesn't jump */
  touchX: SharedValue<number>;
  touchY: SharedValue<number>;
  /** Called on the JS thread when a long press lifts an item */
  begin: (item: ShelfItem, size: SpineSize) => void;
  /**
   * Called on the JS thread when the drag finishes: `drop` after moving the item,
   * `menu` for a long press without moving, `cancel` when the system interrupted it.
   */
  end: (item: ShelfItem, result: DragResult) => void;
  /** Rows register themselves so they can be measured when a drag starts */
  registerRow: (key: string, view: ViewHandle, meta: DropRowMeta) => () => void;
}

export type DragResult = 'drop' | 'menu' | 'cancel';

export const ShelfDragContext = createContext<ShelfDrag | null>(null);

export function useShelfDrag(): ShelfDrag | null {
  return useContext(ShelfDragContext);
}
