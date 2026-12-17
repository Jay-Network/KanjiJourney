import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { checkDraft, organize, move, failure, signInLine, NO_GROUP } = require('../.test-build/students.js');

// Made-up people only: real student names never go into this repo.
const row = (id, name, group = '', sort = 0, status = 'active', extra = {}) => ({
  user_id: id, email: `${id}@example.com`, display_name: name, student_group: group, note: '', status,
  sort_order: sort, created_at: `2026-12-1${id.length}T00:00:00Z`, last_sign_in_at: null, google_linked: false, ...extra });

test('a draft needs a name and a real-looking email; limits match the hub', () => {
  const ok = { email: ' kit@example.com ', name: ' Kit ', group: '', note: '' };
  assert.equal(checkDraft(ok), null);
  assert.match(checkDraft({ ...ok, name: '  ' }), /name/);
  assert.match(checkDraft({ ...ok, email: 'kit@example' }), /email/);
  assert.match(checkDraft({ ...ok, email: 'kit example.com' }), /email/);
  assert.match(checkDraft({ ...ok, name: 'x'.repeat(81) }), /80/);
  assert.equal(checkDraft({ ...ok, name: 'x'.repeat(80) }), null);
  assert.match(checkDraft({ ...ok, group: 'g'.repeat(81) }), /group/);
  assert.match(checkDraft({ ...ok, note: 'n'.repeat(501) }), /note/);
});

test('organize: groups by name with "No group" last, each in its order; archived apart', () => {
  const list = [row('a', 'Zed', 'Japanese', 2), row('b', 'Amy', 'Japanese', 1), row('c', 'Bo'), row('d', 'Cy', 'Art'),
    row('e', 'Old', 'Japanese', 0, 'archived'), row('f', 'Al', ' ', 0)];
  const o = organize(list);
  assert.deepEqual(o.groups.map(g => g.name), ['Art', 'Japanese', NO_GROUP]);
  assert.deepEqual(o.groups[1].students.map(s => s.display_name), ['Amy', 'Zed']);
  assert.deepEqual(o.groups[2].students.map(s => s.display_name), ['Al', 'Bo'], 'same order number: by name');
  assert.deepEqual(o.archived.map(s => s.display_name), ['Old']);
  assert.deepEqual(o.groupNames, ['Art', 'Japanese']);
  assert.deepEqual(organize([]).groups, []);
});

test('move renumbers the group in its new order and lists only what changed', () => {
  const g = [row('a', 'A', 'J', 0), row('b', 'B', 'J', 0), row('c', 'C', 'J', 0)];
  assert.deepEqual(move(g, 'c', -1), [{ user_id: 'a', sort_order: 1 }, { user_id: 'c', sort_order: 2 }, { user_id: 'b', sort_order: 3 }]);
  const numbered = [row('a', 'A', 'J', 1), row('b', 'B', 'J', 2), row('c', 'C', 'J', 3)];
  assert.deepEqual(move(numbered, 'a', 1), [{ user_id: 'b', sort_order: 1 }, { user_id: 'a', sort_order: 2 }]);
  assert.deepEqual(move(numbered, 'a', -1), [], 'the first cannot go up');
  assert.deepEqual(move(numbered, 'c', 1), [], 'the last cannot go down');
  assert.deepEqual(move(numbered, 'zz', 1), []);
});

test('failures say what to do; the hub message names the field', () => {
  assert.match(failure({ code: '42501', message: 'students_admin: owner session required' }), /owner/);
  assert.equal(failure({ code: '22023', message: 'students_admin: display_name must be 1 to 80 characters' }),
    'Check this: display_name must be 1 to 80 characters.');
  assert.match(failure({ code: '23505' }), /more than one account/);
  assert.match(failure({ code: 'PT404' }), /not found/);
  assert.match(failure(null), /try again/);
});

test('sign-in line', () => {
  const now = new Date('2026-12-17T12:00:00Z');
  assert.equal(signInLine(row('a', 'A'), now), 'Not signed in yet');
  assert.equal(signInLine(row('a', 'A', '', 0, 'active', { last_sign_in_at: '2026-12-16T21:42:16Z' }), now), 'Signed in Dec 16');
  assert.equal(signInLine(row('a', 'A', '', 0, 'active', { last_sign_in_at: '2025-03-02T12:00:00Z' }), now), 'Signed in Mar 2, 2025');
});
