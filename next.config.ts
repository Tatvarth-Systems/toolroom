import type { NextConfig } from "next";
// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const isDev = process.env.NODE_ENV === "development";

// No nonces: they need every page rendered per request, and this app's pages
// are prerendered, so inline scripts are allowed instead. Tools widen this as
// they need it (e.g. `blob:`, `worker-src`, `'wasm-unsafe-eval'`).
const contentSecurityPolicy = [
  "default-src 'self'",
  // 'unsafe-eval' is only for React's dev-mode error stacks, never shipped to production.
  // static.cloudflareinsights.com serves the Cloudflare Web Analytics beacon, which the
  // edge injects on every tatvarthsystems.com host. It reports to same-origin
  // /cdn-cgi/rum, so connect-src 'self' already covers it.
  // 'wasm-unsafe-eval' lets the PDF tools run their image decoders and the text recognition, which
  // are WebAssembly files served from /pdfjs and /ocr. It doesn't allow eval() of JavaScript.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""} https://static.cloudflareinsights.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  // blob: lets the safe zone checker play a video that the visitor opens from their own device.
  "media-src 'self' blob:",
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
    // The QR scanner needs the camera, recorders and the tuner need the microphone too.
    // This has to be site-wide, because moving between pages inside the app keeps the
    // policy of the first page loaded.
    value: "camera=(self), microphone=(self), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // The legal pages moved to the company website. Browsers cache these for good,
  // so the pages there must keep their URLs.
  redirects: async () => [
    ...["privacy", "terms"].map((page) => ({
      source: `/${page}`,
      destination: `https://tatvarthsystems.com/toolroom/${page}`,
      permanent: true,
    })),
    // The group "Tax tools by country" was merged into the tools by country.
    {
      source: "/categories/business/tax-by-country",
      destination: "/categories/country-tools",
      permanent: true,
    },
    {
      source: "/og/categories/business/tax-by-country.png",
      destination: "/og/categories/country-tools.png",
      permanent: true,
    },
    // Images used to be served from these addresses, which link previews and feeds still hold.
    {
      source: "/opengraph-image",
      destination: "/og/home.png",
      permanent: true,
    },
    {
      source: "/:path+/opengraph-image",
      destination: "/og/:path+.png",
      permanent: true,
    },
    {
      source: "/apple-icon",
      destination: "/apple-icon.png",
      permanent: true,
    },
  ],
  // Agent instructions live in CLAUDE.md; stop `next dev` from recreating AGENTS.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  // cacheComponents (and partialPrefetching, which requires it) stay off until
  // @opennextjs/cloudflare fully supports Cache Components, see
  // https://github.com/opennextjs/opennextjs-cloudflare/pull/1318.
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

initOpenNextCloudflareForDev();
