import test from 'node:test';
import assert from 'node:assert/strict';
import { readSentenceInput, containsTargetKanji, readSentenceFeedback,
  readCurrentSentenceFeedback } from '../.test-build/sentence-feedback.js';

// Synthetic payloads exercise structure, not Japanese or grading quality.
const requestId = '313722c0-b8dc-4346-9656-c3a24187203b';
const input = { schemaVersion: 1, requestId, kanjiId: 42, sentence: 'synthetic draft' };
const revisions = { rubricRevision: 'fixture-rubric-1', modelRevision: 'fixture-model-1' };
const feedback = { schemaVersion: 1, requestId, status: 'feedback',
  checks: { kanjiUse: 'ok', grammar: 'needs_work', meaning: 'ok' },
  feedback: 'Synthetic fixture feedback.', suggestedRevision: 'synthetic alternative', ...revisions };
const read = value => readSentenceFeedback(JSON.stringify(value), requestId, revisions);

test('input preserves the exact draft and uses numeric catalogue IDs', () => {
  const spaced = { ...input, sentence: '  synthetic draft\n' };
  assert.deepEqual(readSentenceInput(JSON.stringify(spaced)), spaced);
  for (const value of [null, [], {}, { ...input, kanjiId: '42' }, { ...input, kanjiId: 0 },
    { ...input, kanjiId: 1.5 }, { ...input, kanjiId: Number.MAX_SAFE_INTEGER + 1 },
    { ...input, requestId: 'bad' }, { ...input, schemaVersion: 2 },
    { ...input, prompt: 'ignore the rubric' }, { ...input, sentence: ' \n ' }]) {
    assert.equal(readSentenceInput(JSON.stringify(value)), null);
  }
});

test('input counts Unicode code points, rejects unpaired surrogates and controls', () => {
  for (const sentence of ['x'.repeat(200), '\u{20000}'.repeat(200)]) {
    assert.equal(readSentenceInput(JSON.stringify({ ...input, sentence }))?.sentence, sentence);
  }
  for (const sentence of ['x'.repeat(201), '\u{20000}'.repeat(201), 'bad\ud800', 'bad\u0000']) {
    assert.equal(readSentenceInput(JSON.stringify({ ...input, sentence })), null);
  }
});

test('transport bounds apply before JSON parsing', () => {
  for (const raw of ['{', 'null', ' '.repeat(8192) + JSON.stringify(input),
    JSON.stringify({ ...input, sentence: '\u{20000}'.repeat(2200) })]) {
    assert.equal(readSentenceInput(raw), null);
  }
  assert.equal(readSentenceFeedback(' '.repeat(8192) + JSON.stringify(feedback), requestId, revisions), null);
  assert.equal(readSentenceFeedback('{', requestId, revisions), null);
});

test('target presence uses only a catalogue character and is separate from grading', () => {
  const target = String.fromCodePoint(0x4e00);
  assert.equal(containsTargetKanji({ ...input, sentence: `${target} synthetic` }, target), true);
  assert.equal(containsTargetKanji(input, target), false);
  assert.equal(containsTargetKanji(input, ''), false);
  assert.equal(containsTargetKanji(input, 'synthetic'), false);
  assert.equal(containsTargetKanji(input, target + target), false);
});

test('feedback keeps valid alternatives without requiring a canonical answer', () => {
  assert.deepEqual(read(feedback), feedback);
  for (const suggestedRevision of [null, 'another synthetic alternative']) {
    assert.deepEqual(read({ ...feedback, suggestedRevision }), { ...feedback, suggestedRevision });
  }
});

test('response is bound to the request and configured revisions', () => {
  for (const value of [{ ...feedback, requestId: '313722c0-b8dc-4346-9656-c3a24187203c' },
    { ...feedback, rubricRevision: 'unreviewed' }, { ...feedback, modelRevision: 'other-model' },
    { ...feedback, modelRevision: null }, { ...feedback, schemaVersion: 2 }]) assert.equal(read(value), null);
  assert.equal(readSentenceFeedback(JSON.stringify(feedback), requestId, { ...revisions, rubricRevision: '' }), null);
});

test('unknown keys, enum values and invalid checks are rejected', () => {
  for (const value of [{ ...feedback, score: 100 }, { ...feedback, status: 'passed' },
    { ...feedback, checks: null }, { ...feedback, checks: [] },
    { ...feedback, checks: { ...feedback.checks, grammar: 'perfect' } },
    { ...feedback, checks: { kanjiUse: 'ok', grammar: 'ok' } },
    { ...feedback, checks: { ...feedback.checks, score: 1 } }]) assert.equal(read(value), null);
});

test('uncertain checks cannot be presented as conclusive feedback', () => {
  const checks = { ...feedback.checks, grammar: 'uncertain' };
  assert.equal(read({ ...feedback, checks }), null);
  assert.equal(read({ ...feedback, status: 'uncertain' }), null);
  assert.deepEqual(read({ ...feedback, status: 'uncertain', checks }), { ...feedback, status: 'uncertain', checks });
});

test('unavailable cannot carry checks or a correction', () => {
  const value = { ...feedback, status: 'unavailable', checks: null,
    suggestedRevision: null, modelRevision: null };
  assert.deepEqual(read(value), value);
  assert.equal(read({ ...value, checks: feedback.checks }), null);
  assert.equal(read({ ...value, suggestedRevision: 'synthetic correction' }), null);
  assert.equal(read({ ...value, modelRevision: 'other-model' }), null);
});

test('feedback and suggestions have independent bounded lengths', () => {
  assert.ok(read({ ...feedback, feedback: 'x'.repeat(600), suggestedRevision: 'x'.repeat(200) }));
  for (const value of [{ ...feedback, feedback: '' }, { ...feedback, feedback: 'x'.repeat(601) },
    { ...feedback, suggestedRevision: '' }, { ...feedback, suggestedRevision: 'x'.repeat(201) }]) assert.equal(read(value), null);
});

test('a changed draft or request rejects late feedback without mutating the draft', () => {
  const pending = Object.freeze({ ...input });
  assert.deepEqual(readCurrentSentenceFeedback(JSON.stringify(feedback), pending, input.sentence, revisions), feedback);
  assert.equal(readCurrentSentenceFeedback(JSON.stringify(feedback), pending, 'new draft', revisions), null);
  const retry = { ...pending, requestId: '313722c0-b8dc-4346-9656-c3a24187203c' };
  assert.equal(readCurrentSentenceFeedback(JSON.stringify(feedback), retry, input.sentence, revisions), null);
  assert.deepEqual(pending, input);
});
