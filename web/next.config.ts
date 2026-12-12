import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: { cpus: 2 },
  outputFileTracingIncludes: { "/*": ["./data/**/*.json", "./VERSION"] },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] }];
  },
};

export default nextConfig;
