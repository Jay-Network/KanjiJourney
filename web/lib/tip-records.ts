import { appendFile, open, stat } from "node:fs/promises";
import { join } from "node:path";
import type { Finding } from "./freehand";

export function currentLiveRecord(value: unknown, now = Date.now()): boolean {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  if (row.class !== "kanji-tip" || row.live !== true || typeof row.updated_at !== "string") return false;
  const age = now - Date.parse(row.updated_at);
  return Number.isFinite(age) && age >= 0 && age < 7 * 86400000;
}

// The registry owner publishes this file from the blind-labelled record.
// The app reads it only; it cannot create a live classification for itself.
export function classStatusReader(path: string | undefined) {
  return async () => {
    if (!path) return false;
    try {
      const file = await open(path, "r");
      try {
        const buffer = Buffer.alloc(4097);
        const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
        return bytesRead <= 4096 && currentLiveRecord(JSON.parse(buffer.subarray(0, bytesRead).toString("utf8")));
      } finally { await file.close(); }
    } catch { return false; }
  };
}

// Optional separate HDD mount, never stdout: only structured findings and accepted
// model wording for independent blind labels. No drawing, IP, or visitor prose.
// One app process writes at most 120 small records/hour, capped at 1 MiB/day.
export function shadowWriter(directory: string | undefined) {
  if (!directory) return undefined;
  return async (record: { kanji: string; findings: Finding[]; tip: string }) => {
    try {
      const updated_at = new Date().toISOString();
      const path = join(directory, `${updated_at.slice(0, 10)}.jsonl`);
      const line = JSON.stringify({ class: "kanji-tip", updated_at, ...record }) + "\n";
      const size = await stat(path).then(s => s.size).catch((e: NodeJS.ErrnoException) => {
        if (e.code === "ENOENT") return 0;
        throw e;
      });
      if (size + Buffer.byteLength(line) <= 1048576) await appendFile(path, line, { mode: 0o600 });
    } catch { /* Missing or full shadow storage must not hold the child's practice. */ }
  };
}
