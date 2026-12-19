import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { EIGO_TEXT } = require('../.test-build/eigo-text.js');

// EigoJourney (Jay 12-18 20:2x: "Create eigo.tutoringjay.com"): the same build with NEXT_PUBLIC_APP=eigo and its own version.
test('every EigoJourney interface line has the Japanese from JDialogs and the English under it', () => {
  for (const [key, { ja, en }] of Object.entries(EIGO_TEXT)) {
    assert.ok(en, key);
    assert.match(ja, /[぀-ヿ一-鿿]/u, `${key} needs its Japanese`);
  }
});

test('the EigoJourney build has its own version and the Dockerfile switch', () => {
  assert.match(fs.readFileSync('EIGO_VERSION', 'utf8').trim(), /^\d+\.\d+\.\d+$/);
  const docker = fs.readFileSync('Dockerfile', 'utf8');
  assert.match(docker, /ARG NEXT_PUBLIC_APP=""/);
  assert.match(docker, /ARG VERSION_FILE=VERSION/);
  assert.match(docker, /NEXT_PUBLIC_APP=\$NEXT_PUBLIC_APP/);
  assert.match(fs.readFileSync('EIGO_CHANGELOG.md', 'utf8'), new RegExp(`## ${fs.readFileSync('EIGO_VERSION', 'utf8').trim().replace(/\./g, '\\.')}`));
});
