import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeSpineSize, packIntoRows } from '@/components/bookshelf/spineLayout';
import { adjustmentMatrix } from '@/services/imageAdjustments';
import { bookshelfMetrics as m } from '@/theme/bookshelfMetrics';
import type { BookImage } from '@/types/book';

const spine = (width: number, height: number): BookImage => ({
  id: 1, bookId: 1, imageType: 'spine', filePath: 'x', width, height, createdAt: '',
});

describe('spine layout', () => {
  it('keeps the photo aspect ratio and stays within shelf bounds', () => {
    for (const [w, h, pages] of [[60, 900, 300], [200, 800, 900], [20, 1000, null], [100, 500, 50]] as const) {
      const size = computeSpineSize({ id: 1, pageCount: pages, spine: spine(w, h) });
      assert.ok(size.height <= m.spineMaxHeight && size.width <= m.spineMaxWidth, JSON.stringify(size));
      const ratio = size.width / size.height;
      if (size.width > m.spineMinWidth && size.width < m.spineMaxWidth) {
        assert.ok(Math.abs(ratio - w / h) < 0.02, `ratio ${ratio} vs ${w / h}`);
      }
    }
  });

  it('thicker books get wider spines; placeholders are stable', () => {
    const thin = computeSpineSize({ id: 1, pageCount: 150, spine: null });
    const thick = computeSpineSize({ id: 1, pageCount: 800, spine: null });
    assert.ok(thick.width > thin.width);
    assert.deepEqual(computeSpineSize({ id: 7, pageCount: null, spine: null }), computeSpineSize({ id: 7, pageCount: null, spine: null }));
  });

  it('wraps books into rows that fit the shelf', () => {
    const items = Array.from({ length: 10 }, (_, i) => ({ book: i, size: { width: 40, height: 150 } }));
    const rows = packIntoRows(items, 130, 1);
    assert.deepEqual(rows.map((r) => r.length), [3, 3, 3, 1]);
    assert.equal(packIntoRows([], 100, 1).length, 1, 'empty shelf still renders one plank');
  });

  it('identity colour matrix when no adjustment', () => {
    assert.deepEqual(adjustmentMatrix({ brightness: 0, contrast: 0 }), [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]);
  });
});
