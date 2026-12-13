import type { NextConfig } from "next";

// Sign-in, the Books pattern (jayhub:80): browsers never reach the Mac Auth Hub directly; this
// site forwards its own /auth/v1 to it. Unset at build = no rewrite and no sign-in button.
const supabaseUrl = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: { cpus: 2 },
  outputFileTracingIncludes: { "/*": ["./data/**/*.json", "./VERSION"] },
  async rewrites() {
    return supabaseUrl ? [{ source: "/auth/v1/:path*", destination: `${supabaseUrl}/auth/v1/:path*` }] : [];
  },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] }];
  },
};

export default nextConfig;
