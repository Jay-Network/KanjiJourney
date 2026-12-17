import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { ACHIEVEMENTS, measureAll } = require('../.test-build/achievements.js');
const { longestStreak } = require('../.test-build/player.js');

const zero = { xp: 0, mastered: 0, bestStreak: 0, quizzes: 0, perfectQuizzes: 0 };

test('the Android list: unique ids, positive targets, every kind measurable', () => {
  assert.equal(new Set(ACHIEVEMENTS.map(a => a.id)).size, ACHIEVEMENTS.length);
  assert.ok(ACHIEVEMENTS.every(a => a.target > 0 && a.title && a.description));
  assert.ok(measureAll(zero).every(a => !a.done && a.progress === (a.kind === 'level' ? 1 : 0)), 'a new player is level 1, nothing earned');
});

test('progress is capped at the target and done exactly at it; level comes from XP', () => {
  const m = measureAll({ ...zero, xp: 1250, bestStreak: 7, quizzes: 3, perfectQuizzes: 1, mastered: 12 });
  const by = Object.fromEntries(m.map(a => [a.id, a]));
  assert.equal(by.xp_100.done, true); assert.equal(by.xp_100.progress, 100);
  assert.equal(by.xp_5000.progress, 1250); assert.equal(by.xp_5000.done, false);
  assert.equal(by.level_5.progress, 5, '1250 XP is level 5 (5x5x50)'); assert.equal(by.level_5.done, true);
  assert.equal(by.streak_7.done, true); assert.equal(by.streak_30.progress, 7);
  assert.equal(by.kanji_10.done, true); assert.equal(by.kanji_50.progress, 12);
  assert.equal(by.perfect_score.done, true); assert.equal(by.perfect_5.progress, 1);
  assert.equal(by.games_10.progress, 3);
});

test('longest streak finds the best run, across month and year ends', () => {
  assert.equal(longestStreak([]), 0);
  assert.equal(longestStreak(['2026-12-10']), 1);
  assert.equal(longestStreak(['2026-12-01', '2026-12-02', '2026-12-05', '2026-12-06', '2026-12-07']), 3);
  assert.equal(longestStreak(['2025-12-30', '2025-12-31', '2026-01-01', '2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02']), 4);
});
