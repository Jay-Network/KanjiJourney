import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Jay 12-19: the donation link lives on Home only, never on a practice, album, battle or reading screen.
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? files(p) : /\.tsx?$/.test(e.name) ? [p] : [];
  });
}

test('Support this project: only the two Homes show it', () => {
  const users = [...files('app'), ...files('components')]
    .filter(f => fs.readFileSync(f, 'utf8').includes('@/components/support-link'))
    .map(f => f.split(path.sep).join('/')).sort();
  assert.deepEqual(users, ['app/page.tsx', 'components/eigo-home.tsx']);
});

test('Support this project: tells the books which site, opens in a new tab, hidden for students', () => {
  const s = fs.readFileSync('components/support-link.tsx', 'utf8');
  assert.match(s, /client_reference_id=\$\{APP === "eigo" \? "eigojourney" : "kanjijourney"\}/);
  assert.match(s, /target="_blank"/);
  assert.match(s, /found === null \|\| found\.length > 0/);
});
