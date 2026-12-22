/** Directives in the order they are written, with what each one controls. */
export const DIRECTIVES: Record<string, string> = {
  "default-src": "Everything that has no rule of its own",
  "script-src": "JavaScript",
  "script-src-elem": "Script tags only",
  "script-src-attr": "Handlers inside tags, such as onclick",
  "style-src": "CSS",
  "style-src-elem": "Style tags and style sheets only",
  "style-src-attr": "Style attributes inside tags",
  "img-src": "Images and icons",
  "font-src": "Fonts",
  "connect-src": "Requests from scripts: fetch, WebSocket and others",
  "media-src": "Audio and video",
  "frame-src": "Pages inside your page, such as an embedded video",
  "child-src": "Frames and workers",
  "worker-src": "Background workers",
  "manifest-src": "The web app manifest",
  "object-src": "Old plug-ins",
  "base-uri": "What a base tag may point to",
  "form-action": "Where forms may be sent",
  "frame-ancestors": "Who may put your page in a frame",
  sandbox: "Runs the page with limited rights",
  "upgrade-insecure-requests": "Loads http addresses over https",
  "require-trusted-types-for": "Blocks risky ways of writing HTML from scripts",
  "trusted-types": "Names of the allowed Trusted Types policies",
  "report-to": "Where reports go, by the name of an endpoint",
  "report-uri": "Where reports go, older form",
};

/** Directives without sources. */
export const FLAGS: ReadonlySet<string> = new Set([
  "upgrade-insecure-requests",
]);

/** Directives that use the rule of default-src when they aren't there. */
export const FALLBACK: ReadonlySet<string> = new Set(
  "script-src style-src img-src font-src connect-src media-src frame-src child-src worker-src manifest-src object-src".split(
    " ",
  ),
);

export type Service = { name: string; sources: Record<string, string[]> };

/** What well-known services need, from their own documentation. */
export const SERVICES: readonly Service[] = [
  {
    name: "Google Fonts",
    sources: {
      "style-src": ["https://fonts.googleapis.com"],
      "font-src": ["https://fonts.gstatic.com"],
    },
  },
  {
    name: "Google Analytics",
    sources: {
      "script-src": ["https://www.googletagmanager.com"],
      "img-src": [
        "https://www.googletagmanager.com",
        "https://*.google-analytics.com",
      ],
      "connect-src": [
        "https://www.googletagmanager.com",
        "https://*.google-analytics.com",
        "https://*.google.com",
      ],
    },
  },
  {
    name: "YouTube videos",
    sources: {
      "frame-src": [
        "https://www.youtube.com",
        "https://www.youtube-nocookie.com",
      ],
    },
  },
  {
    name: "Stripe",
    sources: {
      "script-src": ["https://js.stripe.com", "https://*.js.stripe.com"],
      "frame-src": [
        "https://js.stripe.com",
        "https://*.js.stripe.com",
        "https://hooks.stripe.com",
      ],
      "connect-src": ["https://api.stripe.com"],
    },
  },
  {
    name: "Cloudflare Web Analytics",
    sources: {
      "script-src": ["https://static.cloudflareinsights.com"],
      "connect-src": ["https://cloudflareinsights.com"],
    },
  },
];

export const PRESETS = {
  /** Same-site files only: right for most sites to start from. */
  start:
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests",
  /** For an API that never shows pages. */
  api: "default-src 'none'; frame-ancestors 'none'",
} as const;
