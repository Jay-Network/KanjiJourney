import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import vm from "node:vm";
const compiled = ts.transpileModule(fs.readFileSync("lib/collection.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 },
}).outputText;
const moduleExports = {};
vm.runInNewContext(compiled, { exports: moduleExports, Math, Number, Set, Error });
const { rarity, train, readCollection, questionFor } = moduleExports;
const n5 = JSON.parse(fs.readFileSync("data/kanji/n5.json"));
const all = [1, 2, 3, 4, 5].flatMap(n => JSON.parse(fs.readFileSync(`data/kanji/n${n}.json`)))
  .concat(JSON.parse(fs.readFileSync("data/kanji/extra.json")));
// A mixed pool for the question tests: every N4 kanji plus the ones outside the JLPT lists (no student's set here).
const pool = JSON.parse(fs.readFileSync("data/kanji/n4.json")).concat(JSON.parse(fs.readFileSync("data/kanji/extra.json")).slice(0, 13));

test("albums have complete, unique data and the app's N5 rarity distribution", () => {
  assert.equal(n5.length, 80);
  assert.ok(all.every(k => k.meanings[0] && k.strokeCount > 0));
  assert.ok(pool.length > 150);
  assert.equal(n5.filter(k => rarity(k) === "Common").length, 49);
  assert.equal(n5.filter(k => rarity(k) === "Uncommon").length, 31);
  assert.equal(rarity({ grade: null, frequency: null, strokeCount: 15 }), "Legendary");
  assert.equal(rarity({ grade: 1, frequency: null, strokeCount: 1 }), "Epic");
});

test("training keeps overflow XP, rewards attempts, and caps at level ten", () => {
  const first = train({ level: 1, xp: 20 }, true);
  assert.equal(first.level, 2); assert.equal(first.xp, 5);
  let item = { level: 1, xp: 0 };
  for (let i = 0; i < 13; i++) item = train(item, true);
  assert.equal(item.level, 3); assert.equal(item.xp, 5);
  assert.equal(train({ level: 1, xp: 0 }, false).xp, 2);
  assert.equal(train({ level: 9, xp: 2020 }, true).level, 10);
  assert.equal(train({ level: 10, xp: 2500 }, true).level, 10);
});

test("saved cards round-trip; malformed entries cannot inflate the album", () => {
  const literal = n5[0].literal;
  const saved = readCollection(JSON.stringify({ [literal]: { level: 2, xp: 5 }, nonexistent: { level: 10, xp: 0 } }), n5);
  assert.equal(Object.keys(saved).length, 1);
  assert.equal(saved[literal].level, 2);
  for (const item of [{ level: 11, xp: 0 }, { level: 1, xp: -1 }, { level: 1, xp: 25 }]) {
    assert.equal(Object.keys(readCollection(JSON.stringify({ [literal]: item }), n5)).length, 0);
  }
  assert.throws(() => readCollection("{broken", n5));
});

test("each question has four distinct choices with exactly one valid answer", () => {
  for (const k of pool) for (const kind of ["meaning", "reading", "kanji"]) {
    const q = questionFor(k, pool, kind);
    const valid = kind === "meaning" ? k.meanings : kind === "reading" ? [...k.onReadings, ...k.kunReadings].map(r => r.replace(/[.-]/g, "")) : pool.filter(candidate => candidate.meanings.includes(k.meanings[0])).map(candidate => candidate.literal);
    assert.equal(new Set(q.choices).size, 4, `${k.literal}: ${kind}`);
    assert.equal(q.choices.filter(x => valid.includes(x)).length, 1);
    assert.ok(q.choices.includes(q.answer));
  }
});

test("a kanji sharing the prompted meaning is never marked wrong", () => {
  const target = { ...n5[0], literal: "target", meanings: ["a shared meaning"] };
  const synonym = { ...n5[1], literal: "synonym", meanings: ["another meaning", "a shared meaning"] };
  const others = ["first", "second", "third"].map(literal => ({ ...n5[2], literal, meanings: [literal] }));
  const q = questionFor(target, [target, synonym, ...others], "kanji");
  assert.equal(q.choices.length, 4);
  assert.ok(!q.choices.includes("synonym"));
});

test("reading choices hide dictionary notation and exclude equivalent readings", () => {
  const target = { ...n5[0], literal: "target", onReadings: [], kunReadings: ["-READ.ING"] };
  const equivalent = { ...n5[1], literal: "equivalent", onReadings: ["READING"], kunReadings: [] };
  const others = ["FIRST", "SECOND", "THIRD"].map(reading => ({ ...n5[2], literal: reading, onReadings: [reading], kunReadings: [] }));
  const q = questionFor(target, [target, equivalent, ...others], "reading");
  assert.equal(q.answer, "READING");
  assert.equal(q.choices.length, 4);
  assert.equal(q.choices.filter(choice => choice === "READING").length, 1);
  assert.ok(q.choices.every(choice => !/[.-]/.test(choice)));
});
