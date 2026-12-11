import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// No nonces: they need dynamic rendering, and this app prerenders with Cache
// Components and partial prefetching, so inline scripts are allowed instead.
// Tools widen this as they need it (e.g. `blob:`, `worker-src`,
// `'wasm-unsafe-eval'`); the Cloudflare Web Analytics beacon is added with the
// Cloudflare deploy.
const contentSecurityPolicy = [
  "default-src 'self'",
  // 'unsafe-eval' is only for React's dev-mode error stacks, never shipped to production.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Forces HTTPS for every subresource, which breaks the plain-HTTP dev server,
  // so only send it in production (Cloudflare terminates TLS there anyway).
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // Agent instructions live in CLAUDE.md; stop `next dev` from recreating AGENTS.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
