import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { storyDestination, createStoryIndexLoader, STORY_INDEX_URL, STORY_SHELF_URL } = require('../.test-build/stories.js');
const index = {
  link: 'https://books.jayismocking.com/?library=aozora&book={bookId}&page={page}',
  stories: [{ bookId: 'aozora:329:3390', title: 'Story one', titleRuby: 'Existing reading' },
    { bookId: 'second', title: 'Story two' }],
  kanji: { '日': [{ bookId: 'aozora:329:3390', page: 1 }, { bookId: 'second', page: 3 }] },
};
const response = () => new Response(JSON.stringify(index), { headers: { 'Cache-Control': 'public, max-age=3600' } });

test('builds the first match from the supplied template and preserves its title, reading and page', () => {
  const story = storyDestination('日', index);
  const url = new URL(story.href);
  assert.equal(url.searchParams.get('book'), 'aozora:329:3390');
  assert.equal(url.searchParams.get('page'), '1');
  assert.equal(url.searchParams.get('library'), 'aozora');
  assert.deepEqual({ title: story.title, titleRuby: story.titleRuby, page: story.page },
    { title: index.stories[0].title, titleRuby: index.stories[0].titleRuby, page: 1 });
});

test('missing kanji, missing index or invalid first match keeps the shelf fallback', () => {
  for (const value of [null, { ...index, kanji: {} },
    { ...index, kanji: { '日': [{ bookId: 'unknown', page: 1 }] } },
    { ...index, kanji: { '日': [{ bookId: 'aozora:329:3390', page: 0 }] } },
    { ...index, link: 'javascript:{bookId}/{page}' }]) {
    assert.deepEqual(storyDestination('日', value), { href: STORY_SHELF_URL });
  }
});

test('does not fetch until called, shares concurrent loads and caches for one hour', async () => {
  let calls = 0, clock = 100;
  const load = createStoryIndexLoader(async (url, options) => {
    calls++;
    assert.equal(url, STORY_INDEX_URL);
    assert.equal(options.cache, 'default');
    assert.equal(options.credentials, 'omit');
    return response();
  }, () => clock);
  assert.equal(calls, 0);
  const first = load();
  assert.equal(load(), first);
  assert.deepEqual(await first, index);
  await load();
  assert.equal(calls, 1);
  clock += 3600000;
  await load();
  assert.equal(calls, 2);
});

test('fetch errors, HTTP errors and malformed data resolve to the fallback', async () => {
  for (const fetcher of [async () => { throw new Error('network'); },
    async () => new Response('', { status: 503 }),
    async () => new Response('not json'), async () => new Response('{}')]) {
    assert.deepEqual(storyDestination('日', await createStoryIndexLoader(fetcher)()), { href: STORY_SHELF_URL });
  }
});

test('a stalled fetch is aborted at the deadline and falls back without waiting for it', async () => {
  let signal;
  const load = createStoryIndexLoader((_url, options) => {
    signal = options.signal;
    return new Promise(() => {});
  }, Date.now, 10);
  assert.deepEqual(storyDestination('日', await load()), { href: STORY_SHELF_URL });
  assert.equal(signal.aborted, true);
});

test('a later panel can retry after a failed fetch', async () => {
  let calls = 0;
  const load = createStoryIndexLoader(async () => ++calls === 1 ? new Response('', { status: 503 }) : response());
  assert.equal(await load(), null);
  assert.deepEqual(await load(), index);
});
