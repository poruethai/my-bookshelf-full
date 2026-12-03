import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyMatrix, homography, isValidQuad, outputSize, quadFromRect, type Quad } from '../services/perspective';

const skewed: Quad = { tl: { x: 10, y: 20 }, tr: { x: 210, y: 5 }, br: { x: 230, y: 400 }, bl: { x: 0, y: 380 } };

test('homography maps every corner onto its target', () => {
  const target = quadFromRect({ originX: 0, originY: 0, width: 200, height: 380 });
  const m = homography(skewed, target);
  for (const k of ['tl', 'tr', 'br', 'bl'] as const) {
    const p = applyMatrix(m, skewed[k]);
    assert.ok(Math.abs(p.x - target[k].x) < 1e-6 && Math.abs(p.y - target[k].y) < 1e-6, k);
  }
});

test('output size follows the longest edges and respects the cap', () => {
  assert.deepEqual(outputSize(quadFromRect({ originX: 5, originY: 5, width: 100, height: 300 }), 1600), { width: 100, height: 300 });
  assert.deepEqual(outputSize(quadFromRect({ originX: 0, originY: 0, width: 1000, height: 3200 }), 1600), { width: 500, height: 1600 });
});

test('crossed or collapsed corners are rejected', () => {
  assert.equal(isValidQuad(skewed), true);
  assert.equal(isValidQuad({ ...skewed, tr: skewed.br, br: skewed.tr }), false);
  assert.equal(isValidQuad({ ...skewed, tr: skewed.tl }), false);
});
