import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { PER_STAGE, PASS, STAGES, stageQuestions, placement, recommendedLevel, verdict } = require('../.test-build/placement.js');

const seeded = (seed = 3) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pool = Array.from({ length: 12 }, (_, i) => ({ shown: `k${i}`, answer: `a${i % 9}` }));

test('a stage: five questions, four different choices each, the answer among them', () => {
  for (let seed = 1; seed < 30; seed++) {
    const qs = stageQuestions('n5', pool, seeded(seed));
    assert.equal(qs.length, PER_STAGE);
    assert.equal(new Set(qs.map(q => q.shown)).size, PER_STAGE);
    for (const q of qs) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.answer));
      assert.equal(q.prompt, 'What does it mean?');
    }
  }
  assert.equal(stageQuestions('hiragana', pool, seeded(1))[0].prompt, 'How is it read?');
  assert.deepEqual(stageQuestions('n5', pool.slice(0, 3)), [], 'too small a pool: no stage');
});

test('placement is the last stage passed in a row; a miss ends it', () => {
  const r = (id, right) => ({ id, right, of: 5 });
  assert.equal(placement([]), null);
  assert.equal(placement([r('hiragana', 3)]), null);
  assert.equal(placement([r('hiragana', 5), r('katakana', 4), r('n5', 2)]), 'katakana');
  assert.equal(placement([r('hiragana', 5), r('katakana', 5), r('n5', 4), r('n4', 5), r('n3', 1)]), 'n4');
  assert.equal(placement(STAGES.map(s => r(s.id, PASS))), 'n1');
  assert.equal(placement([r('hiragana', 5), r('n5', 5)]), 'hiragana', 'a skipped stage stops the climb');
});

test('the level to practise is one above the last kanji stage passed', () => {
  assert.equal(recommendedLevel(null), 5);
  assert.equal(recommendedLevel('katakana'), 5);
  assert.equal(recommendedLevel('n5'), 4);
  assert.equal(recommendedLevel('n3'), 2);
  assert.equal(recommendedLevel('n1'), 1);
  for (const s of [null, ...STAGES.map(x => x.id)]) assert.ok(verdict(s).length > 10);
});
