import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { nextSentence } = require('../.test-build/example-sentences.js');
const stock = JSON.parse(readFileSync(new URL('../data/example-sentences.json', import.meta.url)));

test('every stocked sentence was checked, uses its kanji, and has a reading and English', () => {
  for (const [kanji, list] of Object.entries(stock)) {
    assert.equal([...kanji].length, 1);
    assert.equal(new Set(list.map(s => s.sentence)).size, list.length, `${kanji}: no duplicates`);
    for (const s of list) {
      assert.ok(s.sentence.includes(kanji), `${s.sentence} uses ${kanji}`);
      assert.ok(s.reading && s.english && s.checkedBy, `${s.sentence} is complete and checked`);
    }
  }
});

test('the next sentence is always a different one when there is a choice', () => {
  for (let i = 0; i < 50; i++) {
    const r = () => (i * 0.137) % 1;
    for (let count = 2; count < 5; count++) for (let cur = 0; cur < count; cur++) {
      const n = nextSentence(count, cur, r);
      assert.ok(n !== cur && n >= 0 && n < count);
    }
  }
  assert.equal(nextSentence(1, 0), 0);
  assert.equal(nextSentence(0, 0), 0);
});
