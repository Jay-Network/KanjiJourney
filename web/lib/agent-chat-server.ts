import { open } from "node:fs/promises";
import { OWNER_EMAIL } from "./auth";

// Admin chat with the app's agents (Jay 12-14 01:19: "I need agents whom I can talk to inside the app").
// The browser talks only to this site; the server checks that the caller is the owner, then forwards to
// the private kanji-agent-chat service (jworks:17) with its key, which never reaches the browser.

const LIMIT_IN = 64 * 1024;
const LIMIT_OUT = 2 * 1024 * 1024;
const SITE_ORIGIN = "https://kanji.tutoringjay.com";

/** The only calls the chat service answers; anything else is an empty 404. */
const ROUTES: Record<string, "GET" | "POST"> = { "": "GET", stream: "GET", reply: "POST", "read-all": "POST" };
const QUERY_KEYS = new Set(["after", "limit"]);

type Env = Record<string, string | undefined>;

/**
 * The Auth Hub settings are build args, inlined by Next only where the code says `process.env.NAME`
 * literally (review of b575ecb, point 1). Runtime values, when the container has them, win.
 */
export const buildHubEnv = (): Env => ({
  KANJI_AUTH_HUB_URL: process.env.KANJI_AUTH_HUB_URL,
  NEXT_PUBLIC_AUTH_HUB_ANON_KEY: process.env.NEXT_PUBLIC_AUTH_HUB_ANON_KEY,
});

const JWT_SHAPE = /^[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}$/;

type HubUser = {
  id?: string; email?: string; email_confirmed_at?: string | null;
  app_metadata?: { provider?: string; providers?: string[] };
};

/** True only for the owner: the public business address signed in with Google and confirmed, or an address
 *  the Auth Hub's kanji_is_owner() accepts for this session. Every error or doubt answers false. */
export async function isOwnerToken(token: string, env: Env = buildHubEnv(), fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const hub = (env.KANJI_AUTH_HUB_URL ?? "").replace(/\/+$/, "");
  const key = env.NEXT_PUBLIC_AUTH_HUB_ANON_KEY ?? "";
  if (!hub || !key || !token || token.length > 8192 || !JWT_SHAPE.test(token)) return false;
  const headers = { apikey: key, Authorization: `Bearer ${token}` };
  try {
    const res = await fetchImpl(`${hub}/auth/v1/user`, { headers, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(8000) });
    if (!res.ok) return false;
    const user = await res.json() as HubUser;
    if (!user?.id) return false;
    const google = user.app_metadata?.provider === "google" || Boolean(user.app_metadata?.providers?.includes("google"));
    if ((user.email ?? "").toLowerCase() === OWNER_EMAIL && user.email_confirmed_at && google) return true;
    const rpc = await fetchImpl(`${hub}/rest/v1/rpc/kanji_is_owner`, {
      method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: "{}",
      cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(8000),
    });
    return rpc.ok && (await rpc.json()) === true;
  } catch {
    return false;
  }
}

/** Reads the upstream key per request (rotated keys work without a restart). Same shape as tip-records'
 *  classStatusReader: a path parameter and a bounded read, so the build does not trace the whole project. */
export function upstreamSecretReader(path: string | undefined) {
  return async () => {
    if (!path) return "";
    try {
      const file = await open(path, "r");
      try {
        const buffer = Buffer.alloc(4097);
        const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
        return bytesRead <= 4096 ? buffer.subarray(0, bytesRead).toString("utf8").trim() : "";
      } finally { await file.close(); }
    } catch { return ""; }
  };
}

const HEADERS = { "Content-Type": "application/json", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status, headers: HEADERS });
export const notFound = () => new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });

export async function forwardAgentChat(req: Request, path: string[], deps: {
  env?: Env; isOwner?: (token: string) => Promise<boolean>; fetchImpl?: typeof fetch;
} = {}): Promise<Response> {
  const env = { ...buildHubEnv(), ...(deps.env ?? process.env) };
  // Only the four calls of the chat service, each with its one method; anything else learns nothing.
  const suffix = path.join("/");
  if (path.length > 1 || ROUTES[suffix] !== req.method) return notFound();
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  const owner = await (deps.isOwner ?? (t => isOwnerToken(t, env)))(token);
  if (!owner) return notFound();

  const upstream = (env.AGENT_CHAT_UPSTREAM_URL ?? "").replace(/\/+$/, "");
  if (!upstream) return json({ error: "not_connected" }, 503);
  const secret = await upstreamSecretReader(env.AGENT_CHAT_UPSTREAM_SECRET_FILE)();
  if (!secret) return json({ error: "not_connected" }, 503);

  let body: ArrayBuffer | undefined;
  if (req.method === "POST") {
    if (Number(req.headers.get("content-length") ?? 0) > LIMIT_IN) return json({ error: "too_large" }, 413);
    body = await req.arrayBuffer();
    if (body.byteLength > LIMIT_IN) return json({ error: "too_large" }, 413);
  }
  const query = new URLSearchParams();
  for (const [k, v] of new URL(req.url).searchParams) if (QUERY_KEYS.has(k) && /^\d{1,12}$/.test(v)) query.set(k, v);
  const search = query.size ? `?${query}` : "";
  const target = `${upstream}/api/admin/agent-chat${suffix ? "/" + suffix : ""}${search}`;
  try {
    const res = await (deps.fetchImpl ?? fetch)(target, {
      method: req.method, body, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(20000),
      headers: { "X-Agent-Chat-Upstream": secret, Origin: SITE_ORIGIN, "Content-Type": "application/json" },
    });
    if (res.status >= 300 && res.status < 400) return json({ error: "upstream_redirect" }, 502);
    if (Number(res.headers.get("content-length") ?? 0) > LIMIT_OUT) return json({ error: "upstream_too_large" }, 502);
    const out = await res.arrayBuffer();
    if (out.byteLength > LIMIT_OUT) return json({ error: "upstream_too_large" }, 502);
    return new Response(out, { status: res.status, headers: HEADERS });
  } catch {
    return json({ error: "upstream_unreachable" }, 502);
  }
}
