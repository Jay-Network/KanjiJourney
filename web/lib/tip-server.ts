import { readTipInput, validModelTip, modelPrompt } from "./writing-tips";

type Options = {
  generate?: (prompt: string, signal: AbortSignal) => Promise<unknown>;
  isClassLive?: () => Promise<boolean>;
  shadow?: (record: { kanji: string; findings: NonNullable<ReturnType<typeof readTipInput>>["findings"]; tip: string }) => Promise<void>;
  trustedIpHeader?: string;
  now?: () => number;
  timeoutMs?: number;
  log?: (counts: { accepted: number; rejected: number; timeout: number }) => void;
};
const reply = (tip: string | null = null, status = 200) => Response.json({ tip }, {
  status, headers: { "Cache-Control": "no-store" },
});

async function readBody(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json") || !request.body) throw new Error("body");
  const reader = request.body.getReader(), chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 8192) { await reader.cancel(); throw new Error("body"); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return JSON.parse(new TextDecoder().decode(bytes));
}

// One process: 5 requests/IP/minute, 120 model calls/hour, one model call at a time.
// The reverse proxy must overwrite the configured IP header. Without that contract
// all callers share a single bucket; visitor-supplied forwarding headers are ignored.
export function createTipHandler(options: Options = {}) {
  const now = options.now ?? Date.now, timeoutMs = options.timeoutMs ?? 8000;
  const log = options.log ?? (counts => console.info(JSON.stringify(counts)));
  const clients = new Map<string, { until: number; used: number }>();
  const counts = { accepted: 0, rejected: 0, timeout: 0 };
  let windowEnds = 0, used = 0, active = 0;
  return async function post(request: Request): Promise<Response> {
    const time = now();
    if (time >= windowEnds) { windowEnds = time + 3600000; used = 0; }
    for (const [key, value] of clients) if (time >= value.until) clients.delete(key);
    const key = (options.trustedIpHeader ? request.headers.get(options.trustedIpHeader) : null)?.slice(0, 128) || "shared";
    const bucket = clients.get(key) ?? { until: time + 60000, used: 0 };
    if (bucket.used >= 5 || clients.size >= 1024 && !clients.has(key)) return reply(null, 429);
    bucket.used++; clients.set(key, bucket);
    let input;
    try { input = readTipInput(await readBody(request)); } catch { return reply(null, 400); }
    if (!input) return reply(null, 400);
    if (!options.generate || !input.findings.length) return reply();
    if (active >= 1 || used >= 120) return reply(null, 429);
    used++;
    const prompt = modelPrompt(input);
    const controller = new AbortController();
    let didTimeout = false;
    let timer: ReturnType<typeof setTimeout>;
    const timedOut = Symbol("timeout");
    const timeout = new Promise<typeof timedOut>(resolve => {
      timer = setTimeout(() => { didTimeout = true; controller.abort(); resolve(timedOut); }, timeoutMs);
    });
    active++;
    try {
      const result = await Promise.race([Promise.resolve().then(() => options.generate!(prompt, controller.signal)), timeout]);
      if (result === timedOut) { counts.timeout++; return reply(); }
      if (!validModelTip(result, input.findings)) { counts.rejected++; return reply(); }
      counts.accepted++;
      if (options.shadow) await options.shadow({ ...input, tip: result.trim() });
      // Validated wording stays in shadow until this exact class has a live blind record.
      if (!options.isClassLive || !await options.isClassLive()) return reply();
      return reply(result.trim());
    } catch { if (didTimeout) counts.timeout++; else counts.rejected++; return reply(); }
    finally { clearTimeout(timer!); active--; log({ ...counts }); }
  };
}
