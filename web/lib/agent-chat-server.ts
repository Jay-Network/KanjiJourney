import { open } from "node:fs/promises";
import { OWNER_EMAIL } from "./auth";

// Admin chat with the app's agents (Jay 12-14 01:19: "I need agents whom I can talk to inside the app").
// The browser talks only to this site; the server checks that the caller is the owner, then forwards to
// the private kanji-agent-chat service (jworks:17) with its key, which never reaches the browser.

const LIMIT_IN = 64 * 1024;
const LIMIT_OUT = 2 * 1024 * 1024;
const SITE_ORIGIN = "https://kanji.tutoringjay.com";

type Env = Record<string, string | undefined>;

/** True only for the owner: the public business address, or an address the Auth Hub's kanji_is_owner() accepts. */
export async function isOwnerToken(token: string, env: Env = process.env): Promise<boolean> {
  const hub = (env.KANJI_AUTH_HUB_URL ?? "").replace(/\/+$/, "");
  const key = env.NEXT_PUBLIC_AUTH_HUB_ANON_KEY ?? "";
  if (!hub || !key || !token || token.length > 8192) return false;
  const headers = { apikey: key, Authorization: `Bearer ${token}` };
  try {
    const res = await fetch(`${hub}/auth/v1/user`, { headers, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(8000) });
    if (!res.ok) return false;
    const user = await res.json() as { id?: string; email?: string };
    if (!user?.id) return false;
    if ((user.email ?? "").toLowerCase() === OWNER_EMAIL) return true;
    const rpc = await fetch(`${hub}/rest/v1/rpc/kanji_is_owner`, {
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

const json = (body: unknown, status: number) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
});

export async function forwardAgentChat(req: Request, path: string[], deps: {
  env?: Env; isOwner?: (token: string) => Promise<boolean>; fetchImpl?: typeof fetch;
} = {}): Promise<Response> {
  const env = deps.env ?? process.env;
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  const owner = await (deps.isOwner ?? (t => isOwnerToken(t, env)))(token);
  // Anyone but the owner learns nothing, not even that the route exists.
  if (!owner) return new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  if (req.method !== "GET" && req.method !== "POST") return json({ error: "method" }, 405);
  if (path.some(part => !/^[A-Za-z0-9_-]{1,40}$/.test(part)) || path.length > 3) return json({ error: "path" }, 404);

  const upstream = (env.AGENT_CHAT_UPSTREAM_URL ?? "").replace(/\/+$/, "");
  if (!upstream) return json({ error: "not_connected" }, 503);
  const secret = await upstreamSecretReader(env.AGENT_CHAT_UPSTREAM_SECRET_FILE)();
  if (!secret) return json({ error: "not_connected" }, 503);

  let body: ArrayBuffer | undefined;
  if (req.method === "POST") {
    body = await req.arrayBuffer();
    if (body.byteLength > LIMIT_IN) return json({ error: "too_large" }, 413);
  }
  const search = new URL(req.url).search;
  const target = `${upstream}/api/admin/agent-chat${path.length ? "/" + path.join("/") : ""}${search}`;
  try {
    const res = await (deps.fetchImpl ?? fetch)(target, {
      method: req.method, body, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(20000),
      headers: { "X-Agent-Chat-Upstream": secret, Origin: SITE_ORIGIN, "Content-Type": "application/json" },
    });
    if (res.status >= 300 && res.status < 400) return json({ error: "upstream_redirect" }, 502);
    const out = await res.arrayBuffer();
    if (out.byteLength > LIMIT_OUT) return json({ error: "upstream_too_large" }, 502);
    return new Response(out, {
      status: res.status,
      headers: { "Content-Type": res.headers.get("content-type") ?? "application/json", "Cache-Control": "private, no-store" },
    });
  } catch {
    return json({ error: "upstream_unreachable" }, 502);
  }
}
