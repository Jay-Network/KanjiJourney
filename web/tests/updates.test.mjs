import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const updates = require('../data/updates.json');
const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
const versionFile = readFileSync(new URL('../VERSION', import.meta.url), 'utf8').trim();
const logged = [...changelog.matchAll(/^## (\d+\.\d+\.\d+) — (\d{4}-\d{2}-\d{2})/gm)].map(m => ({ version: m[1], date: m[2] }));

test('the public list has every version in CHANGELOG.md, in the same order and dates, and the newest is VERSION', () => {
  assert.deepEqual(updates.map(u => ({ version: u.version, date: u.date })), logged);
  assert.equal(updates[0].version, versionFile);
});

test('every public entry is plain player text: no agent ids, tool names or internal words', () => {
  const internal = /\b[a-z]+(?:-[a-z]+)*:\d+\b|\bdlg-|\b(?:jworks|jayhub|tutoringjay|codex|claude|gemma|stem lane|jev|agent-msg|kanji_\w+|auth hub|jnm|supabase|rpc|rls)\b/i;
  for (const u of updates) {
    assert.ok(u.items.length > 0, `v${u.version} has no lines`);
    for (const line of u.items) {
      assert.ok(!internal.test(line), `v${u.version}: internal word in "${line}"`);
      assert.ok(line.length <= 200, `v${u.version}: line too long for a phone`);
    }
  }
});
