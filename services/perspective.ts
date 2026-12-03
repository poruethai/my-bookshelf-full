import type { CropRect } from '@/types/image';

export interface Point {
  x: number;
  y: number;
}

/** Four corners of the area to keep, in source-image pixels, clockwise from top-left. */
export interface Quad {
  tl: Point;
  tr: Point;
  br: Point;
  bl: Point;
}

export const QUAD_CORNERS = ['tl', 'tr', 'br', 'bl'] as const;
export type QuadCorner = (typeof QUAD_CORNERS)[number];

/** Row-major 3x3 matrix: [a b c, d e f, g h i]. */
export type Matrix3 = [number, number, number, number, number, number, number, number, number];

export function quadFromRect(rect: CropRect): Quad {
  const { originX: x, originY: y, width: w, height: h } = rect;
  return { tl: { x, y }, tr: { x: x + w, y }, br: { x: x + w, y: y + h }, bl: { x, y: y + h } };
}

export function scaleQuad(quad: Quad, factor: number): Quad {
  const s = (p: Point): Point => ({ x: p.x * factor, y: p.y * factor });
  return { tl: s(quad.tl), tr: s(quad.tr), br: s(quad.br), bl: s(quad.bl) };
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Size of the straightened output: the longer of each pair of opposite edges,
 * shrunk proportionally so the long side is at most `maxLongSide`.
 */
export function outputSize(quad: Quad, maxLongSide: number): { width: number; height: number } {
  let width = Math.max(distance(quad.tl, quad.tr), distance(quad.bl, quad.br));
  let height = Math.max(distance(quad.tl, quad.bl), distance(quad.tr, quad.br));
  const scale = Math.min(1, maxLongSide / Math.max(width, height, 1));
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));
  return { width, height };
}

/** True when the four corners form a convex, non-degenerate shape in clockwise order. */
export function isValidQuad(quad: Quad): boolean {
  const { tl, tr, br, bl } = quad;
  const turns: [Point, Point, Point][] = [
    [tl, tr, br],
    [tr, br, bl],
    [br, bl, tl],
    [bl, tl, tr],
  ];
  let sign = 0;
  for (const [a, b, c] of turns) {
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cross) < 1e-6) return false;
    const s = Math.sign(cross);
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}

function at<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error('Index out of range');
  return item;
}

/** Solves A·x = b (n×n) by Gaussian elimination with partial pivoting. */
function solve(a: number[][], b: number[]): number[] {
  const n = b.length;
  const m = a.map((row, i) => [...row, at(b, i)]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(at(at(m, r), col)) > Math.abs(at(at(m, pivot), col))) pivot = r;
    const pivotRow = at(m, pivot);
    if (Math.abs(at(pivotRow, col)) < 1e-12) throw new Error('Singular matrix');
    m[pivot] = at(m, col);
    m[col] = pivotRow;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const row = at(m, r);
      const f = at(row, col) / at(pivotRow, col);
      for (let c = col; c <= n; c++) row[c] = at(row, c) - f * at(pivotRow, c);
    }
  }
  return m.map((row, i) => at(row, n) / at(row, i));
}

/** Homography that maps each `from` corner onto the matching `to` corner. */
export function homography(from: Quad, to: Quad): Matrix3 {
  const a: number[][] = [];
  const b: number[] = [];
  for (const k of QUAD_CORNERS) {
    const { x, y } = from[k];
    const { x: u, y: v } = to[k];
    a.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    a.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const h = solve(a, b);
  return [at(h, 0), at(h, 1), at(h, 2), at(h, 3), at(h, 4), at(h, 5), at(h, 6), at(h, 7), 1];
}

export function applyMatrix(m: Matrix3, p: Point): Point {
  const w = m[6] * p.x + m[7] * p.y + m[8];
  return { x: (m[0] * p.x + m[1] * p.y + m[2]) / w, y: (m[3] * p.x + m[4] * p.y + m[5]) / w };
}
