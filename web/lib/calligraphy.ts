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

// ---------------------------------------------------------------------------------------------------------------
// The iPad app's calligraphy model, ported (Jay 12-18 18:58: "can't we use the actual calligraphy mode we developed
// for iPad mode?"). Sources in ios-app/KanjiJourney/Calligraphy:
//   Feedback/StrokeEndingDetector.swift  -> ipadEnding (same features, thresholds, weights and decision order)
//   Canvas/BrushEngine.swift             -> brushWidth (FudeBrushEngine.widthForPressure)
//   Canvas/CalligraphyCanvasUIView.swift -> fingerForces (pointData: a finger's pressure comes from its speed)
// The iPad measures in screen points and seconds. Its canvas is a square that fills the screen width less 16 pt on
// each side (CalligraphySessionView: .aspectRatio(1, .fit) + .padding(.horizontal)): about 800 pt on an 11-inch iPad
// in portrait (834 pt wide). So one KanjiVG unit is 800 / 109 ≈ 7.34 pt. Board points are converted into that space
// (and ms into seconds) and the iPad's own constants are used unchanged.
// ---------------------------------------------------------------------------------------------------------------

export const IPAD_PT_PER_UNIT = 800 / 109;
const K = IPAD_PT_PER_UNIT;

/** A point as the iPad detector sees it: pt, force 0..1, seconds since the stroke began. */
type PadPoint = { x: number; y: number; force: number; timestamp: number };

/** A pen stroke carries pressure on (nearly) every point; a finger or mouse stroke has p = 0. */
function hasPen(points: InkPoint[]): boolean {
  return points.length > 0 && points.filter(p => p.p > 0).length >= points.length * .8;
}

/** CalligraphyCanvasUIView.pointData, finger branch: slow = heavy, fast = light. 0 pt/s -> 0.7, 1500+ pt/s -> 0.2.
 *  Speed is taken from the previous point; the first point has none (0.7). */
export function fingerForces(points: InkPoint[]): number[] {
  const out: number[] = [];
  points.forEach((p, i) => {
    if (i === 0) { out.push(.7); return; }
    const q = points[i - 1], dt = (p.t - q.t) / 1000, d = Math.hypot(p.x - q.x, p.y - q.y);
    // A point that adds no distance (most often the lift, where the finger leaves the glass on the last spot) keeps
    // the force before it. Read as "speed 0" it drew a full-width dot at the end of every finger sweep, so a はらい
    // ended like a とめ (tutoringjay:0's live check 12-19, web 0.38.0).
    if (i > 1 && d < .25) { out.push(out[i - 1]); return; }
    const velocity = dt > .0001 ? d * K / dt : 0;
    out.push(.7 - .5 * Math.min(1, velocity / 1500));
  });
  return out;
}

/** The force the iPad would have recorded at each point: the pen's pressure, or a finger's speed-made pressure. */
export function strokeForces(points: InkPoint[]): number[] {
  return hasPen(points) ? points.map(p => p.p) : fingerForces(points);
}

// FudeBrushEngine: 1.5 pt at no pressure to 32 pt at full, on a power curve (exponent 1.8) that gives light pressure
// more range. Each stamp is drawn out to 1.4x that size (inkBleedRadius, a soft edge that the overlapping stamps fill
// in), so the ink seen on screen is 1.4x the width: 0.29 to 6.1 board units.
const FUDE = { minWidth: 1.5, maxWidth: 32, pressureCurve: 1.8, inkBleedRadius: 1.4 } as const;

/** FudeBrushEngine.widthForPressure, as the visible ink width in board units. */
export function brushWidth(force: number): number {
  const pressure = Math.max(0, Math.min(1, force));
  const pt = FUDE.minWidth + (FUDE.maxWidth - FUDE.minWidth) * Math.pow(pressure, 1 / FUDE.pressureCurve);
  return pt * FUDE.inkBleedRadius / K;
}

/** Ink width at each point: a pen follows its pressure, a finger or mouse its speed, as on the iPad. */
export function brushWidths(points: InkPoint[]): number[] {
  return strokeForces(points).map(brushWidth);
}

const mean = (values: number[]) => values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0;

/** computeVariance: population variance; 0 under two values. */
function variance(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  return values.reduce((s, v) => s + (v - m) * (v - m), 0) / values.length;
}

/** computeVelocities: pt/s per segment; a segment with no time repeats the previous speed. */
function velocities(points: PadPoint[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const dist = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    const dt = points[i].timestamp - points[i - 1].timestamp;
    out.push(dt > .0001 ? dist / dt : out[out.length - 1] ?? 0);
  }
  return out;
}

function wrap(angle: number): number {
  while (angle > Math.PI) angle -= 2 * Math.PI;
  while (angle < -Math.PI) angle += 2 * Math.PI;
  return angle;
}

/** computeDirectionStability: 1 = one steady direction, 0 = chaotic. Segments under 0.1 pt are skipped. */
function directionStability(points: PadPoint[]): number {
  if (points.length < 3) return 1;
  const angles: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x, dy = points[i].y - points[i - 1].y;
    if (dx * dx + dy * dy > .01) angles.push(Math.atan2(dy, dx));
  }
  if (angles.length < 2) return 1;
  let total = 0;
  for (let i = 1; i < angles.length; i++) total += Math.abs(wrap(angles[i] - angles[i - 1]));
  return Math.max(0, 1 - total / (angles.length - 1) / Math.PI);
}

/** computeEndDirectionChange: the window's first half against its second half. A 30°-135° turn scores up to 1 (full
 *  from 60°); sharper scores 0.5; gentler scores half. */
function endDirectionChange(points: PadPoint[]): { score: number; change: number } {
  if (points.length < 4) return { score: 0, change: 0 };
  const mid = Math.floor(points.length / 2), last = points.length - 1;
  const first = Math.atan2(points[mid].y - points[0].y, points[mid].x - points[0].x);
  const second = Math.atan2(points[last].y - points[mid].y, points[last].x - points[mid].x);
  const change = Math.abs(wrap(second - first));
  const score = change > Math.PI / 6 && change < Math.PI * 3 / 4 ? Math.min(1, change / (Math.PI / 3))
    : change >= Math.PI * 3 / 4 ? .5 : change / (Math.PI / 3) * .5;
  return { score, change };
}

type Scored = { score: number; profile: string };

/** 止め: the pressure stays (0.3 or more, steady) and the speed falls to nothing, in one direction. */
function scoreTome(points: PadPoint[]): Scored {
  const pressures = points.map(p => p.force), speeds = velocities(points);
  const avgEndPressure = mean(pressures);
  const pressureAboveThreshold = avgEndPressure >= .3 ? 1 : avgEndPressure / .3;
  const pressureStability = Math.max(0, 1 - variance(pressures) * 10);
  const finalVelocity = speeds[speeds.length - 1] ?? 0, avgVelocity = mean(speeds);
  const velocityDecay = avgVelocity > .01 ? Math.max(0, 1 - finalVelocity / avgVelocity) : 1;
  const score = pressureAboveThreshold * .3 + pressureStability * .3 + velocityDecay * .25 + directionStability(points) * .15;
  return { score, profile: `steady→stop (p=${avgEndPressure.toFixed(2)}, v_decay=${velocityDecay.toFixed(2)})` };
}

/** はね: the pressure dips, then spikes in the last 40% of the window; the speed peaks at the very end; it turns. */
function scoreHane(points: PadPoint[]): Scored & { change: number } {
  const pressures = points.map(p => p.force), speeds = velocities(points);
  if (pressures.length < 4) return { score: 0, profile: "too few points for hane", change: 0 };
  const split = Math.max(1, Math.floor(pressures.length * 3 / 5));
  const body = pressures.slice(0, split), tip = pressures.slice(split);
  const bodyMin = Math.min(...body), tipMax = tip.length ? Math.max(...tip) : 0;
  const hasDip = bodyMin < .25, hasSpike = tipMax > bodyMin + .15;
  const dipSpikeScore = hasDip && hasSpike ? Math.min(1, (tipMax - bodyMin) / .3)
    : hasSpike ? .4 * Math.min(1, (tipMax - bodyMin) / .2) : 0;
  let velocitySpike = 0;
  if (speeds.length >= 2) {
    const maxV = Math.max(...speeds), finalV = Math.max(...speeds.slice(-2));
    velocitySpike = maxV > .01 ? finalV / maxV : 0;
  }
  const direction = endDirectionChange(points);
  const score = dipSpikeScore * .45 + velocitySpike * .30 + direction.score * .25;
  return { score, profile: `drop→spike (dip=${bodyMin.toFixed(2)}, spike=${tipMax.toFixed(2)})`, change: direction.change };
}

/** はらい: the pressure falls steadily and smoothly to under 0.1 while the speed holds, in one direction. */
function scoreHarai(points: PadPoint[]): Scored & { velocityMaintained: number; finalPressure: number } {
  const pressures = points.map(p => p.force), speeds = velocities(points);
  let decreaseCount = 0;
  for (let i = 1; i < pressures.length; i++) if (pressures[i] <= pressures[i - 1] + .02) decreaseCount++;
  const monotonicRatio = decreaseCount / Math.max(1, pressures.length - 1);
  const finalPressure = pressures[pressures.length - 1] ?? 0;
  const taperComplete = finalPressure < .1 ? 1 : Math.max(0, 1 - (finalPressure - .1) / .3);
  const gradients = pressures.slice(1).map((p, i) => p - pressures[i]);
  const smoothness = Math.max(0, 1 - variance(gradients) * 50);
  let velocityMaintained = .5;
  if (speeds.length >= 2) {
    const half = Math.floor(speeds.length / 2);
    const avgFirst = mean(speeds.slice(0, half)), avgSecond = mean(speeds.slice(speeds.length - half));
    velocityMaintained = avgFirst > .01 ? Math.min(1, avgSecond / avgFirst) : .5;
  }
  const score = monotonicRatio * .25 + taperComplete * .25 + smoothness * .20 + velocityMaintained * .15 + directionStability(points) * .15;
  return { score, profile: `gradual→taper (final_p=${finalPressure.toFixed(2)}, mono=${(monotonicRatio * 100).toFixed(0)}%)`,
    velocityMaintained, finalPressure };
}

// ---------------------------------------------------------------------------------------------------------------
// Routing by input (jworks:47, 12-19). The iPad's ending checks are built on pen pressure: a finger or mouse sweep at
// steady speed carries no fade, and its speed-made pressure only falls on a fast flick, so the iPad port read mouse
// sweeps as stops in jworks:47's browser check (大 at 390 px). So a pen stroke (pressure on most points) is read by the
// iPad port, ipadEnding; any other stroke by the website's own reader, fingerEnding, exactly as it was at v0.37.0.
// The ink width model (brushWidths) is the iPad's for every stroke.
// ---------------------------------------------------------------------------------------------------------------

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

/** What a reader saw; one shape for both readers. */
export type EndingRead = {
  reader: "pen/iPad" | "finger";
  ending: Ending | null;            // null only from the iPad port ("unknown": under 6 points, or no score reached 0.25)
  confidence: number | null;        // pen/iPad: the winning score, 0..1. finger: null
  scores: Record<Ending, number> | null; // pen/iPad: all three scores. finger: null
  endSpeed: number;                 // pen/iPad: はらい's "velocity maintained" (2nd half / 1st half of the end window,
                                    // at most 1). finger: last 20% speed / middle speed
  turn: number;                     // degrees. pen/iPad: はね's direction change across the end window. finger: tail turn
  taper: number | null;             // pen/iPad: the final pen pressure. finger: null
  profile: string | null;           // pen/iPad: the detector's profile. finger: null
};

/** How a drawn stroke ends. A pen stroke (pressure on at least 80% of its points, the website's "pen only" test) is
 *  read by the iPad port; any other stroke (finger, mouse) by the website's own reader. */
export function readEnding(points: InkPoint[]): EndingRead {
  return hasPen(points) ? ipadEnding(points) : fingerEnding(points);
}

/** The website's reader, unchanged from v0.37.0 (git HEAD 12-19). Board units are the 109 px KanjiVG box; time in ms. */
export function fingerEnding(points: InkPoint[]): EndingRead {
  const base = { reader: "finger" as const, confidence: null, scores: null, profile: null };
  const cum = along(points), total = cum[cum.length - 1] || 0;
  if (points.length < 3 || total < 4) return { ...base, ending: "tome", endSpeed: 0, turn: 0, taper: null };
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
  return { ...base, ending, endSpeed, turn, taper };
}

/** StrokeEndingDetector.detect: score the last 20% of the points (at least 4) as とめ, はね and はらい and take the
 *  highest; of equal scores the first wins, as Swift's max(by:) keeps the first. Board units in, time in ms.
 *  Built for pen pressure; readEnding sends it pen strokes only. */
export function ipadEnding(points: InkPoint[]): EndingRead {
  const pen = hasPen(points), forces = strokeForces(points);
  const pad: PadPoint[] = points.map((p, i) => ({ x: p.x * K, y: p.y * K, force: forces[i], timestamp: p.t / 1000 }));
  if (pad.length < 6) {
    return { reader: "pen/iPad", ending: null, confidence: 0, scores: { tome: 0, hane: 0, harai: 0 }, endSpeed: 0, turn: 0,
      taper: null, profile: "insufficient data" };
  }
  const end = pad.slice(-Math.max(4, Math.trunc(pad.length * .2)));
  const tome = scoreTome(end), hane = scoreHane(end), harai = scoreHarai(end);
  const ranked: [Ending, Scored][] = [["tome", tome], ["hane", hane], ["harai", harai]];
  let best = ranked[0];
  for (const entry of ranked.slice(1)) if (best[1].score < entry[1].score) best = entry;
  const read = { reader: "pen/iPad" as const, scores: { tome: tome.score, hane: hane.score, harai: harai.score }, endSpeed: harai.velocityMaintained,
    turn: hane.change * 180 / Math.PI, taper: pen ? harai.finalPressure : null };
  if (best[1].score < .25) return { ending: null, confidence: best[1].score, ...read, profile: "ambiguous ending" };
  return { ending: best[0], confidence: best[1].score, ...read, profile: best[1].profile };
}

export type StrokeResult = { index: number; matched: boolean; expected: Ending[]; drawn: Ending | null; right: boolean; read?: EndingRead };
export type CalligraphyGrade = { strokes: StrokeResult[]; endingsRight: number; endingsTotal: number; points: number; passed: boolean };

export const CALLIGRAPHY_POINTS = { ending: 5, allRight: 20 } as const;
export const CALLIGRAPHY_LEVEL = 2;

/** Strokes are graded in order: stroke i must have the shape of expected stroke i, then its ending is read.
 *  A matched stroke whose ending the reader cannot tell (drawn null) is not right. */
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
