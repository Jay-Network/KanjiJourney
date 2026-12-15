import { matchesStroke, type Point } from "./writing";

// Calligraphy mode (Jay 12-14 07:00): "the player has to draw with details like とめはねはらい nailed to get points".
// Each stroke's ENDING is graded by code: とめ (stop), はね (flick), はらい (sweep). The expected ending comes from the
// stroke's KanjiVG type (data/kanji/stroke-types.json). Mapping and English words checked by JDialogs 12-14
// (school print style, all 26 rows OK; agent-text/jdialogs-0/kanjijourney-endings-20261214.md).

export type Ending = "tome" | "hane" | "harai";
export type InkPoint = Point & { t: number; p: number }; // t = ms since the stroke began, p = pen pressure 0..1 (0 = none)

export const ENDINGS: Record<Ending, { jp: string; en: string }> = {
  tome: { jp: "とめ", en: "stop" },
  hane: { jp: "はね", en: "flick" },
  harai: { jp: "はらい", en: "sweep" },
};

// KanjiVG stroke symbols. "a"/"b"/"c" suffixes are size variants of the same stroke.
const HANE = /[㇚㇆㇟㇂㇁㇃㇈㇉㇖㇙㇌㇢㇗]/;
const HARAI = /[㇒㇏㇀㇇㇓㇋]/;

/** The ending(s) a stroke of this KanjiVG type should have. "A/B" types accept either stroke's ending. */
export function expectedEndings(type: string): Ending[] {
  const one = (t: string): Ending => HANE.test(t) ? "hane" : HARAI.test(t) ? "harai" : "tome";
  return [...new Set(type.split("/").map(one))];
}

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function along(points: InkPoint[]): number[] {
  const out = [0];
  for (let i = 1; i < points.length; i++) out.push(out[i - 1] + dist(points[i - 1], points[i]));
  return out;
}

function pointAt(points: InkPoint[], cum: number[], d: number): InkPoint {
  const i = cum.findIndex(c => c >= d);
  if (i <= 0) return points[Math.max(0, i)];
  const f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
  const a = points[i - 1], b = points[i];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, t: a.t + (b.t - a.t) * f, p: a.p + (b.p - a.p) * f };
}

function angle(ax: number, ay: number, bx: number, by: number): number {
  const c = (ax * bx + ay * by) / ((Math.hypot(ax, ay) * Math.hypot(bx, by)) || 1);
  return Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
}

export type EndingRead = { ending: Ending; endSpeed: number; turn: number; taper: number | null };

/** How a drawn stroke ends. Board units are the 109 px KanjiVG box; time in ms. */
export function readEnding(points: InkPoint[]): EndingRead {
  const cum = along(points), total = cum[cum.length - 1] || 0;
  if (points.length < 3 || total < 4) return { ending: "tome", endSpeed: 0, turn: 0, taper: null };
  // はね: the last few units leave the line the stroke was on at a sharp angle.
  // The body stretch sits right before the tail and is short, so a corner earlier in a turning stroke (横折) is not
  // mistaken for a hook at its end.
  const tail = Math.min(Math.max(3, total * .12), 10);
  const bodyFrom = pointAt(points, cum, Math.max(0, total - tail - Math.max(3, tail * 1.5)));
  const bodyTo = pointAt(points, cum, total - tail), end = points[points.length - 1];
  const turn = angle(bodyTo.x - bodyFrom.x, bodyTo.y - bodyFrom.y, end.x - bodyTo.x, end.y - bodyTo.y);
  // Speed of the last ~20% against the stroke's own typical speed: a stop slows down, a sweep keeps going.
  const speed = (from: number, to: number) => {
    const a = pointAt(points, cum, from), b = pointAt(points, cum, to);
    return (to - from) / Math.max(1, b.t - a.t);
  };
  const mid = speed(total * .2, total * .7);
  const endSpeed = speed(total * .8, total) / (mid || 1);
  // Pen only: does the pressure lighten as the stroke lifts?
  const pressures = points.filter(p => p.p > 0);
  let taper: number | null = null;
  if (pressures.length >= points.length * .8) {
    const avg = (from: number, to: number) => {
      const ps = points.filter((_, i) => cum[i] >= from && cum[i] <= to).map(p => p.p);
      return ps.length ? ps.reduce((s, p) => s + p, 0) / ps.length : 0;
    };
    const body = avg(total * .3, total * .7);
    taper = body ? avg(total * .85, total) / body : null;
  }
  let ending: Ending;
  if (turn >= 55 && tail >= 3) ending = "hane";
  else if ((taper !== null && taper < .6) || endSpeed >= .75) ending = "harai";
  else ending = "tome";
  return { ending, endSpeed, turn, taper };
}

export type StrokeResult = { index: number; matched: boolean; expected: Ending[]; drawn: Ending | null; right: boolean; read?: EndingRead };
export type CalligraphyGrade = { strokes: StrokeResult[]; endingsRight: number; endingsTotal: number; points: number; passed: boolean };

export const CALLIGRAPHY_POINTS = { ending: 5, allRight: 20 } as const;
export const CALLIGRAPHY_LEVEL = 2;

/** Strokes are graded in order: stroke i must have the shape of expected stroke i, then its ending is read. */
export function gradeCalligraphy(drawn: InkPoint[][], expected: Point[][], types: string[]): CalligraphyGrade {
  const strokes = expected.map((path, index): StrokeResult => {
    const want = expectedEndings(types[index] ?? "");
    const ink = drawn[index];
    const matched = Boolean(ink && matchesStroke(ink, path));
    const read = ink && matched ? readEnding(ink) : null;
    const got = read ? read.ending : null;
    // JDialogs: a vertical (㇑) is graded とめ, but a slight taper must not fail it. Read as はらい only because the
    // pen lightened (it did not keep its speed), it still counts as a stop.
    const slightTaper = got === "harai" && /^㇑/.test(types[index] ?? "") && read !== null && read.endSpeed < .75;
    return { index, matched, expected: want, drawn: slightTaper ? "tome" : got, right: got !== null && (want.includes(got) || slightTaper),
      ...(read ? { read } : {}) };
  });
  const endingsRight = strokes.filter(s => s.right).length, endingsTotal = strokes.length;
  const allRight = endingsRight === endingsTotal && drawn.length === expected.length;
  const points = endingsRight * CALLIGRAPHY_POINTS.ending + (allRight ? CALLIGRAPHY_POINTS.allRight : 0);
  return { strokes, endingsRight, endingsTotal, points, passed: endingsTotal > 0 && endingsRight / endingsTotal >= .8 && drawn.length === expected.length };
}
