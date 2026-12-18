#!/usr/bin/env node
// Adds the new kanji in one grow file to its practice set on the sign-in hub (Jay 12-18 13:04: "we should keep their
// set separate and growing as we keep writing on JayBoard"). The daily notebook reader (jworks:154) writes the file
// and runs this right after. The hub function kanji_sets_grow (009) only appends single kanji to an existing set.
//
//   node scripts/grow-set.mjs <grow.json> --key-file <path> --anon-file <path> [--hub <url>] [--current-dir <dir>] [--dry-run]
//
// grow.json: { "set_id": "<set id>", "kanji": [{ "kanji": "鳩", ... }, ...] }. The job key and the hub's public anon
// key are read from the two files (from the credential registry) and never printed. --current-dir keeps a local copy
// of each set (<dir>/<set id>.json) in step for the reader. Prints one line: how many were new.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flag = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const file = args[0], keyFile = flag("--key-file"), anonFile = flag("--anon-file");
const hub = (flag("--hub") ?? "https://kanji.tutoringjay.com").replace(/\/+$/, ""), currentDir = flag("--current-dir");
const dryRun = args.includes("--dry-run");
const fail = (why, code = 2) => { console.error(`grow-set: ${why}`); process.exit(code); };

if (!file || file.startsWith("--")) fail("usage: grow-set.mjs <grow.json> --key-file <path> --anon-file <path>");
let grow;
try { grow = JSON.parse(fs.readFileSync(file, "utf8")); } catch { fail(`cannot read ${file}`); }
const setId = grow?.set_id;
if (typeof setId !== "string" || !/^[a-z0-9-]{1,40}$/.test(setId)) fail("the file has no valid set_id");
const kanji = [...new Set((Array.isArray(grow.kanji) ? grow.kanji : [])
  .map(k => typeof k === "string" ? k : k?.kanji).filter(k => typeof k === "string" && [...k].length === 1))];
if (!kanji.length) { console.log(`grow-set: ${setId}: nothing new in the file`); process.exit(0); }
if (dryRun) { console.log(`grow-set: ${setId}: would send ${kanji.length}: ${kanji.join("")}`); process.exit(0); }
if (!keyFile || !anonFile) fail("--key-file and --anon-file are required");
let key, anon;
try { key = fs.readFileSync(keyFile, "utf8").trim(); anon = fs.readFileSync(anonFile, "utf8").trim(); } catch { fail("cannot read the key files"); }

let added = 0;
for (let i = 0; i < kanji.length; i += 100) {
  const batch = kanji.slice(i, i + 100);
  const res = await fetch(`${hub}/rest/v1/rpc/kanji_sets_grow`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: anon, Authorization: `Bearer ${anon}` },
    body: JSON.stringify({ p_key: key, p_id: setId, p_kanji: batch }),
  });
  if (!res.ok) fail(`the hub answered ${res.status} (${res.status === 401 || res.status === 403 ? "job key refused" : "see the hub log"})`, 1);
  added += Number(await res.json()) || 0;
}

if (currentDir) {
  const local = path.join(currentDir, `${setId}.json`);
  let have = [];
  try { have = JSON.parse(fs.readFileSync(local, "utf8")); } catch { /* starts empty */ }
  const next = [...have, ...kanji.filter(k => !have.includes(k))];
  fs.writeFileSync(local, JSON.stringify(next, null, 2) + "\n");
}
console.log(`grow-set: ${setId}: ${added} new of ${kanji.length} sent`);
