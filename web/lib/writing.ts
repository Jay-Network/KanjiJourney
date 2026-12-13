export type Point = { x: number; y: number };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const length = (points: Point[]) => points.slice(1).reduce((n, p, i) => n + distance(p, points[i]), 0);

// Average neighbouring samples after spacing them evenly along the gesture.
// This damps finger tremor without erasing traversal order or retraced segments.
function steady(points: Point[]): Point[] {
  return resample(points, 64).map((p, i, all) => {
    if (i === 0 || i === all.length - 1) return p;
    const neighbours = all.slice(Math.max(0, i - 2), i + 3);
    return {
      x: neighbours.reduce((sum, q) => sum + q.x, 0) / neighbours.length,
      y: neighbours.reduce((sum, q) => sum + q.y, 0) / neighbours.length,
    };
  });
}

// Resample by distance, not event count: a slowly drawn corner must not carry
// more weight than a fast straight line. Coordinates stay in the 109px board.
export function resample(points: Point[], count = 32): Point[] {
  const total = length(points);
  if (!points.length || !total) return [];
  const result = [points[0]];
  let segment = 1, walked = 0;
  for (let i = 1; i < count; i++) {
    const target = total * i / (count - 1);
    while (segment < points.length - 1 && walked + distance(points[segment - 1], points[segment]) < target) {
      walked += distance(points[segment - 1], points[segment]);
      segment++;
    }
    const a = points[segment - 1], b = points[segment];
    const fraction = Math.min(1, (target - walked) / (distance(a, b) || 1));
    result.push({ x: a.x + (b.x - a.x) * fraction, y: a.y + (b.y - a.y) * fraction });
  }
  return result;
}

export function matchesStroke(drawn: Point[], expected: Point[]): boolean {
  if (drawn.length < 2 || expected.length < 2 ||
      [...drawn, ...expected].some(p => !Number.isFinite(p.x) || !Number.isFinite(p.y))) return false;
  drawn = steady(drawn);
  if (drawn.length < 2) return false;
  const drawnLength = length(drawn), expectedLength = length(expected);
  if (drawnLength < 2 || expectedLength < 2 || drawnLength / expectedLength < .65 || drawnLength / expectedLength > 1.5) return false;
  const first = drawn[0], last = drawn[drawn.length - 1];
  const start = expected[0], end = expected[expected.length - 1];
  if (distance(first, start) > 13 || distance(last, end) > 13) return false;
  // Reject reversal even for short strokes whose two ends fit the tolerance.
  const dx = last.x - first.x, dy = last.y - first.y;
  const ex = end.x - start.x, ey = end.y - start.y;
  if (Math.hypot(ex, ey) > 3 && (dx * ex + dy * ey) / (Math.hypot(dx, dy) * Math.hypot(ex, ey) || 1) < .4) return false;
  const a = resample(drawn), b = resample(expected);
  const errors = a.map((p, i) => distance(p, b[i]));
  return errors.reduce((sum, e) => sum + e, 0) / errors.length <= 9 && Math.max(...errors) <= 18;
}

export function strokePaths(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) && value.length > 0 && value.every(p => typeof p === "string" && /^M[\d\s.,+eE\-cCsSqQtTaAlLhHvVzZmM]+$/.test(p)) ? value : [];
  } catch { return []; }
}

// KanjiVG stores SVG centre lines, already ordered. Only called in the browser.
export function samplePath(data: string): Point[] {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", data);
  const total = path.getTotalLength();
  return Array.from({ length: 64 }, (_, i) => {
    const p = path.getPointAtLength(total * i / 63);
    return { x: p.x, y: p.y };
  });
}
