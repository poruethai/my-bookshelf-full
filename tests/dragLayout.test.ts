import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDropTarget, insertAt, type DropRow } from '../components/bookshelf/dragLayout';

// shelf 1 has two rows (books 1,2,3 then 4), shelf 2 is empty
const rows: DropRow[] = [
  { shelfId: 1, order: 0, x: 0, y: 0, width: 300, height: 100, padding: 10, gap: 2, ids: [1, 2, 3], widths: [40, 40, 40] },
  { shelfId: 1, order: 1, x: 0, y: 130, width: 300, height: 100, padding: 10, gap: 2, ids: [4], widths: [40] },
  { shelfId: 2, order: 2, x: 0, y: 260, width: 300, height: 100, padding: 10, gap: 2, ids: [], widths: [] },
];

test('drop position inside a row follows the book centres', () => {
  assert.equal(findDropTarget(rows, 5, 50, 99, 0)?.index, 0);
  assert.equal(findDropTarget(rows, 35, 50, 99, 0)?.index, 1);
  assert.equal(findDropTarget(rows, 290, 50, 99, 0)?.index, 3);
});

test('later rows of the same shelf continue the count', () => {
  const target = findDropTarget(rows, 290, 180, 99, 0);
  assert.equal(target?.shelfId, 1);
  assert.equal(target?.index, 4);
});

test('the dragged book is not counted', () => {
  assert.equal(findDropTarget(rows, 290, 50, 2, 0)?.index, 2);
  assert.equal(findDropTarget(rows, 290, 180, 2, 0)?.index, 3);
});

test('empty shelves and scrolling', () => {
  const target = findDropTarget(rows, 100, 300, 1, 0);
  assert.deepEqual([target?.shelfId, target?.index], [2, 0]);
  // after scrolling down 130px the second row sits where the first was
  assert.equal(findDropTarget(rows, 290, 50, 99, 130)?.index, 4);
});

test('insertAt moves a book within its shelf', () => {
  assert.deepEqual(insertAt([1, 2, 3, 4], 1, 2), [2, 3, 1, 4]);
  assert.deepEqual(insertAt([1, 2, 3], 3, 0), [3, 1, 2]);
  assert.deepEqual(insertAt([1, 2], 9, 5), [1, 2, 9]);
});
