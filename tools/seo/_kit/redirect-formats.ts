import {
  isSlashOnly,
  NO_SITE,
  showUrl,
  type Code,
  type Redirect,
} from "./redirects";

export type Format =
  | "apache"
  | "nginx"
  | "redirects-file"
  | "cloudflare-bulk"
  | "next"
  | "shopify";

export type FormatInfo = {
  value: Format;
  label: string;
  filename: string;
  mime: string;
  /** Where the text goes. */
  place: string;
};

export const FORMATS: readonly FormatInfo[] = [
  {
    value: "apache",
    label: "Apache (.htaccess)",
    filename: "htaccess.txt",
    mime: "text/plain",
    place:
      "Paste it at the top of the .htaccess file in the main folder of the site, above the WordPress block if there is one. Keep a copy of the old file.",
  },
  {
    value: "nginx",
    label: "Nginx",
    filename: "redirects.conf",
    mime: "text/plain",
    place:
      "Paste it inside the server block of the site. Test with nginx -t, then reload.",
  },
  {
    value: "redirects-file",
    label: "Cloudflare Pages, Netlify (_redirects)",
    filename: "_redirects",
    mime: "text/plain",
    place:
      "Save it as _redirects, without an ending, in the folder that is published.",
  },
  {
    value: "cloudflare-bulk",
    label: "Cloudflare Bulk Redirects (CSV)",
    filename: "bulk-redirects.csv",
    mime: "text/csv",
    place:
      "Create a list for Bulk Redirects in Cloudflare, import this file, then make a rule that uses the list.",
  },
  {
    value: "next",
    label: "Next.js (next.config.js)",
    filename: "redirects.js",
    mime: "text/javascript",
    place:
      "Put the redirects function into the object that next.config.js exports.",
  },
  {
    value: "shopify",
    label: "Shopify (CSV)",
    filename: "shopify-redirects.csv",
    mime: "text/csv",
    place:
      "Import it in the admin under URL redirects. Shopify redirects only addresses that no longer open a page.",
  },
];

export type LeftOut = { redirect: Redirect; reason: string };

export type Written = { text: string; left: LeftOut[] };

/** Decodes a path to the letters people read, or gives undefined when a server file can't hold it. */
const readablePath = ({ pathname }: URL): string | undefined => {
  try {
    const path = decodeURIComponent(pathname);
    return /[\p{Cc}\\]/u.test(path) ? undefined : path;
  } catch {
    return undefined;
  }
};

/** Escapes the characters that mean something in a pattern. */
const escapePattern = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]]/g, "\\$&");

/** Writes the new address: a path inside the same site, or the whole address elsewhere. */
const targetOf = ({ from, to }: Redirect): string =>
  from.origin === to.origin ? to.pathname + to.search + to.hash : to.href;

/** Host with and without www. */
const twinHost = (host: string): string =>
  host.startsWith("www.") ? host.slice(4) : `www.${host}`;

/** Says whether a redirect must look at the host, because its path alone could match elsewhere. */
const hostChecker = (redirects: readonly Redirect[]) => {
  const isMixed = new Set(redirects.map(({ from }) => from.host)).size > 1;
  return ({ from, to }: Redirect): boolean =>
    from.origin !== NO_SITE && (isMixed || from.host !== to.host);
};

/** Paths a redirect answers: with and without a slash at the end, unless the slash is what changes. */
const bothSlashes = (redirect: Redirect, path: string): string[] => {
  const bare = path.replace(/\/+$/, "");
  return !bare || isSlashOnly(redirect) || redirect.from.search
    ? [path]
    : /\.[a-z0-9]{2,5}$/i.test(bare)
      ? [bare]
      : [bare, `${bare}/`];
};

/** Collects the lines of a file, and the redirects that its format can't express. */
const collect = (
  redirects: readonly Redirect[],
  write: (redirect: Redirect) => string | { reason: string },
): { lines: string[]; left: LeftOut[] } => {
  const lines: string[] = [];
  const left: LeftOut[] = [];
  for (const redirect of redirects) {
    const line = write(redirect);
    if (typeof line === "string") lines.push(line);
    else left.push({ redirect, reason: line.reason });
  }
  return { lines, left };
};

/** Puts redirects with a query first where the bare path is in the list too, or its rule would answer for them. */
const queriesFirst = (redirects: readonly Redirect[]): Redirect[] => {
  const bare = new Set(
    redirects
      .filter(({ from }) => !from.search)
      .map(({ from }) => from.pathname.replace(/\/+$/, "")),
  );
  /** Tells whether a redirect has to go to the front. */
  const isFirst = ({ from }: Redirect) =>
    Boolean(from.search) && bare.has(from.pathname.replace(/\/+$/, ""));
  return [
    ...redirects.filter(isFirst),
    ...redirects.filter((redirect) => !isFirst(redirect)),
  ];
};

/** Remembers the old paths of a format that can't tell domains apart, and names a second redirect for one of them. */
const repeatFinder = () => {
  const seen = new Set<string>();
  return (paths: readonly string[]): { reason: string } | undefined => {
    if (paths.some((path) => seen.has(path)))
      return {
        reason:
          "Another redirect in this file has the same old path, and the file can't tell the domains apart.",
      };
    paths.forEach((path) => seen.add(path));
    return undefined;
  };
};

const ODD = {
  reason: "The old path has characters that this file can't hold.",
};

/** Writes rules for mod_rewrite, which can look at the host and at what follows the question mark. */
const writeApache = (redirects: readonly Redirect[], code: Code): Written => {
  const needsHost = hostChecker(redirects);
  const { lines, left } = collect(queriesFirst(redirects), (redirect) => {
    const { from, to } = redirect;
    const path = readablePath(from);
    if (path === undefined) return ODD;
    const conditions = [
      needsHost(redirect) &&
        `RewriteCond %{HTTP_HOST} "^${
          to.host === twinHost(from.host)
            ? escapePattern(from.host)
            : `(www\\.)?${escapePattern(from.host.replace(/^www\./, ""))}`
        }$" [NC]`,
      from.search &&
        `RewriteCond %{QUERY_STRING} "^${escapePattern(from.search.slice(1))}$"`,
    ].filter(Boolean);
    const [bare, slashed] = bothSlashes(redirect, path);
    const pattern =
      escapePattern(bare.slice(1)).replace(/"/g, '\\"') + (slashed ? "/?" : "");
    // Without the backslash, %20 would mean "second part of the condition, then 0".
    const target = targetOf(redirect).replace(/[%$]/g, "\\$&");
    const flags = [
      `R=${redirect.code ?? code}`,
      "L",
      "NE",
      from.search && !to.search && "QSD",
    ].filter(Boolean);
    return [
      ...conditions,
      `RewriteRule "^${pattern}$" "${target}" [${flags.join(",")}]`,
    ].join("\n");
  });
  return {
    text: lines.length ? `RewriteEngine On\n\n${lines.join("\n")}\n` : "",
    left,
  };
};

/** Quotes a word of an Nginx file when it needs that. */
const nginxWord = (text: string): string =>
  /[\s;{}"'#]/.test(text) ? `"${text.replace(/"/g, '\\"')}"` : text;

/** Writes exact locations for Nginx, grouped by host. */
const writeNginx = (redirects: readonly Redirect[], code: Code): Written => {
  const needsHost = hostChecker(redirects);
  const groups = new Map<string, string[]>();
  const { left } = collect(redirects, (redirect) => {
    const { from, to } = redirect;
    const path = readablePath(from);
    if (path === undefined) return ODD;
    const status = redirect.code ?? code;
    // Nginx has no way to write a plain $, but its encoded form means the same.
    const target = targetOf(redirect).replaceAll("$", "%24");
    const text = from.search
      ? from.search.includes("$") || from.pathname.includes("$")
        ? undefined
        : `if ($request_uri = ${nginxWord(from.pathname + from.search)}) {\n  return ${status} ${nginxWord(target)};\n}`
      : bothSlashes(redirect, path)
          .map(
            (place) =>
              `location = ${nginxWord(place)} { return ${status} ${nginxWord(to.search || to.hash ? target : `${target}$is_args$args`)}; }`,
          )
          .join("\n");
    if (text === undefined) return ODD;
    const group = needsHost(redirect) ? from.host : "";
    groups.set(group, [...(groups.get(group) ?? []), text]);
    return text;
  });
  return {
    text: [...groups]
      .map(
        ([host, lines]) =>
          `${host ? `# Inside the server block of ${host}\n` : ""}${lines.join("\n")}\n`,
      )
      .join("\n"),
    left,
  };
};

const NO_QUERY = {
  reason: "This format can't look at what follows the ? in the old address.",
};

/** Writes the _redirects file of Cloudflare Pages and Netlify. */
const writeRedirectsFile = (
  redirects: readonly Redirect[],
  code: Code,
): Written => {
  const needsHost = hostChecker(redirects);
  const findRepeat = repeatFinder();
  const { lines, left } = collect(redirects, (redirect) => {
    if (redirect.from.search)
      return {
        reason:
          "Cloudflare Pages can't look at what follows the ? in the old address. Netlify can, with a rule of its own kind that you write by hand.",
      };
    if (needsHost(redirect) && redirect.to.pathname === redirect.from.pathname)
      return {
        reason:
          "The path stays the same, and Cloudflare Pages can't look at the domain here. Use Cloudflare Bulk Redirects instead. On Netlify, write the rule by hand with the whole old address.",
      };
    // A star or a colon would stand for any text.
    const path = redirect.from.pathname
      .replaceAll("*", "%2A")
      .replaceAll(":", "%3A");
    const places = bothSlashes(redirect, path);
    return (
      findRepeat(places) ??
      places
        .map(
          (place) => `${place} ${targetOf(redirect)} ${redirect.code ?? code}`,
        )
        .join("\n")
    );
  });
  return { text: lines.length ? `${lines.join("\n")}\n` : "", left };
};

/** Quotes a CSV cell when it needs that. */
const csvCell = (text: string): string =>
  /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;

/** Writes the CSV for Cloudflare's Bulk Redirects, which has no header row. */
const writeBulk = (redirects: readonly Redirect[], code: Code): Written => {
  const { lines, left } = collect(redirects, (redirect) => {
    const { from, to } = redirect;
    if (from.origin === NO_SITE)
      return { reason: "Needs whole addresses. Fill in Your site." };
    if (from.search) return NO_QUERY;
    if (from.port)
      return { reason: "Cloudflare can't look at a port in the old address." };
    return bothSlashes(redirect, from.pathname)
      .map((path) =>
        [
          csvCell(from.origin + path),
          csvCell(to.href),
          redirect.code ?? code,
          to.search ? "FALSE" : "TRUE",
        ].join(","),
      )
      .join("\n");
  });
  return { text: lines.length ? `${lines.join("\n")}\n` : "", left };
};

/** Writes a value the way JavaScript code has it. */
const js = (value: string): string => JSON.stringify(value);

/** Wraps rules in the function that Next.js expects. */
const wrapNext = (rules: readonly string[]): string =>
  rules.length
    ? `async redirects() {\n  return [\n${rules.join("\n")}\n  ];\n},\n`
    : "";

/** Writes the redirects function for next.config.js. */
const writeNext = (redirects: readonly Redirect[], code: Code): Written => {
  const needsHost = hostChecker(redirects);
  const { lines, left } = collect(queriesFirst(redirects), (redirect) => {
    const { from, to } = redirect;
    if (
      from.origin === to.origin &&
      !from.search &&
      from.pathname.replace(/\/$/, "").toLowerCase() ===
        to.pathname.replace(/\/$/, "").toLowerCase()
    )
      return {
        reason: isSlashOnly(redirect)
          ? "Next.js handles slashes at the end itself, see trailingSlash."
          : "Next.js ignores upper and lower case here, so this would loop. Do it in proxy.ts.",
      };
    const has = [
      ...(needsHost(redirect)
        ? [`{ type: "host", value: ${js(escapePattern(from.hostname))} }`]
        : []),
      ...[...from.searchParams].map(
        ([key, value]) =>
          `{ type: "query", key: ${js(key)}, value: ${js(escapePattern(value))} }`,
      ),
    ];
    const source = (from.pathname.replace(/\/+$/, "") || "/").replace(
      /[(){}:*+?]/g,
      "\\$&",
    );
    // In the target these characters would mean a part of the old path, so they are encoded.
    const target = targetOf(redirect).replace(
      /^(https?:\/\/[^/]+)?(.*)$/,
      (_, origin: string | undefined, rest: string) =>
        (origin ?? "") +
        rest.replace(
          /[(){}:*+]/g,
          (letter) =>
            `%${letter.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`,
        ),
    );
    const status = redirect.code ?? code;
    return [
      "    {",
      `      source: ${js(source)},`,
      ...(has.length ? [`      has: [${has.join(", ")}],`] : []),
      `      destination: ${js(target)},`,
      `      permanent: ${status === 301 || status === 308},`,
      "    },",
    ].join("\n");
  });
  return { text: wrapNext(lines), left };
};

/** Writes the CSV that Shopify imports. */
const writeShopify = (redirects: readonly Redirect[]): Written => {
  const findRepeat = repeatFinder();
  const { lines, left } = collect(redirects, (redirect) => {
    const { from } = redirect;
    if (from.search) return NO_QUERY;
    if (
      /^\/(?:apps|cart|shop)(?:\/|$)|^\/(?:products|collections|collections\/all)\/?$/.test(
        from.pathname,
      )
    )
      return { reason: "Shopify doesn't redirect this address." };
    return (
      findRepeat([from.pathname]) ??
      `${csvCell(from.pathname)},${csvCell(targetOf(redirect))}`
    );
  });
  return {
    text: lines.length
      ? `Redirect from,Redirect to\n${lines.join("\n")}\n`
      : "",
    left,
  };
};

const WRITERS: Record<
  Format,
  (redirects: readonly Redirect[], code: Code) => Written
> = {
  apache: writeApache,
  nginx: writeNginx,
  "redirects-file": writeRedirectsFile,
  "cloudflare-bulk": writeBulk,
  next: writeNext,
  shopify: writeShopify,
};

/** Writes redirects for one kind of server, and lists those it can't express. */
export const writeRedirects = (
  format: Format,
  redirects: readonly Redirect[],
  code: Code,
): Written => WRITERS[format](redirects, code);

/** Writes the plain list, which this and other tools can read again. */
export const writePairs = (redirects: readonly Redirect[]): string =>
  redirects
    .map(({ from, to }) => `${showUrl(from)}\t${showUrl(to)}`)
    .join("\n");

export type SiteMove = {
  /** Where every visitor should end up, such as https://example.com. */
  home: URL;
  /** Other hosts that lead there. */
  hosts: string[];
};

/** Writes rules that send whole hosts, and http, to one address and keep the path. */
export const writeSiteMove = (
  format: Format,
  { home, hosts }: SiteMove,
  code: Code,
): string | undefined => {
  const { origin, host, protocol } = home;
  const isSecure = protocol === "https:";
  const pattern = hosts.map(escapePattern).join("|");
  if (format === "apache")
    return [
      "RewriteEngine On",
      ...(isSecure
        ? [`RewriteCond %{HTTPS} off${hosts.length ? " [OR]" : ""}`]
        : []),
      ...(hosts.length
        ? [`RewriteCond %{HTTP_HOST} "^(${pattern})$" [NC]`]
        : []),
      `RewriteRule ^ "${origin}%{REQUEST_URI}" [R=${code},L]`,
      "",
    ].join("\n");
  if (format === "nginx") {
    /** Writes one server block that only redirects. */
    const block = (listen: string, names: readonly string[], more = "") =>
      `server {\n  listen ${listen};\n  listen [::]:${listen};\n  server_name ${names.join(" ")};\n${more}  return ${code} ${origin}$request_uri;\n}\n`;
    const certificate =
      "  ssl_certificate     /path/to/certificate.pem;\n  ssl_certificate_key /path/to/key.pem;\n";
    return [
      ...(isSecure || hosts.length
        ? [block("80", [...(isSecure ? [host] : []), ...hosts])]
        : []),
      ...(hosts.length ? [block("443 ssl", hosts, certificate)] : []),
    ].join("\n");
  }
  if (format === "cloudflare-bulk")
    return hosts
      .map((name) => `${name}/,${origin}/,${code},TRUE,FALSE,TRUE,TRUE\n`)
      .join("");
  if (format === "next")
    return wrapNext(
      hosts.map((name) =>
        [
          "    {",
          '      source: "/:path*",',
          `      has: [{ type: "host", value: ${js(escapePattern(name))} }],`,
          `      destination: ${js(`${origin}/:path*`)},`,
          `      permanent: ${code === 301 || code === 308},`,
          "    },",
        ].join("\n"),
      ),
    );
  return undefined;
};

/** Reads the target of a whole-site move and the hosts that lead to it. */
export const readSiteMove = (
  target: string,
  others: string,
  withTwin: boolean,
): SiteMove | undefined => {
  const home = readPlainUrl(target);
  if (!home) return undefined;
  const hosts = others
    .split(/[\s,;]+/)
    .flatMap((text) => {
      const host = readPlainUrl(text)?.host;
      return host ? [host, ...(withTwin ? [twinHost(host)] : [])] : [];
    })
    .concat(withTwin ? [twinHost(home.host)] : []);
  return {
    home,
    hosts: [...new Set(hosts)].filter((host) => host !== home.host),
  };
};

/** Reads a domain or an address. */
const readPlainUrl = (text: string): URL | undefined => {
  const value = text.trim();
  if (!/^(?:https?:\/\/)?[^\s/?#]+\.[^\s/?#]+/i.test(value)) return undefined;
  try {
    return new URL(/^https?:/i.test(value) ? value : `https://${value}`);
  } catch {
    return undefined;
  }
};
