import type { NextConfig } from "next";

// Sign-in, the Books pattern (jayhub:80): browsers never reach the Mac Auth Hub directly; this
// site forwards its own /auth/v1 to it. Unset at build = no rewrite and no sign-in button.
const supabaseUrl = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: { cpus: 2 },
  // The admin chat route checks the owner against the same Auth Hub on the server (lib/agent-chat-server.ts).
  env: { KANJI_AUTH_HUB_URL: supabaseUrl },
  outputFileTracingIncludes: { "/*": ["./data/**/*.json", "./VERSION"] },
  async rewrites() {
    if (!supabaseUrl) return [];
    return [
      { source: "/auth/v1/:path*", destination: `${supabaseUrl}/auth/v1/:path*` },
      // Only this app's three tables (RLS on, signed-in users only); the rest of the Hub's data API stays unreachable.
      { source: "/rest/v1/:table(kanji_progress|kanji_todos|kanji_test_results)",
        destination: `${supabaseUrl}/rest/v1/:table` },
      // The app's own hub functions (kanji_is_owner; a student's own practice sets, 008; battles with real players,
      // 006/007): each answers only about the signed-in caller, or only to the owner.
      { source: "/rest/v1/rpc/:fn(kanji_[a-z_]+)", destination: `${supabaseUrl}/rest/v1/rpc/:fn` },
      // Students on the owner's admin page (jayhub:110's 005): owner-only on the hub, called with the owner's own sign-in.
      { source: "/rest/v1/rpc/:fn(students_admin_list|students_admin_add|students_admin_update)",
        destination: `${supabaseUrl}/rest/v1/rpc/:fn` },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] }];
  },
};

export default nextConfig;
