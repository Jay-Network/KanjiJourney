import { matchesStroke, resample, type Point } from "./writing";

export type Direction = "left to right" | "right to left" | "top to bottom" | "bottom to top";
export type Finding =
  | { type: "missing"; count: number }
  | { type: "extra"; count: number }
  | { type: "reversed"; stroke: number; expected: Direction }
  | { type: "order"; stroke: number; drawnAs: number }
  | { type: "shape"; stroke: number; issue: "too short" | "too long" | "misplaced" };
export type WritingGrade = { score: number; passed: boolean; findings: Finding[] };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const length = (p: Point[]) => p.slice(1).reduce((sum, q, i) => sum + distance(p[i], q), 0);
const valid = (p: Point[]) => p.length > 1 && p.every(q => Number.isFinite(q.x) && Number.isFinite(q.y));

function cost(drawn: Point[], expected: Point[]): number {
  if (!valid(drawn) || length(drawn) < 1) return 1000;
  const a = resample(drawn), b = resample(expected);
  const forward = a.reduce((sum, p, i) => sum + distance(p, b[i]), 0) / a.length;
  const reverse = a.reduce((sum, p, i) => sum + distance(p, b[b.length - 1 - i]), 0) / a.length;
  return Math.min(forward, reverse) + Math.abs(Math.log(length(drawn) / length(expected))) * 10;
}

// Minimum-cost, one-to-one matching. A stroke cannot satisfy two expected strokes.
// Geometry is matched before order/direction are graded, so a swap is identified.
function assignment(costs: number[][]): number[] {
  const n = costs.length, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0);
  const p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
  for (let row = 1; row <= n; row++) {
    p[0] = row;
    let column = 0;
    const min = Array(n + 1).fill(Infinity), used = Array(n + 1).fill(false);
    do {
      used[column] = true;
      const current = p[column];
      let delta = Infinity, next = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) {
        const value = costs[current - 1][j - 1] - u[current] - v[j];
        if (value < min[j]) { min[j] = value; way[j] = column; }
        if (min[j] < delta) { delta = min[j]; next = j; }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) { u[p[j]] += delta; v[j] -= delta; }
        else min[j] -= delta;
      }
      column = next;
    } while (p[column]);
    do { const previous = way[column]; p[column] = p[previous]; column = previous; } while (column);
  }
  const result = Array(n).fill(-1);
  for (let j = 1; j <= n; j++) result[p[j] - 1] = j - 1;
  return result;
}

function direction(expected: Point[]): Direction {
  const start = expected[0], end = expected[expected.length - 1];
  const dx = end.x - start.x, dy = end.y - start.y;
  return Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "left to right" : "right to left"
    : dy > 0 ? "top to bottom" : "bottom to top";
}

// Free hand has no guides: position and overall size are not mistakes. Fit the
// whole drawing uniformly, retaining relative stroke placement and aspect ratio.
// Clamping prevents tiny marks from being enlarged into a complete character.
function fitDrawing(drawn: Point[][], expected: Point[][]): Point[][] {
  const bounds = (strokes: Point[][]) => {
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const stroke of strokes) for (const p of stroke) {
      left = Math.min(left, p.x); right = Math.max(right, p.x);
      top = Math.min(top, p.y); bottom = Math.max(bottom, p.y);
    }
    return { x: (left + right) / 2, y: (top + bottom) / 2, w: right - left, h: bottom - top };
  };
  if (!drawn.length || drawn.some(p => !valid(p))) return drawn;
  const a = bounds(drawn), b = bounds(expected);
  const ratios = [a.w > 0 && b.w > 0 ? b.w / a.w : Infinity, a.h > 0 && b.h > 0 ? b.h / a.h : Infinity];
  const scale = Math.max(.5, Math.min(2, ...ratios));
  return drawn.map(stroke => stroke.map(p => ({ x: (p.x - a.x) * scale + b.x, y: (p.y - a.y) * scale + b.y })));
}

export function gradeWriting(drawn: Point[][], expected: Point[][]): WritingGrade {
  if (!expected.length || expected.length > 64 || drawn.length > 80 || expected.some(p => !valid(p) || length(p) < 1)) {
    return { score: 0, passed: false, findings: [] };
  }
  drawn = fitDrawing(drawn, expected);
  const findings: Finding[] = [], size = Math.max(drawn.length, expected.length);
  if (drawn.length < expected.length) findings.push({ type: "missing", count: expected.length - drawn.length });
  if (drawn.length > expected.length) findings.push({ type: "extra", count: drawn.length - expected.length });
  const matches = assignment(Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) =>
    i < expected.length && j < drawn.length ? cost(drawn[j], expected[i]) + Math.abs(i - j) * .001 : 2000)));
  // An outlying stroke can enlarge the whole drawing's box. Name length errors
  // relative to the other strokes, so that outlier is not called a short stroke.
  const ratios = expected.map((stroke, i) => {
    const points = drawn[matches[i]];
    return points && valid(points) ? length(points) / length(stroke) : 0;
  }).filter(ratio => ratio > 0).sort((a, b) => a - b);
  const middle = Math.floor(ratios.length / 2);
  const relativeScale = ratios.length ? (ratios.length % 2 ? ratios[middle] : (ratios[middle - 1] + ratios[middle]) / 2) : 1;
  let correct = 0;
  for (let i = 0; i < expected.length; i++) {
    const j = matches[i];
    if (j >= drawn.length) continue;
    const points = drawn[j], reference = expected[i], stroke = i + 1;
    const forward = matchesStroke(points, reference);
    const reversed = !forward && matchesStroke([...points].reverse(), reference);
    // With a missing/extra stroke, judge relative order rather than shifted numbers.
    const wrongOrder = drawn.length === expected.length ? i !== j : matches.some((other, k) =>
      k < expected.length && other < drawn.length && (k < i && other > j || k > i && other < j));
    if (wrongOrder) findings.push({ type: "order", stroke, drawnAs: j + 1 });
    if (reversed) findings.push({ type: "reversed", stroke, expected: direction(reference) });
    else if (!forward) {
      const ratio = valid(points) ? length(points) / length(reference) / relativeScale : 0;
      findings.push({ type: "shape", stroke, issue: ratio < .65 ? "too short" : ratio > 1.5 ? "too long" : "misplaced" });
    }
    if (forward && !wrongOrder) correct++;
  }
  const score = Math.round(correct * 100 / size);
  return { score, passed: score >= 80, findings };
}
