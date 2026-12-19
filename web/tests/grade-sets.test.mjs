import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { GRADE_SETS, gradeLiterals, gradeSetId } = require('../.test-build/grade-sets.js');
const { pathKey, pathLabel } = require('../.test-build/path-choice.js');

// Jay 12-18 18:44: kanji in the order Japanese children learn them. Grades 1-6 are the 1,026 教育漢字, Junior high the
// rest of the 2,136 常用漢字; JLPT stays as an extra option (18:5x).
const all = [5, 4, 3, 2, 1].flatMap(n => JSON.parse(fs.readFileSync(`data/kanji/n${n}.json`)))
  .concat(JSON.parse(fs.readFileSync('data/kanji/extra.json')));

test('the school grades hold the 1,026 教育漢字 and the 2,136 常用漢字, each kanji once', () => {
  const grades = gradeLiterals(all);
  assert.deepEqual(GRADE_SETS.map(g => grades[g.id].length), [80, 160, 200, 202, 193, 191, 1110]);
  const flat = Object.values(grades).flat();
  assert.equal(flat.length, 2136);
  assert.equal(new Set(flat).size, 2136);
  for (const l of ['一', '日', '大', '山']) assert.ok(grades.g1.includes(l), l);
  assert.ok(grades.jh.includes('衝'));
  assert.equal(gradeSetId(8), 'jh');
  assert.equal(gradeSetId(9), undefined);
});

test('a grade is in commonness order: the most common kanji first', () => {
  const grades = gradeLiterals(all);
  const byLiteral = new Map(all.map(k => [k.literal, k]));
  const freq = grades.g1.map(l => byLiteral.get(l).frequency ?? Infinity);
  assert.deepEqual(freq, [...freq].sort((a, b) => a - b));
});

test('Quiz and Browse open a grade by default; an old JLPT link still works', () => {
  assert.equal(pathKey({}), 'g1');
  assert.equal(pathKey({ set: 'g4' }), 'g4');
  assert.equal(pathKey({ set: 'jh' }), 'jh');
  assert.equal(pathKey({ level: '5' }), 'n5');
  assert.equal(pathKey({ set: 'nope', level: '9' }), 'g1');
  assert.equal(pathLabel('g3'), 'Grade 3');
  assert.equal(pathLabel('jh'), 'Junior high');
  assert.equal(pathLabel('n2'), 'JLPT N2');
});
