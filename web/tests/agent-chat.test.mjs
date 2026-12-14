import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { forwardAgentChat } = require("../.test-build/agent-chat-server.js");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agent-chat-"));
const keyFile = path.join(dir, "key");
fs.writeFileSync(keyFile, "  test-upstream-key\n");
const env = { AGENT_CHAT_UPSTREAM_URL: "http://chat.test:8080/", AGENT_CHAT_UPSTREAM_SECRET_FILE: keyFile };
const owner = async token => token === "owner-token";
const req = (url, init = {}) => new Request(`https://kanji.tutoringjay.com/api/admin/agent-chat${url}`, init);
const asOwner = { authorization: "Bearer owner-token" };

test("anyone but the owner gets an empty 404 and nothing is forwarded", async () => {
  let called = false;
  const fetchImpl = async () => { called = true; return new Response("{}"); };
  for (const headers of [{}, { authorization: "Bearer someone-else" }]) {
    const res = await forwardAgentChat(req("", { headers }), [], { env, isOwner: owner, fetchImpl });
    assert.equal(res.status, 404);
    assert.equal(await res.text(), "");
  }
  assert.equal(called, false);
});

test("owner: forwards with the key read from the file, never back to the browser", async () => {
  let seen;
  const fetchImpl = async (url, init) => { seen = { url, init }; return new Response('{"unread":2}', { headers: { "Content-Type": "application/json" } }); };
  const res = await forwardAgentChat(req("/stream?after=4", { headers: asOwner }), ["stream"], { env, isOwner: owner, fetchImpl });
  assert.equal(res.status, 200);
  assert.equal(seen.url, "http://chat.test:8080/api/admin/agent-chat/stream?after=4");
  assert.equal(seen.init.headers["X-Agent-Chat-Upstream"], "test-upstream-key");
  assert.equal(seen.init.headers.Origin, "https://kanji.tutoringjay.com");
  assert.equal(seen.init.redirect, "manual");
  assert.equal(res.headers.get("cache-control"), "private, no-store");
  const body = await res.text();
  assert.equal(body, '{"unread":2}');
  assert.ok(![...res.headers.values()].some(v => v.includes("test-upstream-key")));
});

test("owner POST passes the body through; over 64 KB is refused", async () => {
  let sent;
  const fetchImpl = async (url, init) => { sent = Buffer.from(init.body).toString(); return new Response("{}", { status: 201, headers: { "Content-Type": "application/json" } }); };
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

test("odd paths and upstream redirects are not passed on", async () => {
  const fetchImpl = async () => new Response(null, { status: 302, headers: { Location: "https://elsewhere.test/" } });
  const bad = await forwardAgentChat(req("/..%2Fx", { headers: asOwner }), ["..", "x"], { env, isOwner: owner, fetchImpl });
  assert.equal(bad.status, 404);
  const redirect = await forwardAgentChat(req("", { headers: asOwner }), [], { env, isOwner: owner, fetchImpl });
  assert.equal(redirect.status, 502);
  assert.equal(redirect.headers.get("location"), null);
});
