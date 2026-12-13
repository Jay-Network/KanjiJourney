import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { matchesSpokenWord, normalizeSpeech, exampleFor } = require('../.test-build/speaking.js');
const words = require('../data/vocabulary/n5.json');
// Same pool as the album: the five level files plus the words with no level on Waller's list.
const allWords = [...[5, 4, 3, 2, 1].flatMap(level => require(`../data/vocabulary/n${level}.json`)),
  ...require('../data/vocabulary/other.json')];
const kanji = [5, 4, 3, 2, 1].flatMap(level => require(`../data/kanji/n${level}.json`));
const knownLevels = new Map(kanji.map(k => [k.literal, k.jlpt]));
const day = kanji.find(k => k.literal === '日');
const word = allWords.find(w => w.id === 31391);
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
  const wrong = allWords.find(w => w.kanjiForm === '安全');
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
  const example = exampleFor(day, words, knownLevels);
  assert.ok(example.kanjiForm.includes('日'));
  assert.ok(words.some(w => w.kanjiForm === example.kanjiForm && w.reading === example.reading && w.meanings[0] === example.meanings[0]));
  assert.equal(exampleFor({ literal: 'not-in-data', jlpt: 5 }, words, knownLevels), undefined);
});

test('JDialogs choices win, and the pairs it flagged no longer share a word', () => {
  const ex = literal => exampleFor({ literal, jlpt: 5 }, allWords, knownLevels);
  assert.equal(ex('京').kanjiForm, '東京');
  assert.equal(ex('下').reading, 'した');
  for (const [a, b] of [['子', '女'], ['人', '二'], ['分', '半']]) assert.notEqual(ex(a).kanjiForm, ex(b).kanjiForm);
});

test('beginner day card prefers every day over same day despite vocabulary level labels', () => {
  const example = exampleFor(day, allWords, knownLevels);
  const expected = allWords.find(w => w.kanjiForm === '毎日');
  assert.equal(example.kanjiForm, expected.kanjiForm);
  assert.equal(example.reading, expected.reading);
  assert.notEqual(example.kanjiForm, '同日');
});

test('unknown or harder kanji lose priority, while missing familiar candidates still have an example', () => {
  const everyDay = allWords.find(w => w.kanjiForm === '毎日');
  const sameDay = allWords.find(w => w.kanjiForm === '同日');
  const candidates = [sameDay, everyDay];
  assert.equal(exampleFor(day, candidates, knownLevels).kanjiForm, everyDay.kanjiForm);
  const unknownOther = new Map(knownLevels); unknownOther.delete('同');
  assert.equal(exampleFor(day, candidates, unknownOther).kanjiForm, everyDay.kanjiForm);
  assert.equal(exampleFor(day, [sameDay], knownLevels).kanjiForm, sameDay.kanjiForm);
});
