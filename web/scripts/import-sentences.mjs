#!/usr/bin/env node
// Adds checked example sentences to data/example-sentences.json (Jay 12-14: a sentence stock for each kanji).
// Usage: node scripts/import-sentences.mjs <checked batch.json> [...]. Only rows with checked_by set are taken
// (jdialogs:0 checks them; rejected rows are never fixed here). Existing sentences stay; duplicates are skipped.
import { readFileSync, writeFileSync } from "node:fs";

const OUT = new URL("../data/example-sentences.json", import.meta.url);
const stock = JSON.parse(readFileSync(OUT, "utf8"));
let added = 0, skipped = 0;
for (const file of process.argv.slice(2)) {
  const batch = JSON.parse(readFileSync(file, "utf8"));
  for (const r of Array.isArray(batch) ? batch : batch.rows ?? []) {
    const ok = r && typeof r.kanji === "string" && [...r.kanji].length === 1 && typeof r.sentence === "string" &&
      r.sentence.includes(r.kanji) && typeof r.reading === "string" && typeof r.english === "string" &&
      typeof r.checked_by === "string" && r.checked_by.trim();
    if (!ok) { skipped++; continue; }
    const list = stock[r.kanji] ??= [];
    if (list.some(s => s.sentence === r.sentence.trim())) { skipped++; continue; }
    list.push({ sentence: r.sentence.trim(), reading: r.reading.trim(), english: r.english.trim(), checkedBy: r.checked_by.trim() });
    added++;
  }
}
const sorted = Object.fromEntries(Object.keys(stock).sort().map(k => [k, stock[k]]));
writeFileSync(OUT, JSON.stringify(sorted, null, 1) + "\n");
console.log(`added ${added}, skipped ${skipped}, kanji ${Object.keys(sorted).length}`);
