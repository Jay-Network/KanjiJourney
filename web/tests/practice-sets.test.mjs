import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readSetChoice } = require('../.test-build/set-choice.js');

// Jay 12-18 13:02: "Make sure <student> doesn't see the other student's set, and vice versa. Only I see everyone's". The practice sets
// live on the sign-in hub and reach only their own student's sign-in; no list of them ships in this site or repo.
test('no practice set list ships in the site', () => {
  const files = dir => fs.readdirSync(dir, { withFileTypes: true })
    .flatMap(e => e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  assert.deepEqual(files('data').filter(f => /practice-set/.test(f)), []);
  for (const f of [...files('app'), ...files('components'), ...files('lib')].filter(f => /\.(ts|tsx)$/.test(f))) {
    assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /practice-set-[a-z]\.json/, f);
  }
});

test('the album and battle open on the set asked for: link first, then the last pick, else the first set', () => {
  const ids = ['n5', 'set-x', 'set-y'];
  assert.equal(readSetChoice([null, null], ids), 'n5');
  assert.equal(readSetChoice([null, 'set-y'], ids), 'set-y');
  assert.equal(readSetChoice(['set-x', 'set-y'], ids), 'set-x');
  // A set this player may not see is not in their list, so a link or an old pick naming it opens N5.
  assert.equal(readSetChoice(['practice-set-b', 'practice-set-b'], ['n5', 'practice-set-a']), 'n5');
  assert.equal(readSetChoice(['', undefined], ids), 'n5');
});
