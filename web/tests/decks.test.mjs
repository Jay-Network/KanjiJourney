import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { termParts } = require('../.test-build/deck-text.js');

// Word decks (Jay 12-18 18:44): terms checked by JDialogs; each row works either way round (Japanese or English first).
const decks = ['physics', 'quantum', 'math', 'programming', 'english-grammar', 'semiconductors', 'embedded-automation', 'medical-clinical', 'medical-devices-lifescience', 'manufacturing-robotics-3dprinting', 'business-board-finance', '3d-modeling', 'japanese-language', 'biology'].map(id => ({ id, rows: JSON.parse(fs.readFileSync(`data/decks/${id}.json`)) }));
const all = [5, 4, 3, 2, 1].flatMap(n => JSON.parse(fs.readFileSync(`data/kanji/n${n}.json`)))
  .concat(JSON.parse(fs.readFileSync('data/kanji/extra.json')));
const dictionary = new Set(all.map(k => k.literal));

test('every deck row has a Japanese term, its kana reading, English and a level 1-3, each term once', () => {
  for (const { id, rows } of decks) {
    assert.ok(rows.length >= 50, id);
    for (const r of rows) {
      assert.ok(r.subcategory && r.term_ja && r.en, `${id}: ${JSON.stringify(r)}`);
      assert.match(r.reading, /^[぀-ヿ＝・ー]+$/u, `${id}: reading of ${r.term_ja}`);
      assert.ok([1, 2, 3].includes(r.level), `${id}: level of ${r.term_ja}`);
    }
    assert.equal(new Set(rows.map(r => r.term_ja)).size, rows.length, id);
  }
  assert.equal(decks.find(d => d.id === 'quantum').rows.length, 62);
  assert.ok(decks.find(d => d.id === 'quantum').rows.some(r => r.term_ja === '量子もつれ'));
});

test('a term splits into its kanji (each links to its card) and the rest; the decks\' kanji are in the dictionary, four named exceptions', () => {
  assert.deepEqual(termParts('量子もつれ'), [{ text: '量', kanji: true }, { text: '子', kanji: true }, { text: 'もつれ', kanji: false }]);
  assert.deepEqual(termParts('ボース＝アインシュタイン凝縮').filter(p => p.kanji).map(p => p.text), ['凝', '縮']);
  const missing = new Set(decks.flatMap(d => d.rows.flatMap(r => termParts(r.term_ja).filter(p => p.kanji && !dictionary.has(p.text)).map(p => p.text))));
  // Shown without a link (the deck page links only kanji the dictionary has): 閾, 喘 and 胚 are outside the 常用 list,
  // and 填 is the everyday form of 常用 塡. Any other gap fails here.
  assert.deepEqual([...missing].sort(), ['喘', '填', '胚', '閾'].sort());
});

test('EigoJourney English A1: 1,000 everyday words, each English word once, each with its Japanese and reading', () => {
  const rows = JSON.parse(fs.readFileSync('data/decks/eigo-a1.json'));
  assert.equal(rows.length, 1000);
  assert.equal(new Set(rows.map(r => r.en)).size, 1000);
  for (const r of rows) {
    assert.ok(r.term_ja && r.reading && r.en, JSON.stringify(r));
    assert.equal(r.level, 1);
  }
});

test('EigoJourney English A2: about 2,000 words, each English word once, each with its Japanese and reading', () => {
  const rows = JSON.parse(fs.readFileSync('data/decks/eigo-a2.json'));
  assert.ok(rows.length >= 1950 && rows.length <= 2000, String(rows.length));
  assert.equal(new Set(rows.map(r => r.en)).size, rows.length);
  for (const r of rows) assert.ok(r.term_ja && r.reading && r.en, JSON.stringify(r));
});
