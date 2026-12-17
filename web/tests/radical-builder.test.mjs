import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { buildRounds, buildable, pick, ROUND_LENGTH, OPTIONS } = require('../.test-build/radical-builder.js');

const seeded = (seed = 7) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const rel = read('../data/relationships/kanji-radical.json');
const radicals = new Map(read('../data/radicals.json').map(r => [r.id, r]));
const pool = read('../data/kanji/n5.json').map(k => ({ literal: k.literal, meaning: k.meanings[0], reading: '',
  parts: (rel[k.id] ?? []).filter(id => radicals.has(id)).map(id => ({ id, literal: radicals.get(id).literal, meaning: radicals.get(id).meaningEn })) }));

test('N5 has enough kanji with 2 or 3 parts for a round', () => {
  assert.ok(pool.filter(buildable).length >= ROUND_LENGTH * 4);
});

test('a round: different kanji, each with all its parts among 8 different options, decoys not its own', () => {
  for (let seed = 1; seed < 30; seed++) {
    const rounds = buildRounds(pool, seeded(seed));
    assert.equal(rounds.length, ROUND_LENGTH);
    assert.equal(new Set(rounds.map(r => r.kanji.literal)).size, ROUND_LENGTH);
    for (const r of rounds) {
      const ids = r.options.map(o => o.id);
      assert.equal(ids.length, OPTIONS);
      assert.equal(new Set(ids).size, OPTIONS);
      assert.ok(r.kanji.parts.every(p => ids.includes(p.id)));
      assert.ok(r.options.every(o => o.literal !== r.kanji.literal), 'the kanji itself is never an option');
    }
  }
});

test('picks: own parts are right once each; a decoy is wrong; done when every part is found', () => {
  const [round] = buildRounds(pool, seeded(3));
  const decoy = round.options.find(o => !round.kanji.parts.some(p => p.id === o.id));
  assert.equal(pick(round, [], decoy.id).right, false);
  let picked = [];
  round.kanji.parts.forEach((p, i) => {
    const r = pick(round, picked, p.id);
    assert.equal(r.right, true);
    assert.equal(r.done, i === round.kanji.parts.length - 1);
    picked = r.picked;
  });
  assert.equal(pick(round, picked, round.kanji.parts[0].id).right, false, 'the same part twice is not new');
  assert.deepEqual(buildRounds([], seeded(1)), []);
});
