import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { forwardAgentChat, isOwnerToken, buildHubEnv } = require("../.test-build/agent-chat-server.js");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agent-chat-"));
const keyFile = path.join(dir, "key");
fs.writeFileSync(keyFile, "  test-upstream-key\n");
const env = { AGENT_CHAT_UPSTREAM_URL: "http://chat.test:8080/", AGENT_CHAT_UPSTREAM_SECRET_FILE: keyFile };
const owner = async token => token === "owner-token";
const req = (url, init = {}) => new Request(`https://kanji.tutoringjay.com/api/admin/agent-chat${url}`, init);
const asOwner = { authorization: "Bearer owner-token" };
const okJson = body => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });

test("anyone but the owner gets an empty 404 and nothing is forwarded", async () => {
  let called = false;
  const fetchImpl = async () => { called = true; return okJson({}); };
  for (const headers of [{}, { authorization: "Bearer someone-else" }]) {
    const res = await forwardAgentChat(req("", { headers }), [], { env, isOwner: owner, fetchImpl });
    assert.equal(res.status, 404);
    assert.equal(await res.text(), "");
  }
  assert.equal(called, false);
});

test("owner: forwards with the key read from the file, never back to the browser; JSON + nosniff forced", async () => {
  let seen;
  const fetchImpl = async (url, init) => { seen = { url, init }; return new Response('{"unread":2}', { headers: { "Content-Type": "text/html" } }); };
  const res = await forwardAgentChat(req("/stream?after=4&x=evil&limit=abc", { headers: asOwner }), ["stream"], { env, isOwner: owner, fetchImpl });
  assert.equal(res.status, 200);
  assert.equal(seen.url, "http://chat.test:8080/api/admin/agent-chat/stream?after=4");
  assert.equal(seen.init.headers["X-Agent-Chat-Upstream"], "test-upstream-key");
  assert.equal(seen.init.headers.Origin, "https://kanji.tutoringjay.com");
  assert.equal(seen.init.redirect, "manual");
  assert.equal(res.headers.get("cache-control"), "private, no-store");
  assert.equal(res.headers.get("content-type"), "application/json");
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(await res.text(), '{"unread":2}');
  assert.ok(![...res.headers.values()].some(v => v.includes("test-upstream-key")));
});

test("only the four calls with their own method reach the service", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls++; return okJson({}); };
  const good = [["", [], "GET"], ["/stream", ["stream"], "GET"], ["/reply", ["reply"], "POST"], ["/read-all", ["read-all"], "POST"]];
  for (const [url, parts, method] of good) {
    const res = await forwardAgentChat(req(url, { method, headers: asOwner, ...(method === "POST" ? { body: "{}" } : {}) }), parts, { env, isOwner: owner, fetchImpl });
    assert.equal(res.status, 200, `${method} ${url}`);
  }
  const bad = [["", [], "POST"], ["/stream", ["stream"], "POST"], ["/reply", ["reply"], "GET"], ["/admin", ["admin"], "GET"],
    ["/stream/x", ["stream", "x"], "GET"], ["/x", ["..", "x"], "GET"], ["", [], "PUT"], ["", [], "DELETE"]];
  for (const [url, parts, method] of bad) {
    const res = await forwardAgentChat(req(url, { method, headers: asOwner, ...(["POST", "PUT"].includes(method) ? { body: "{}" } : {}) }), parts, { env, isOwner: owner, fetchImpl });
    assert.equal(res.status, 404, `${method} ${url}`);
    assert.equal(await res.text(), "");
  }
  assert.equal(calls, good.length);
});

test("owner POST passes the body through; over 64 KB is refused", async () => {
  let sent;
  const fetchImpl = async (url, init) => { sent = Buffer.from(init.body).toString(); return new Response("{}", { status: 201 }); };
  const body = JSON.stringify({ text: "hello", id: "abc", agents: ["jworks:44"] });
  const ok = await forwardAgentChat(req("/reply", { method: "POST", headers: asOwner, body }), ["reply"], { env, isOwner: owner, fetchImpl });
  assert.equal(ok.status, 201);
  assert.equal(sent, body);
  const big = await forwardAgentChat(req("/reply", { method: "POST", headers: asOwner, body: "x".repeat(65 * 1024) }), ["reply"], { env, isOwner: owner, fetchImpl });
  assert.equal(big.status, 413);
});

test("not configured or key missing: 503 not_connected (the panel says so)", async () => {
  const a = await forwardAgentChat(req("", { headers: asOwner }), [], { env: {}, isOwner: owner });
  assert.equal(a.status, 503);
  assert.deepEqual(await a.json(), { error: "not_connected" });
  const b = await forwardAgentChat(req("", { headers: asOwner }), [], { env: { ...env, AGENT_CHAT_UPSTREAM_SECRET_FILE: path.join(dir, "missing") }, isOwner: owner });
  assert.equal(b.status, 503);
});

test("upstream redirects are not passed on", async () => {
  const fetchImpl = async () => new Response(null, { status: 302, headers: { Location: "https://elsewhere.test/" } });
  const redirect = await forwardAgentChat(req("", { headers: asOwner }), [], { env, isOwner: owner, fetchImpl });
  assert.equal(redirect.status, 502);
  assert.equal(redirect.headers.get("location"), null);
});

// --- the owner check itself ---
const hub = { KANJI_AUTH_HUB_URL: "https://hub.test/", NEXT_PUBLIC_AUTH_HUB_ANON_KEY: "anon" };
const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4eXoifQ.c2lnbmF0dXJlLXZhbHVl";
const ownerUser = { id: "u1", email: "Jay@JayIsMocking.com", email_confirmed_at: "2026-01-01T00:00:00Z", app_metadata: { provider: "google" } };
function hubFetch(user, rpc) {
  const calls = [];
  const fetchImpl = async url => {
    calls.push(url);
    if (url.endsWith("/auth/v1/user")) return user === 500 ? new Response("{}", { status: 500 }) : okJson(user);
    if (url.endsWith("/rest/v1/rpc/kanji_is_owner")) return rpc === 500 ? new Response("{}", { status: 500 }) : okJson(rpc);
    throw new Error("unexpected " + url);
  };
  return { fetchImpl, calls };
}

test("owner check: the public address counts only when confirmed and signed in with Google", async () => {
  const yes = hubFetch(ownerUser, false);
  assert.equal(await isOwnerToken(jwt, hub, yes.fetchImpl), true);
  assert.deepEqual(yes.calls, ["https://hub.test/auth/v1/user"]);
  const unconfirmed = hubFetch({ ...ownerUser, email_confirmed_at: null }, false);
  assert.equal(await isOwnerToken(jwt, hub, unconfirmed.fetchImpl), false);
  assert.equal(unconfirmed.calls.length, 2); // fell through to the Hub's own rule
  const password = hubFetch({ ...ownerUser, app_metadata: { provider: "email" } }, false);
  assert.equal(await isOwnerToken(jwt, hub, password.fetchImpl), false);
});

test("owner check: other addresses only by kanji_is_owner(); every error is a no", async () => {
  const other = { id: "u2", email: "someone@example.test", email_confirmed_at: "x", app_metadata: { provider: "google" } };
  assert.equal(await isOwnerToken(jwt, hub, hubFetch(other, true).fetchImpl), true);
  assert.equal(await isOwnerToken(jwt, hub, hubFetch(other, false).fetchImpl), false);
  assert.equal(await isOwnerToken(jwt, hub, hubFetch(other, 500).fetchImpl), false);
  assert.equal(await isOwnerToken(jwt, hub, hubFetch(500, true).fetchImpl), false);
  assert.equal(await isOwnerToken(jwt, hub, async () => { throw new Error("timeout"); }), false);
});

test("owner check: no Hub call without settings or with a token that is not a JWT", async () => {
  const probe = hubFetch(ownerUser, true);
  assert.equal(await isOwnerToken(jwt, { ...hub, NEXT_PUBLIC_AUTH_HUB_ANON_KEY: "" }, probe.fetchImpl), false);
  assert.equal(await isOwnerToken(jwt, { ...hub, KANJI_AUTH_HUB_URL: "" }, probe.fetchImpl), false);
  assert.equal(await isOwnerToken("not-a-jwt", hub, probe.fetchImpl), false);
  assert.equal(await isOwnerToken("", hub, probe.fetchImpl), false);
  assert.equal(probe.calls.length, 0);
});

test("the Hub settings come from literal process.env names (what Next inlines at build)", () => {
  process.env.KANJI_AUTH_HUB_URL = "https://hub.build.test";
  process.env.NEXT_PUBLIC_AUTH_HUB_ANON_KEY = "build-anon";
  assert.deepEqual(buildHubEnv(), { KANJI_AUTH_HUB_URL: "https://hub.build.test", NEXT_PUBLIC_AUTH_HUB_ANON_KEY: "build-anon" });
  delete process.env.KANJI_AUTH_HUB_URL;
  delete process.env.NEXT_PUBLIC_AUTH_HUB_ANON_KEY;
});
