import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { mainCollection, readMain, albumStores } = require('../.test-build/main-collection.js');

const store = entries => {
  const map = new Map(Object.entries(entries));
  return { get length() { return map.size; }, key: i => [...map.keys()][i] ?? null, getItem: k => map.get(k) ?? null };
};

test('a kanji is one kanji: its best progress in any set, counted once', () => {
  const main = mainCollection([
    { 日: { level: 2, xp: 5 }, 人: { level: 1, xp: 0 } },
    { 日: { level: 3, xp: 1 }, 山: { level: 1, xp: 4, guidedClean: true } },
    { 日: { level: 3, xp: 0, guidedClean: true } },
  ]);
  assert.deepEqual(main, { 日: { level: 3, xp: 1, guidedClean: true }, 人: { level: 1, xp: 0 }, 山: { level: 1, xp: 4, guidedClean: true } });
  assert.equal(Object.keys(main).length, 3);
});

test('broken or impossible entries never count', () => {
  assert.deepEqual(mainCollection([null, [], 'x', { 日: { level: 11, xp: 0 }, 人: { level: 1, xp: -1 }, 山: { level: 1.5, xp: 0 } }]), {});
});

test('a set reads its own kanji from the whole main collection', () => {
  const storage = store({
    'kanjijourney-album-v1:n5': JSON.stringify({ 日: { level: 4, xp: 0 } }),
    'kanjijourney-album-v1:practice-set-a': JSON.stringify({ 日: { level: 2, xp: 0 }, 栃: { level: 1, xp: 0 } }),
    'kanjijourney-album-v1:broken': '{oops',
    'kanjijourney-auth': JSON.stringify({ 日: { level: 9, xp: 0 } }),
  });
  assert.equal(albumStores(storage).length, 2);
  const setA = [{ literal: '日' }, { literal: '栃' }];
  assert.deepEqual(readMain(storage, setA), { 日: { level: 4, xp: 0 }, 栃: { level: 1, xp: 0 } });
  assert.deepEqual(readMain(storage, [{ literal: '人' }]), {});
});
