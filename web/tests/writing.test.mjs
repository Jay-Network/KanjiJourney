import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matchesStroke, strokePaths } from '../.test-build/writing.js';
import { gainXp, train, readCollection } from '../.test-build/collection.js';

// Sampled from the actual 日 KanjiVG data with SVGPathElement.getPointAtLength.
const sun = JSON.parse(readFileSync(new URL('./fixtures/sun.json', import.meta.url)));
const noisy = points => points.map((p, i) => ({x:p.x + Math.sin(i) * 2, y:p.y + Math.cos(i) * 2}));

test('all four correct strokes of 日 pass with finger-sized variation', () => {
  for (const stroke of sun) assert.equal(matchesStroke(noisy(stroke), stroke), true);
});
test('stroke 3 drawn before stroke 2 is refused', () => {
  assert.equal(matchesStroke(sun[2], sun[1]), false);
});
test('reversed strokes are refused, including short strokes', () => {
  for (const stroke of sun) assert.equal(matchesStroke([...stroke].reverse(), stroke), false);
  assert.equal(matchesStroke([{x:30,y:20},{x:20,y:20}], [{x:20,y:20},{x:30,y:20}]), false);
});
test('wrong placement, a tap, a scribble and invalid input are refused', () => {
  assert.equal(matchesStroke(sun[0].map(p => ({x:p.x + 25,y:p.y})), sun[0]), false);
  assert.equal(matchesStroke([sun[0][0],sun[0][0]], sun[0]), false);
  assert.equal(matchesStroke([...sun[0], ...[...sun[0]].reverse(), ...sun[0]], sun[0]), false);
  assert.equal(matchesStroke([{x:NaN,y:5},{x:3,y:8}], sun[0]), false);
});
test('a shortcut with the right endpoints cannot replace the corner of stroke 2', () => {
  assert.equal(matchesStroke([sun[1][0], sun[1].at(-1)], sun[1]), false);
});
test('retracing the shortest stroke and stopping at 60 percent are refused', () => {
  const shortest = sun[3];
  assert.equal(matchesStroke([...shortest, ...[...shortest].reverse(), ...shortest], shortest), false);
  assert.equal(matchesStroke(sun[2].slice(0, 39), sun[2]), false);
});
test('empty or invalid stroke data is unavailable', () => {
  for (const raw of [null,'{}','[1]','["<script>"]','oops','[]']) assert.deepEqual(strokePaths(raw), []);
});
test('writing gives 20 XP, tap practice keeps 10/2 and existing albums load', () => {
  assert.deepEqual(gainXp({level:1,xp:10},20), {level:2,xp:5});
  assert.deepEqual(train({level:1,xp:0},true), {level:1,xp:10});
  assert.deepEqual(train({level:1,xp:0},false), {level:1,xp:2});
  assert.deepEqual(gainXp({level:10,xp:30},20), {level:10,xp:50});
  assert.deepEqual(readCollection('{"日":{"level":2,"xp":5}}', [{literal:'日'}]), {'日':{level:2,xp:5}});
});
