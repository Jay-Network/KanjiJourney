import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readEnding, ipadEnding, fingerEnding, gradeCalligraphy, brushWidth, brushWidths, fingerForces, IPAD_PT_PER_UNIT: K } = require('../.test-build/calligraphy.js');

// The iPad's calligraphy model, ported to the web Brush mode (lib/calligraphy.ts). Sources:
// ios-app/KanjiJourney/Calligraphy/Feedback/StrokeEndingDetector.swift, Canvas/BrushEngine.swift,
// Canvas/CalligraphyCanvasUIView.swift, and the cases in ios-app/KanjiJourneyTests/KanjiJourneyTests.swift.

const close = (actual, expected, eps = 1e-9) => assert.ok(Math.abs(actual - expected) < eps, `${actual} ≉ ${expected}`);

// An iPad CalligraphyPointData list (pt, force, seconds) as web InkPoints (board units, ms, pressure).
const fromIPad = rows => rows.map(([x, y, force, seconds]) => ({ x: x / K, y: y / K, t: seconds * 1000, p: force }));

// A stroke captured the way the board (components/calligraphy-practice.tsx) captures it: a pen (or finger, p = 0)
// sampled at `hz` along legs { to: [x, y], ms, p: [from, to], ease }, a sample kept only after 0.25 units of travel,
// then the lift point (pointerup) `liftMs` after the last sample, with the pen's last pressure.
function capture(start, legs, { hz = 240, finger = false, liftMs = 1000 / 240, liftAhead = 0 } = {}) {
  const dt = 1000 / hz;
  const raw = [{ x: start[0], y: start[1], t: 0, p: finger ? 0 : legs[0].p[0] }];
  let [x, y] = start, t0 = 0;
  for (const leg of legs) {
    const [tx, ty] = leg.to;
    for (let t = dt; t <= leg.ms + 1e-6; t += dt) {
      const u = t / leg.ms, s = leg.ease === 'out' ? 1 - (1 - u) ** 2 : leg.ease === 'in' ? u * u : u;
      raw.push({ x: x + (tx - x) * s, y: y + (ty - y) * s, t: t0 + t, p: finger ? 0 : leg.p[0] + (leg.p[1] - leg.p[0]) * u });
    }
    x = tx; y = ty; t0 += leg.ms;
  }
  const kept = [raw[0]];
  for (const q of raw.slice(1)) {
    const last = kept[kept.length - 1];
    if (Math.hypot(q.x - last.x, q.y - last.y) > .25) kept.push(q);
  }
  const end = raw[raw.length - 1], last = kept[kept.length - 1], before = raw[raw.length - 2];
  // liftAhead > 0: the pointer lifts while still moving, `liftAhead` more samples of travel past the last one.
  const lift = { x: end.x + (end.x - before.x) * liftAhead, y: end.y + (end.y - before.y) * liftAhead, t: end.t + liftMs, p: last.p };
  kept.push(lift);
  return kept;
}

// --- Ported from KanjiJourneyTests.swift -------------------------------------------------------------------------

test('testPressureAnalyzer stroke (5 points): the detector needs 6, so the ending is unknown ("insufficient data")', () => {
  const points = fromIPad([[0, 0, .3, 0], [10, 10, .5, .1], [20, 20, .8, .2], [30, 30, .6, .3], [40, 40, .2, .4]]);
  const read = readEnding(points);
  assert.equal(read.ending, null);
  assert.equal(read.profile, 'insufficient data');
  assert.equal(read.confidence, 0);
});

test('testBrushWidthRange: FudeBrushEngine widths, 1.5 pt to 32 pt on the 1.8 power curve, 1.4x soft edge', () => {
  close(brushWidth(0), 1.5 * 1.4 / K);
  close(brushWidth(1), 32 * 1.4 / K);
  close(brushWidth(.5), (1.5 + 30.5 * Math.pow(.5, 1 / 1.8)) * 1.4 / K);
  close(brushWidth(-1), brushWidth(0)); close(brushWidth(2), brushWidth(1)); // pressure is clamped to 0..1
  // On the 109-unit board: a hairline at no pressure, about today's widest stroke at full pressure.
  assert.ok(brushWidth(0) > .28 && brushWidth(0) < .3, String(brushWidth(0)));
  assert.ok(brushWidth(1) > 6 && brushWidth(1) < 6.2, String(brushWidth(1)));
  let previous = -Infinity;
  for (let p = 0; p <= 1; p += .05) { assert.ok(brushWidth(p) > previous); previous = brushWidth(p); }
});

test('testCalligraphyStrokeRenderer stroke (2 points): pen widths follow pressure; too short to read an ending', () => {
  const points = fromIPad([[50, 50, .5, 0], [100, 100, .8, .1]]);
  assert.deepEqual(brushWidths(points), [brushWidth(.5), brushWidth(.8)]);
  assert.equal(readEnding(points).ending, null);
});

// --- Finger pressure (CalligraphyCanvasUIView.pointData, finger branch) ----------------------------------------

test('a finger or mouse gets the iPad finger pressure: 0.7 when still, 0.2 from 1500 pt/s, and widths follow it', () => {
  const unit = K; // ms to cross one board unit (K pt) at 1000 pt/s
  const points = [{ x: 10, y: 10, t: 0, p: 0 }, { x: 11, y: 10, t: unit * 2, p: 0 }, { x: 12, y: 10, t: unit * 2 + unit / 3, p: 0 },
    { x: 12, y: 10, t: unit * 4, p: 0 }];
  const forces = fingerForces(points);
  close(forces[0], .7);                      // first point: no speed yet
  close(forces[1], .7 - .5 * 500 / 1500);   // 500 pt/s
  close(forces[2], .2);                      // 3000 pt/s, capped at 1500
  // Did not move (a lift on the last spot): keeps the force before it. The iPad reads it as still (0.7), which drew a
  // full-width dot at the end of every finger sweep on the website (tutoringjay:0's check 12-19); a deliberate change.
  close(forces[3], .2);
  const w = brushWidths(points);
  assert.ok(w[0] > w[1] && w[1] > w[2] && w[3] === w[2]);
});

// --- One stroke per ending, as point lists ----------------------------------------------------------------------

test('a pen stroke that keeps its pressure and slows to a halt reads as とめ', () => {
  const s = capture([20, 50], [{ to: [80, 50], ms: 300, p: [.6, .6] }, { to: [90, 50], ms: 200, p: [.6, .6], ease: 'out' }],
    { liftMs: 80 });
  const read = readEnding(s);
  assert.equal(read.ending, 'tome', JSON.stringify(read));
  assert.ok(read.scores.tome > read.scores.harai && read.scores.tome > read.scores.hane);
  assert.match(read.profile, /^steady→stop/);
});

test('a pen stroke that lightens into the corner, then presses and snaps off up-left reads as はね', () => {
  const s = capture([55, 15], [{ to: [55, 72], ms: 300, p: [.55, .55] }, { to: [55, 80], ms: 150, p: [.55, .12], ease: 'out' },
    { to: [48, 73], ms: 50, p: [.12, .5], ease: 'in' }], { liftAhead: 1 });
  const read = readEnding(s);
  assert.equal(read.ending, 'hane', JSON.stringify(read));
  assert.ok(read.turn > 90, String(read.turn));
  assert.match(read.profile, /^drop→spike/);
});

test('a pen stroke that keeps moving while its pressure fades to nothing reads as はらい', () => {
  const s = capture([80, 20], [{ to: [60, 44], ms: 180, p: [.6, .6] }, { to: [30, 80], ms: 220, p: [.6, .04] }], { liftAhead: 1 });
  const read = readEnding(s);
  assert.equal(read.ending, 'harai', JSON.stringify(read));
  assert.ok(read.taper < .1, String(read.taper));
  assert.match(read.profile, /^gradual→taper/);
});

// --- Routing by input (jworks:47, 12-19): pen -> iPad port, finger or mouse -> the website's reader ----------------

const hookShape = [[55, 15], [{ to: [55, 72], ms: 300 }, { to: [55, 80], ms: 150, ease: 'out' }, { to: [48, 73], ms: 50, ease: 'in' }]];

test('a pen stroke is read by the iPad port; a finger or mouse stroke by the website reader', () => {
  const pen = capture([80, 20], [{ to: [30, 80], ms: 400, p: [.6, .1] }], { liftAhead: 1 });
  assert.deepEqual(readEnding(pen), ipadEnding(pen));
  assert.equal(readEnding(pen).reader, 'pen/iPad');
  const finger = capture([80, 20], [{ to: [30, 80], ms: 400 }], { finger: true, hz: 60, liftAhead: 1 });
  const read = readEnding(finger);
  assert.deepEqual(read, fingerEnding(finger));
  assert.equal(read.reader, 'finger');
  assert.equal(read.confidence, null); assert.equal(read.scores, null); assert.equal(read.profile, null); assert.equal(read.taper, null);
});

test('a mouse-like stroke at constant speed, lifted while moving fast, reads as はらい', () => {
  // 60 Hz samples at a steady 200 units/s, the pointerup one frame further on.
  const s = capture([80, 20], [{ to: [30, 80], ms: 390 }], { finger: true, hz: 60, liftMs: 1000 / 60, liftAhead: 1 });
  const read = readEnding(s);
  assert.equal(read.reader, 'finger');
  assert.equal(read.ending, 'harai', JSON.stringify(read));
});

test('with a finger or mouse, a halt reads as とめ and a sharp turn at the very end as はね', () => {
  const stop = capture([20, 50], [{ to: [80, 50], ms: 300 }, { to: [90, 50], ms: 250, ease: 'out' }], { finger: true, hz: 60, liftMs: 120 });
  assert.equal(readEnding(stop).ending, 'tome');
  const hook = capture(hookShape[0], hookShape[1], { finger: true, hz: 60, liftAhead: 1 });
  assert.equal(readEnding(hook).ending, 'hane');
  // Graded as a right はね for a ㇚ stroke.
  const expected = [Array.from({ length: 64 }, (_, i) => i < 56 ? { x: 55, y: 15 + 65 * i / 55 } : { x: 55 - (i - 55), y: 80 - (i - 55) })];
  const graded = gradeCalligraphy([hook], expected, ['㇚']).strokes[0];
  assert.equal(graded.matched, true); assert.equal(graded.drawn, 'hane'); assert.equal(graded.right, true);
});

test('a pen stroke with the hook shape but no pressure press keeps the iPad reading', () => {
  const s = capture(hookShape[0], hookShape[1].map(leg => ({ ...leg, p: [.55, .55] })), { liftAhead: 1 });
  const read = readEnding(s);
  assert.equal(read.reader, 'pen/iPad');
  assert.deepEqual(read, ipadEnding(s));
  assert.notEqual(read.ending, 'hane');
});

test('the end window is the last 20% of the points (at least 4), and equal-looking endings are scored as the iPad does', () => {
  // Six pen points, 10 pt apart every 0.1 s at pressure 0.5: the window is the last 4 points. Hand-computed from
  // StrokeEndingDetector: とめ 0.3 + 0.3 + 0 + 0.15, はね 0 + 0.3 + 0, はらい 0.25 + 0 + 0.2 + 0.15 + 0.15.
  const points = fromIPad(Array.from({ length: 6 }, (_, i) => [i * 10, 0, .5, i / 10]));
  const read = readEnding(points);
  close(read.scores.tome, .75, 1e-12); close(read.scores.hane, .3, 1e-12); close(read.scores.harai, .75, 1e-12);
  close(read.endSpeed, 1, 1e-12); assert.equal(read.turn, 0); close(read.taper, .5);
});

// tutoringjay:0's live check 12-19 (web 0.38.0): every finger sweep ended in a full-width dot, because the lift point
// sits on the last spot and read as "speed 0". It now keeps the width before it, so a fast finger sweep ends thin.
test('finger ink: a lift on the last spot keeps the thin end of a fast sweep (no dot)', () => {
  const pts = [];
  for (let i = 0; i <= 12; i++) pts.push({ x: 10 + i * 5, y: 10 + i * 5, t: i < 6 ? i * 40 : 200 + (i - 5) * 8, p: 0 });
  const last = pts[pts.length - 1];
  pts.push({ ...last, t: last.t + 5 });               // the lift: same spot
  const w = brushWidths(pts);
  assert.equal(w[w.length - 1], w[w.length - 2]);
  assert.ok(w[w.length - 1] < w[0] * .7, `end ${w[w.length - 1]} vs start ${w[0]}`);
  assert.ok(fingerForces(pts).at(-1) < .7);
});
