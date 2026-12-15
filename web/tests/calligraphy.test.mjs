import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readEnding, expectedEndings, gradeCalligraphy } = require('../.test-build/calligraphy.js');
const types = require('../data/kanji/stroke-types.json');

// A synthetic stroke: points along a polyline, with a speed profile and a pressure profile (both by fraction 0..1).
function stroke(corners, { speed = () => 1, pressure = () => 0, step = 1 } = {}) {
  const pts = [];
  let t = 0;
  const total = corners.slice(1).reduce((n, c, i) => n + Math.hypot(c[0] - corners[i][0], c[1] - corners[i][1]), 0);
  let walked = 0;
  for (let i = 1; i < corners.length; i++) {
    const [ax, ay] = corners[i - 1], [bx, by] = corners[i];
    const len = Math.hypot(bx - ax, by - ay);
    for (let d = 0; d < len; d += step) {
      const f = (walked + d) / total;
      if (pts.length) t += step / (speed(f) * .2);
      pts.push({ x: ax + (bx - ax) * d / len, y: ay + (by - ay) * d / len, t, p: pressure(f) });
    }
    walked += len;
  }
  const [lx, ly] = corners[corners.length - 1];
  t += step / (speed(1) * .2);
  pts.push({ x: lx, y: ly, t, p: pressure(1) });
  return pts;
}

test('a stroke that slows to a stop reads as とめ', () => {
  const s = stroke([[20, 50], [90, 50]], { speed: f => f > .8 ? .25 : 1 });
  assert.equal(readEnding(s).ending, 'tome');
});

test('a stroke that keeps its speed while lifting, or lightens its pen, reads as はらい', () => {
  assert.equal(readEnding(stroke([[80, 20], [30, 80]], { speed: f => f > .7 ? 1.3 : 1 })).ending, 'harai');
  const pen = stroke([[80, 20], [30, 80]], { speed: f => f > .8 ? .5 : 1, pressure: f => f > .8 ? .2 : .7 });
  assert.equal(readEnding(pen).ending, 'harai');
});

test('a sharp flick at the very end reads as はね; a corner earlier in a turning stroke does not', () => {
  const hook = stroke([[55, 15], [55, 85], [48, 79]], { speed: f => f > .9 ? 1.2 : 1 });
  assert.equal(readEnding(hook).ending, 'hane');
  const turn = stroke([[20, 30], [80, 30], [80, 80]], { speed: f => f > .85 ? .25 : 1 });
  assert.equal(readEnding(turn).ending, 'tome');
});

test('KanjiVG types map to the expected ending; "A/B" accepts either', () => {
  assert.deepEqual(expectedEndings('㇐a'), ['tome']);
  assert.deepEqual(expectedEndings('㇒'), ['harai']);
  assert.deepEqual(expectedEndings('㇚'), ['hane']);
  assert.deepEqual(expectedEndings('㇔/㇏').sort(), ['harai', 'tome']);
  // 水: vertical hook, then the two left strokes and the right sweep.
  assert.deepEqual(types['水'].map(t => expectedEndings(t)[0]), ['hane', 'harai', 'harai', 'harai']);
});

test('grading follows stroke order and pays points per right ending', () => {
  const path = [[20, 50], [90, 50]].map(([x, y]) => ({ x, y }));
  const expected = [Array.from({ length: 64 }, (_, i) => ({ x: 20 + 70 * i / 63, y: 50 }))];
  const good = gradeCalligraphy([stroke([[20, 50], [90, 50]], { speed: f => f > .8 ? .25 : 1 })], expected, ['㇐']);
  assert.equal(good.endingsRight, 1); assert.equal(good.passed, true); assert.equal(good.points, 25);
  const swept = gradeCalligraphy([stroke([[20, 50], [90, 50]], { speed: f => f > .7 ? 1.4 : 1 })], expected, ['㇐']);
  assert.equal(swept.endingsRight, 0); assert.equal(swept.strokes[0].drawn, 'harai'); assert.equal(swept.points, 0);
  assert.equal(path.length, 2);
});
