import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { barGoal, barState, pickNext, difficultyOrder, buildRound, recordAnswer, finishRound, afterDraw,
  addPoints, readStats, emptyStats, ROUND_SIZE } = require("../.test-build/challenge.js");

const n5 = JSON.parse(fs.readFileSync("data/kanji/n5.json"));
const seeded = (seed = 7) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const own = (...literals) => Object.fromEntries(literals.map(l => [l, { level: 1, xp: 0 }]));

test("the bar: the first kanji is free, then each one needs a little more, rounds capped at 5", () => {
  assert.deepEqual(barGoal(0), { rounds: 0, points: 0 });
  assert.deepEqual(barGoal(1), { rounds: 1, points: 30 });
  assert.deepEqual(barGoal(10), { rounds: 3, points: 120 });
  assert.equal(barGoal(80).rounds, 5);
  for (let n = 1; n < 80; n++) assert.ok(barGoal(n + 1).points > barGoal(n).points);
  assert.equal(barState(emptyStats(), 0).full, true);
});

test("the bar fills from both plays and points and is full only when both are met", () => {
  const goal = barGoal(4); // 1 round, 60 points
  assert.equal(barState({ ...emptyStats(), rounds: 1, points: 30 }, 4).full, false);
  assert.equal(barState({ ...emptyStats(), rounds: 0, points: 90 }, 4).full, false);
  const s = barState({ ...emptyStats(), rounds: goal.rounds, points: goal.points }, 4);
  assert.equal(s.full, true);
  assert.equal(s.fill, 1);
  assert.equal(barState({ ...emptyStats(), rounds: 0, points: 30 }, 4).fill, 0.25);
});

test("a new player draws one of the three easiest kanji", () => {
  const easiest = difficultyOrder(n5).slice(0, 3);
  for (let s = 1; s < 30; s++) assert.ok(easiest.includes(pickNext(n5, {}, seeded(s)).literal));
});

test("the pick is slightly above the player's level and never one they have", () => {
  const order = difficultyOrder(n5);
  const owned = own(...order.slice(0, 20));            // average rank 9.5
  for (let s = 1; s < 30; s++) {
    const k = pickNext(n5, owned, seeded(s));
    assert.ok(!owned[k.literal]);
    const rank = order.indexOf(k.literal);
    assert.ok(rank >= 20 && rank <= 22, `rank ${rank}`);  // the 3 uncaught just above 9.5
  }
  const scattered = own(...order.filter((_, i) => i % 2 === 0)); // has every other kanji
  const level = order.filter((_, i) => i % 2 === 0).reduce((s, l) => s + order.indexOf(l), 0) / 40;
  for (let s = 1; s < 30; s++) {
    const k = pickNext(n5, scattered, seeded(s));
    assert.ok(!scattered[k.literal] && order.indexOf(k.literal) > level);
  }
  assert.equal(pickNext(n5, own(...order)), undefined);
});

test("a round asks only about kanji the player has, mixes kinds, and every question has one right choice", () => {
  const sun = { ...n5.find(k => k.literal === "日"), exampleWord: { kanjiForm: "毎日", reading: "まいにち", meanings: ["every day"] } };
  const set = n5.map(k => (k.literal === "日" ? sun : k));
  const owned = own("日", "月", "木", "山");
  const round = buildRound(set, owned, emptyStats(), seeded(3));
  assert.equal(round.length, ROUND_SIZE);
  assert.ok(round.every(q => owned[q.literal]));
  assert.ok(new Set(round.map(q => q.kind)).size >= 3);
  for (const q of round) {
    assert.equal(new Set(q.choices).size, 4);
    assert.equal(q.choices.filter(c => c === q.answer).length, 1);
  }
  const word = buildRound(set, own("日"), emptyStats(), seeded(5), 40).find(q => q.kind === "word");
  assert.ok(word, "a word question appears");
  assert.equal(word.word.masked, "毎□");
  assert.equal(word.answer, "日");
  assert.ok(word.choices.every(c => c === "日" || !"毎日".includes(c)));
});

test("kanji the player missed come up more often", () => {
  const owned = own("日", "月", "木", "山", "川");
  const missed = { ...emptyStats(), misses: { "川": 5 } };
  const count = stats => Array.from({ length: 40 }, (_, i) => buildRound(n5, owned, stats, seeded(i + 1)))
    .flat().filter(q => q.literal === "川").length;
  assert.ok(count(missed) > count(emptyStats()) * 1.5, `${count(missed)} vs ${count(emptyStats())}`);
});

test("answers, rounds, points and draws update the stats; a draw empties the bar", () => {
  let s = recordAnswer(emptyStats(), "日", false);
  assert.equal(s.points, 0);
  assert.equal(s.misses["日"], 1);
  s = recordAnswer(s, "日", true);
  assert.equal(s.points, 10);
  assert.equal(s.misses["日"], undefined);
  s = addPoints(finishRound(s), 20);
  assert.deepEqual([s.rounds, s.points], [1, 30]);
  s = afterDraw(s);
  assert.deepEqual([s.rounds, s.points, s.draws], [0, 0, 1]);
});

test("saved stats are read defensively", () => {
  assert.deepEqual(readStats(null), emptyStats());
  assert.deepEqual(readStats("[]"), emptyStats());
  const s = readStats(JSON.stringify({ rounds: 2, points: -5, draws: "x", misses: { "日": 3, "bad-key": 2, "月": 999 } }));
  assert.equal(s.rounds, 2);
  assert.equal(s.points, 0);
  assert.equal(s.draws, 0);
  assert.deepEqual(s.misses, { "日": 3, "月": 20 });
  assert.throws(() => readStats("{oops"));
});
