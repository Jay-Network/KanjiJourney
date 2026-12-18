import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { importLink, importParts, LINK_LIMIT } = require('../.test-build/import-link.js');

const kanji = Array.from({ length: 433 }, (_, i) => String.fromCodePoint(0x4e00 + i * 7));

test('a big set goes in parts, each link under the limit, nothing lost or repeated, order kept', () => {
  const parts = importParts(kanji);
  assert.ok(parts.length >= 3);
  for (const p of parts) assert.ok(importLink(p).length <= LINK_LIMIT, importLink(p).length);
  assert.deepEqual(parts.flat(), kanji);
});

test('a small set is one link; the link form is unchanged', () => {
  assert.deepEqual(importParts(['山', '水']), [['山', '水']]);
  assert.equal(importLink(['山', '水']), 'kanjijourney://import?kanji=%E5%B1%B1,%E6%B0%B4&source=tutoringjay');
  assert.deepEqual(importParts([]), []);
});
