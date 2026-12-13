import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { matchesSpokenWord, normalizeSpeech, exampleFor } = require('../.test-build/speaking.js');
const words = require('../data/vocabulary/n5.json');
const word = words.find(w => w.id === 31391);
assert.ok(word, 'use an existing vocabulary entry');

test('spoken kanji, hiragana and katakana forms match the existing word', () => {
  assert.equal(matchesSpokenWord(word.kanjiForm, word), true);
  assert.equal(matchesSpokenWord(word.reading, word), true);
  const katakana = word.reading.replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  assert.equal(matchesSpokenWord(katakana, word), true);
});

test('surrounding words, spaces and punctuation do not obscure the target', () => {
  assert.equal(matchesSpokenWord(`「 ${[...word.kanjiForm].join(' ')} 」。`, word), true);
  const extra = words.find(w => !w.kanjiForm.includes(word.kanjiForm));
  assert.equal(matchesSpokenWord(`${extra.kanjiForm}、${word.kanjiForm}。${extra.kanjiForm}`, word), true);
});

test('a different word, silence and partial reading are refused', () => {
  const wrong = words.find(w => w.kanjiForm === '安全');
  assert.equal(matchesSpokenWord(wrong.kanjiForm, word), false);
  assert.equal(matchesSpokenWord('', word), false);
  assert.equal(matchesSpokenWord('。 ', word), false);
  assert.equal(matchesSpokenWord(word.reading.slice(0, 1), word), false);
  assert.equal(matchesSpokenWord('anything', { kanjiForm: '', reading: '', meanings: [] }), false);
});

test('normalization handles half-width katakana but preserves long vowels', () => {
  assert.equal(normalizeSpeech('ｶﾞ'), normalizeSpeech('ガ'));
  assert.notEqual(normalizeSpeech('カー'), normalizeSpeech('カ'));
});

test('examples come verbatim from existing vocabulary and no match stays absent', () => {
  const example = exampleFor('日', words);
  assert.ok(example.kanjiForm.includes('日'));
  assert.ok(words.some(w => w.kanjiForm === example.kanjiForm && w.reading === example.reading && w.meanings[0] === example.meanings[0]));
  assert.equal(exampleFor('not-in-data', words), undefined);
});
