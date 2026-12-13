import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readBlob, mergeBlobs, blobFromStorage, writeBlobToStorage } = require('../.test-build/album-sync.js');

function storage(entries = {}) {
  const map = new Map(Object.entries(entries));
  return { get length() { return map.size; }, key: i => [...map.keys()][i] ?? null,
    getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), map };
}
const stats = (draws, rounds, points) => ({ draws, rounds, points, misses: {} });

test('merging keeps every kanji at its higher level and XP, and a clean guided write from either phone', () => {
  const a = readBlob({ sets: { n5: { collection: { 日: { level: 2, xp: 10 }, 一: { level: 1, xp: 5, guidedClean: true } } } } });
  const b = readBlob({ sets: { n5: { collection: { 日: { level: 1, xp: 90 }, 人: { level: 1, xp: 0 }, 一: { level: 1, xp: 8 } } } } });
  const m = mergeBlobs(a, b).sets.n5.collection;
  assert.deepEqual(m.日, { level: 2, xp: 10 });
  assert.deepEqual(m.一, { level: 1, xp: 8, guidedClean: true });
  assert.deepEqual(m.人, { level: 1, xp: 0 });
  assert.deepEqual(mergeBlobs(b, a).sets.n5.collection, m);
});

test('the bar comes from the phone that drew and played more, never a sum', () => {
  const a = readBlob({ sets: { n5: { collection: {}, stats: stats(3, 1, 20) } } });
  const b = readBlob({ sets: { n5: { collection: {}, stats: stats(2, 9, 140) } } });
  assert.deepEqual(mergeBlobs(a, b).sets.n5.stats, stats(3, 1, 20));
  assert.deepEqual(mergeBlobs(b, a).sets.n5.stats, stats(3, 1, 20));
  const c = readBlob({ sets: { n5: { collection: {} } } });
  assert.deepEqual(mergeBlobs(c, b).sets.n5.stats, stats(2, 9, 140));
});

test('malformed cloud data is dropped item by item, not trusted', () => {
  const blob = readBlob({ sets: { n5: { collection: { 日: { level: 11, xp: 0 }, 月: { level: 1, xp: -1 }, toolong: { level: 1, xp: 0 }, 山: { level: 1, xp: 3 } } },
    'Bad Id': { collection: { 日: { level: 1, xp: 0 } } } } });
  assert.deepEqual(Object.keys(blob.sets), ['n5']);
  assert.deepEqual(blob.sets.n5.collection, { 山: { level: 1, xp: 3 } });
  assert.deepEqual(readBlob(null), { v: 1, sets: {} });
  assert.deepEqual(readBlob('nonsense'), { v: 1, sets: {} });
});

test('reads this phone\'s albums and bars, writes back only what changed', () => {
  const s = storage({
    'kanjijourney-album-v1:n5': JSON.stringify({ 日: { level: 1, xp: 0 } }),
    'kanjijourney-challenge-v1:n5': JSON.stringify(stats(0, 1, 10)),
    'kanjijourney-auth': 'not an album', 'kanjijourney-album-v1:practice-set-a': '{broken',
  });
  const local = blobFromStorage(s);
  assert.deepEqual(Object.keys(local.sets), ['n5']);
  assert.deepEqual(writeBlobToStorage(local, s), []);
  const cloud = readBlob({ sets: { n5: { collection: { 日: { level: 2, xp: 0 } } }, 'practice-set-a': { collection: { 人: { level: 1, xp: 0 } } } } });
  const changed = writeBlobToStorage(mergeBlobs(cloud, local), s);
  assert.deepEqual(changed.sort(), ['kanjijourney-album-v1:n5', 'kanjijourney-album-v1:practice-set-a']);
  assert.equal(s.getItem('kanjijourney-auth'), 'not an album');
  assert.deepEqual(JSON.parse(s.getItem('kanjijourney-album-v1:n5')), { 日: { level: 2, xp: 0 } });
});
