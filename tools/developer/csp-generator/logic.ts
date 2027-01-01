import { DIRECTIVES, FALLBACK, FLAGS, type Service } from "./data";

export type Policy = { name: string; sources: string[] }[];
export type Finding = { level: "danger" | "warning" | "info"; text: string };

const KEYWORDS =
  "self none unsafe-inline unsafe-eval unsafe-hashes strict-dynamic wasm-unsafe-eval report-sample inline-speculation-rules".split(
    " ",
  );
const OLD: Record<string, string> = {
  "block-all-mixed-content": "Use upgrade-insecure-requests.",
  "plugin-types": "Use object-src 'none'.",
  "prefetch-src": "Browsers no longer support it.",
  referrer: "Use the Referrer-Policy header.",
  "reflected-xss": "Browsers no longer support it.",
  "require-sri-for": "Browsers no longer support it.",
};

/** Reads a policy, accepting a whole header line or a line from a server configuration. */
export const readPolicy = (text: string): Policy => {
  const line = text.replace(/\s+/g, " ").trim();
  const header =
    /content-security-policy(?:-report-only)?["']?\s*(?:,\s*)?(?:value\s*[:=]\s*|content\s*=\s*)?[:=]?\s*([\s\S]*)$/i.exec(
      line,
    )?.[1] ?? line;
  // Quotes around the whole policy belong to the configuration, not to the policy.
  const quote = /^["`]/.exec(header)?.[0];
  const end = quote ? header.indexOf(quote, 1) : -1;
  const body = quote ? header.slice(1, end < 0 ? undefined : end) : header;
  return body
    .split(";")
    .map((part) => part.trim().split(" ").filter(Boolean))
    .filter((words) => words.length)
    .map(([name, ...sources]) => ({ name: name.toLowerCase(), sources }));
};

/** Writes a policy on one line. */
export const writePolicy = (policy: Policy): string =>
  policy.map(({ name, sources }) => [name, ...sources].join(" ")).join("; ");

/** Directives that look at others before default-src. */
const BEFORE_DEFAULT: Record<string, readonly string[]> = {
  "frame-src": ["child-src"],
  "worker-src": ["child-src", "script-src"],
};

/** Returns the sources that apply to a directive, following the ones browsers use when it isn't there. */
const effective = (policy: Policy, name: string): string[] | undefined =>
  [
    name,
    ...(BEFORE_DEFAULT[name] ?? []),
    ...(FALLBACK.has(name) ? ["default-src"] : []),
  ]
    .map((wanted) => policy.find((item) => item.name === wanted)?.sources)
    .find((sources) => sources !== undefined);

/** Changes the sources of a directive, adding it in its usual place when it is new. */
export const setSources = (
  policy: Policy,
  name: string,
  sources: string[],
): Policy => {
  if (policy.some((item) => item.name === name))
    return policy.map((item) =>
      item.name === name ? { name, sources } : item,
    );
  const order = Object.keys(DIRECTIVES);
  const at = policy.findIndex(
    (item) => order.indexOf(item.name) > order.indexOf(name),
  );
  return at < 0
    ? [...policy, { name, sources }]
    : policy.toSpliced(at, 0, { name, sources });
};

/** Adds what a service needs. A new directive starts with the sources of the one it replaces, usually default-src. */
export const addService = (policy: Policy, service: Service): Policy =>
  Object.entries(service.sources).reduce((current, [name, sources]) => {
    // More exact directives win over script-src and style-src.
    const target = current.some((item) => item.name === `${name}-elem`)
      ? `${name}-elem`
      : name;
    const before = (effective(current, target) ?? []).filter(
      (source) => source !== "'none'",
    );
    return setSources(current, target, [...new Set([...before, ...sources])]);
  }, policy);

/** Returns whether a policy already has everything a service needs. */
export const hasService = (policy: Policy, service: Service): boolean =>
  Object.entries(service.sources).every(([name, sources]) => {
    const current =
      policy.find((item) => item.name === `${name}-elem`)?.sources ??
      effective(policy, name) ??
      [];
    return sources.every((source) => current.includes(source));
  });

/** Finds weak rules and mistakes in a policy, the most serious first. */
export const checkPolicy = (policy: Policy): Finding[] => {
  const findings: Finding[] = [];
  /** Adds a finding. */
  const add = (level: Finding["level"], text: string) =>
    findings.push({ level, text });
  const seen = new Set<string>();

  for (const { name, sources } of policy) {
    if (seen.has(name))
      add("danger", `${name} is there twice. Browsers use only the first one.`);
    seen.add(name);
    if (OLD[name]) add("warning", `${name} is out of date. ${OLD[name]}`);
    else if (!DIRECTIVES[name])
      add("danger", `${name} isn't a known directive, so browsers ignore it.`);
    if (sources.length > 1 && sources.includes("'none'"))
      add("danger", `In ${name}, 'none' has no effect beside other sources.`);
    for (const source of sources) {
      const word = source.replace(/^['‘’"]|['‘’"]$/g, "");
      if (
        KEYWORDS.includes(word) &&
        source !== `'${word}'` &&
        name !== "sandbox"
      )
        add(
          "danger",
          `In ${name}, ${source} needs straight single quotes: '${word}'. Without them it is read as a website.`,
        );
      else if (/^(?:nonce-|sha(?:256|384|512)-)/.test(source))
        add(
          "danger",
          `In ${name}, ${source.split("-")[0]}-… needs single quotes.`,
        );
      else if (DIRECTIVES[source])
        add(
          "danger",
          `There is no semicolon before ${source}, so it counts as a website inside ${name}.`,
        );
      else if (source.includes(","))
        add("danger", `In ${name}, separate sources with spaces, not commas.`);
    }
  }

  const scripts =
    policy.find((item) => item.name === "script-src-elem")?.sources ??
    effective(policy, "script-src");
  if (!scripts)
    add(
      "danger",
      "There is no script-src and no default-src, so scripts from anywhere can run.",
    );
  else {
    const locked = scripts.some((source) => /^'(?:nonce|sha\d+)-/.test(source));
    const dynamic = scripts.includes("'strict-dynamic'");
    if (scripts.includes("'unsafe-inline'") && !locked && !dynamic)
      add(
        "danger",
        "Scripts allow 'unsafe-inline'. Code that an attacker gets into your page will run, which is what a policy should prevent. Use a nonce or hash.",
      );
    if (scripts.includes("'unsafe-eval'"))
      add(
        "warning",
        "Scripts allow 'unsafe-eval', so text can be turned into code. Remove it unless a library needs it.",
      );
    const wide = scripts.filter((source) =>
      /^(?:\*|https?:|data:|blob:|https?:\/\/\*)$/i.test(source),
    );
    if (wide.length && !dynamic)
      add(
        "danger",
        `Scripts allow ${wide.join(" and ")}, which lets in code from almost anywhere. Name the websites you use.`,
      );
    if (dynamic && !locked)
      add(
        "danger",
        "'strict-dynamic' needs a nonce or hash. Without one, no script runs.",
      );
    if (scripts.some((source) => source.startsWith("'nonce-")))
      add(
        "info",
        "A nonce must be new for every page view. A fixed one in a configuration file gives no protection.",
      );
  }
  const objects = effective(policy, "object-src");
  if (objects?.join() !== "'none'")
    add("warning", "Add object-src 'none' to switch off old plug-ins.");
  if (!seen.has("base-uri"))
    add(
      "warning",
      "Add base-uri 'self'. Without it, an injected base tag can send your scripts' addresses elsewhere. default-src doesn't cover this.",
    );
  if (!seen.has("frame-ancestors"))
    add(
      "warning",
      "Add frame-ancestors 'self', so that other websites can't put your page in a frame and trick visitors into clicking.",
    );
  if (!seen.has("form-action"))
    add("info", "form-action isn't set, so forms may be sent to any website.");
  if (!seen.has("default-src"))
    add(
      "info",
      "Without default-src, everything you don't mention is allowed.",
    );
  const plain = policy.flatMap(({ sources }) =>
    sources.filter((source) => /^http:\/\/(?!localhost|127\.)/i.test(source)),
  );
  if (plain.length)
    add("warning", `${plain[0]} is loaded without encryption. Use https.`);
  const rank = { danger: 0, warning: 1, info: 2 };
  return findings.sort((a, b) => rank[a.level] - rank[b.level]);
};

export const FORMATS = [
  { value: "header", label: "HTTP header" },
  { value: "nginx", label: "nginx" },
  { value: "apache", label: "Apache" },
  { value: "next", label: "Next.js" },
  { value: "cloudflare", label: "Cloudflare or Netlify _headers" },
  { value: "express", label: "Express" },
  { value: "meta", label: "HTML meta tag" },
] as const;
export type Format = (typeof FORMATS)[number]["value"];

/** Directives a meta tag can't set. */
const NOT_IN_META = ["frame-ancestors", "report-uri", "report-to", "sandbox"];

/** Writes a policy for a server, framework or page. */
export const exportPolicy = (
  policy: Policy,
  format: Format,
  reportOnly: boolean,
): { text: string; notes: string[] } => {
  const header = `Content-Security-Policy${reportOnly ? "-Report-Only" : ""}`;
  const value = writePolicy(policy).replaceAll('"', "");
  switch (format) {
    case "header":
      return { text: `${header}: ${value}`, notes: [] };
    case "nginx":
      return {
        text: `add_header ${header} "${value}" always;`,
        notes: [
          "A location block with its own add_header line drops the ones from outside, so repeat this line there.",
        ],
      };
    case "apache":
      return {
        text: `Header always set ${header} "${value}"`,
        notes: ["This needs the headers module: a2enmod headers."],
      };
    case "next":
      return {
        text: `// next.config.ts
import type { NextConfig } from "next";

const policy = [
${policy.map((item) => `  ${JSON.stringify(writePolicy([item]))},`).join("\n")}
].join("; ");

const nextConfig: NextConfig = {
  headers: async () => [
    {
      source: "/:path*",
      headers: [{ key: "${header}", value: policy }],
    },
  ],
};

export default nextConfig;`,
        notes: [
          "Next.js puts inline scripts into its pages. They need 'unsafe-inline' in script-src, or a nonce set for each request.",
          "The development server also needs 'unsafe-eval'.",
        ],
      };
    case "cloudflare": {
      const line = `  ${header}: ${value}`;
      return {
        text: `/*\n${line}`,
        notes:
          line.length > 2000
            ? [
                "Cloudflare allows 2,000 characters per line, and this is longer.",
              ]
            : [],
      };
    }
    case "express":
      return {
        text: `app.use((req, res, next) => {
  res.setHeader(
    "${header}",
    ${JSON.stringify(value)},
  );
  next();
});`,
        notes: [],
      };
    case "meta": {
      const left = policy.filter(({ name }) => NOT_IN_META.includes(name));
      const kept = policy.filter(({ name }) => !NOT_IN_META.includes(name));
      return {
        text: `<meta http-equiv="Content-Security-Policy" content="${writePolicy(kept).replaceAll("&", "&amp;").replaceAll('"', "&quot;")}">`,
        notes: [
          ...(left.length
            ? [
                `Left out, because it only works as a header: ${left.map(({ name }) => name).join(", ")}.`,
              ]
            : []),
          ...(reportOnly
            ? [
                "A meta tag can't be report-only, so this one blocks right away.",
              ]
            : []),
        ],
      };
    }
  }
};

/** Returns whether a directive takes no sources. */
export const isFlag = (name: string): boolean => FLAGS.has(name);
