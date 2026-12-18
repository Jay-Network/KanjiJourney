import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readSetChoice } = require('../.test-build/set-choice.js');

const all = [1, 2, 3, 4, 5].flatMap(n => JSON.parse(fs.readFileSync(`data/kanji/n${n}.json`)))
  .concat(JSON.parse(fs.readFileSync('data/kanji/extra.json')));
const byLiteral = new Map(all.map(k => [k.literal, k]));

for (const file of ['practice-set-a', 'practice-set-b']) {
  test(`${file}: single kanji, no repeats, every one with a meaning, a reading and a stroke count`, () => {
    const set = JSON.parse(fs.readFileSync(`data/${file}.json`));
    assert.ok(Array.isArray(set) && set.length > 0);
    assert.equal(new Set(set).size, set.length);
    for (const literal of set) {
      const k = byLiteral.get(literal);
      assert.ok(k, `${file}: no kanji data for ${literal}`);
      assert.ok(k.meanings[0] && (k.onReadings[0] || k.kunReadings[0]) && k.strokeCount > 0, literal);
    }
  });
}

test('the album and battle open on the set asked for: link first, then the last pick, else the first set', () => {
  const ids = ['n5', 'practice-set-a', 'practice-set-b'];
  assert.equal(readSetChoice([null, null], ids), 'n5');
  assert.equal(readSetChoice([null, 'practice-set-b'], ids), 'practice-set-b');
  assert.equal(readSetChoice(['practice-set-a', 'practice-set-b'], ids), 'practice-set-a');
  assert.equal(readSetChoice(['gone', 'also-gone'], ids), 'n5');
  assert.equal(readSetChoice(['', undefined], ids), 'n5');
});
