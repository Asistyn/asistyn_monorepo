import type { NextConfig } from "next";
const headers = [
  { key: "X-Frame-Options", value: "DENY" }, { key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];
const config: NextConfig = {
  poweredByHeader: false,
  // We keep one rule book: AGENTS.md at the top of the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The browser only talks to this site, so the sign-in cookie stays first-party.
  rewrites: async () => [{ source: "/api/:path*", destination: `${process.env.API_URL ?? "http://localhost:4000"}/api/:path*` }],
  headers: async () => [{ source: "/:path*", headers }],
};
export default config;
