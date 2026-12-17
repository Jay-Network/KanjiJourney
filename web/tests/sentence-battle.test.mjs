import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { checkSentence, readGrade, sentenceStrike, sentenceMultiplier, SENTENCE_MAX } = require('../.test-build/sentence-battle.js');
const { createGradeHandler, createWarmHandler } = require('../.test-build/sentence-grader-server.js');

test('code checks: uses the kanji, Japanese only, a whole sentence, not too long', () => {
  assert.deepEqual(checkSentence('山', ' 山に 行きます。 '), { ok: true, sentence: '山に 行きます。' });
  assert.equal(checkSentence('山', '').ok, false);
  assert.match(checkSentence('山', '川に行きます。').reason, /山/);
  assert.match(checkSentence('山', 'I like 山').reason, /Japanese/);
  assert.match(checkSentence('山', '山。').reason, /whole sentence/);
  assert.match(checkSentence('山', '山山山').reason, /whole sentence/);
  assert.match(checkSentence('山', '山が' + 'あ'.repeat(SENTENCE_MAX)).reason, /under/);
  assert.equal(checkSentence('日', '日曜日に、友だちと「山」へ行きました！').ok, true);
});

test('a grade is read only when it has the grader shape', () => {
  assert.deepEqual(readGrade({ uses_kanji: true, grammatical: true, natural: 2.6, meaning_en: ' I go to the mountain. ', fix: '' }),
    { usesKanji: true, grammatical: true, natural: 3, meaning: 'I go to the mountain.', fix: '' });
  assert.equal(readGrade({ uses_kanji: 'yes', grammatical: true, natural: 2 }), null);
  assert.equal(readGrade({ uses_kanji: true, grammatical: true, natural: 'x' }), null);
  assert.equal(readGrade(null), null);
  assert.equal(readGrade({ uses_kanji: true, grammatical: false, natural: 9 }).natural, 3);
});

test('strikes: a better sentence hits harder; a wrong one misses and shows the fix; no grade never pretends', () => {
  const graded = g => ({ state: 'graded', grade: { usesKanji: true, grammatical: true, natural: 0, meaning: 'm', fix: '', ...g } });
  assert.equal(sentenceStrike('山', graded({ natural: 3 })).multiplier, 2);
  assert.ok(sentenceMultiplier(3) > sentenceMultiplier(2) && sentenceMultiplier(2) > sentenceMultiplier(0));
  const wrong = sentenceStrike('山', graded({ grammatical: false, fix: '週末は山に行きました。' }));
  assert.equal(wrong.right, false);
  assert.ok(wrong.notes.some(n => n.includes('週末は山に行きました。')));
  assert.equal(sentenceStrike('山', graded({ usesKanji: false })).right, false);
  const none = sentenceStrike('山', { state: 'unavailable' });
  assert.equal(none.right, true);
  assert.equal(none.multiplier, sentenceMultiplier(0));
  assert.match(none.notes[0], /could not be checked/);
});

const post = body => new Request('http://x/api/battle/grade', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const reply = (status, body) => async () => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

test('the server sends only kanji and sentence, checks first, and answers unavailable for every grader failure', async () => {
  let sent;
  const ok = createGradeHandler({ base: 'http://g/', fetchImpl: async (url, init) => { sent = { url, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ uses_kanji: true, grammatical: true, natural: 2, meaning_en: 'x', fix: '', ms: 700 })); } });
  const r = await ok(post({ kanji: '山', sentence: '山に行きます。', name: 'someone' }));
  assert.equal(r.status, 200);
  assert.equal((await r.json()).state, 'graded');
  assert.deepEqual(sent, { url: 'http://g/grade', body: { kanji: '山', sentence: '山に行きます。' } });
  assert.equal((await ok(post({ kanji: '山', sentence: 'hello' }))).status, 400, 'code checks run on the server too');
  assert.equal((await ok(post({ kanji: '山山山山山', sentence: '山に行きます。' }))).status, 400);
  for (const fetchImpl of [reply(503, { state: 'loading' }), reply(502, {}), reply(200, { nonsense: 1 }), async () => { throw new Error('down'); }]) {
    const h = createGradeHandler({ base: 'http://g', fetchImpl });
    assert.deepEqual(await (await h(post({ kanji: '山', sentence: '山に行きます。' }))).json(), { state: 'unavailable' });
  }
  const slow = createGradeHandler({ base: 'http://g', timeoutMs: 30, fetchImpl: (url, init) => new Promise((_, reject) =>
    init.signal.addEventListener('abort', () => reject(new Error('aborted')))) });
  assert.deepEqual(await (await slow(post({ kanji: '山', sentence: '山に行きます。' }))).json(), { state: 'unavailable' });
  assert.deepEqual(await (await createGradeHandler({})(post({ kanji: '山', sentence: '山に行きます。' }))).json(), { state: 'unavailable' });
});

test('the server limits each client to 20 grades a minute', async () => {
  let t = 0;
  const h = createGradeHandler({ base: 'http://g', now: () => t, fetchImpl: reply(200, { uses_kanji: true, grammatical: true, natural: 1 }) });
  for (let i = 0; i < 20; i++) assert.equal((await h(post({ kanji: '山', sentence: '山に行きます。' }))).status, 200);
  assert.equal((await h(post({ kanji: '山', sentence: '山に行きます。' }))).status, 429);
  t = 61000;
  assert.equal((await h(post({ kanji: '山', sentence: '山に行きます。' }))).status, 200);
});

test('warm-up passes on warm or loading, and anything else is off', async () => {
  assert.deepEqual(await (await createWarmHandler({ base: 'http://g', fetchImpl: reply(200, { state: 'loading' }) })()).json(), { state: 'loading' });
  assert.deepEqual(await (await createWarmHandler({ base: 'http://g', fetchImpl: reply(200, { state: 'refused: vm' }) })()).json(), { state: 'off' });
  assert.deepEqual(await (await createWarmHandler({ base: 'http://g', fetchImpl: async () => { throw new Error(); } })()).json(), { state: 'off' });
  assert.deepEqual(await (await createWarmHandler({})()).json(), { state: 'off' });
});
