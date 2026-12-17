import { checkSentence, readGrade, type GradeAnswer } from "./sentence-battle";

// The site's server asks jworks:154's grader (Gemma on the VM). Only the kanji and the sentence go out; nothing is
// stored. A missing, cold or failing grader answers "unavailable", never a guessed grade.

type Options = { base?: string; fetchImpl?: typeof fetch; timeoutMs?: number; now?: () => number; ipHeader?: string };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  const raw = await request.text();
  if (raw.length > 2048) return null;
  try { const v: unknown = JSON.parse(raw); return v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : null; }
  catch { return null; }
}

/** One process: 20 grades per client per minute, one bucket for everyone when the proxy sends no client header. */
export function createGradeHandler(options: Options = {}) {
  const base = (options.base ?? "").replace(/\/+$/, ""), fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 6000, now = options.now ?? Date.now;
  const clients = new Map<string, { until: number; used: number }>();
  return async function post(request: Request): Promise<Response> {
    const time = now();
    for (const [k, v] of clients) if (time >= v.until) clients.delete(k);
    const key = (options.ipHeader ? request.headers.get(options.ipHeader) : null)?.slice(0, 128) || "shared";
    const bucket = clients.get(key) ?? { until: time + 60000, used: 0 };
    if (bucket.used >= 20 || (clients.size >= 1024 && !clients.has(key))) return json({ state: "busy" }, 429);
    bucket.used++; clients.set(key, bucket);
    const body = await readBody(request);
    const kanji = typeof body?.kanji === "string" ? body.kanji : "";
    if (!body || [...kanji].length < 1 || [...kanji].length > 4 || typeof body.sentence !== "string") return json({ state: "refused" }, 400);
    const check = checkSentence(kanji, body.sentence);
    if (!check.ok) return json({ state: "refused", reason: (check as { reason: string }).reason }, 400);
    const unavailable: GradeAnswer = { state: "unavailable" };
    if (!base) return json(unavailable);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(`${base}/grade`, { method: "POST", signal: controller.signal,
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kanji, sentence: check.sentence }) });
      if (!res.ok) return json(unavailable);
      const grade = readGrade(await res.json());
      return json(grade ? { state: "graded", grade } satisfies GradeAnswer : unavailable);
    } catch { return json(unavailable); }
    finally { clearTimeout(timer); }
  };
}

/** Start the grader's warm-up when a battle begins (a cold model takes about a minute). Fire and forget. */
export function createWarmHandler(options: Pick<Options, "base" | "fetchImpl" | "timeoutMs"> = {}) {
  const base = (options.base ?? "").replace(/\/+$/, ""), fetchImpl = options.fetchImpl ?? fetch;
  return async function post(): Promise<Response> {
    if (!base) return json({ state: "off" });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 3000);
    try {
      const res = await fetchImpl(`${base}/warm`, { method: "POST", signal: controller.signal });
      const v = await res.json().catch(() => null) as { state?: unknown } | null;
      const state = typeof v?.state === "string" && /^(warm|loading)$/.test(v.state) ? v.state : "off";
      return json({ state });
    } catch { return json({ state: "off" }); }
    finally { clearTimeout(timer); }
  };
}
