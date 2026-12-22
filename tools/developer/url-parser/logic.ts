import { failure, success, type Result } from "../_kit/result";

export type Param = {
  key: string;
  value: string;
  /** The parameter as it is written in the address; unset once it is edited. */
  raw?: string;
  /** Has an = sign, which a parameter can do without. */
  bare?: boolean;
};

export type UrlParts = {
  protocol: string;
  username: string;
  password: string;
  /** Host as browsers send it. */
  host: string;
  /** Host with its original letters, when it differs. */
  unicodeHost?: string;
  port: string;
  path: string;
  params: Param[];
  hash: string;
  /** Things worth knowing about the address. */
  notes: string[];
  /** The address in the form browsers use. */
  href: string;
};

const DEFAULT_PORTS: Record<string, string> = {
  "http:": "80",
  "https:": "443",
  "ws:": "80",
  "wss:": "443",
  "ftp:": "21",
};

const TRACKING =
  /^(?:utm_\w+|gclid|gclsrc|gbraid|wbraid|dclid|gad_source|gad_campaignid|srsltid|fbclid|msclkid|ttclid|twclid|li_fat_id|igsh|igshid|yclid|ysclid|mc_cid|mc_eid|_hsenc|_hsmi|hsctatracking|__hs\w+|vero_id|oly_enc_id|oly_anon_id|mkt_tok|_openstat|wickedid|epik|scid|_ga|_gl|ref_src|ref_url|spm|si)$/i;

/** Returns whether a parameter only serves to follow visitors. */
export const isTracking = (key: string): boolean => TRACKING.test(key);

/** Decodes a query part, where + is a space; malformed codes stay as they are. */
const decode = (text: string): string => {
  const spaced = text.replaceAll("+", " ");
  try {
    return decodeURIComponent(spaced);
  } catch {
    return spaced;
  }
};

/** Decodes one xn-- label of a domain name back to its letters (RFC 3492). */
export const decodeLabel = (label: string): string => {
  if (!/^xn--/i.test(label)) return label;
  const body = label.slice(4).toLowerCase();
  const dash = body.lastIndexOf("-");
  const output = dash > 0 ? [...body.slice(0, dash)] : [];
  let [code, bias, place] = [128, 72, 0];
  for (let at = dash > 0 ? dash + 1 : 0; at < body.length;) {
    const start = place;
    for (let weight = 1, k = 36; ; k += 36) {
      const char = body.charCodeAt(at++);
      const digit = char >= 97 ? char - 97 : char - 22;
      if (!(digit >= 0 && digit < 36)) return label;
      place += digit * weight;
      const limit = Math.min(26, Math.max(1, k - bias));
      if (digit < limit) break;
      weight *= 36 - limit;
    }
    const size = output.length + 1;
    let delta = Math.floor((place - start) / (start === 0 ? 700 : 2));
    delta += Math.floor(delta / size);
    let steps = 0;
    for (; delta > 455; steps += 36) delta = Math.floor(delta / 35);
    bias = steps + Math.floor((36 * delta) / (delta + 38));
    code += Math.floor(place / size);
    place %= size;
    if (code > 0x10ffff) return label;
    output.splice(place++, 0, String.fromCodePoint(code));
  }
  return output.join("");
};

/** Splits a query string into its parameters. */
export const readQuery = (query: string): Param[] =>
  query
    .replace(/^\?/, "")
    .split("&")
    .filter(Boolean)
    .map((raw) => {
      const at = raw.indexOf("=");
      return at < 0
        ? { key: decode(raw), value: "", raw, bare: true }
        : {
            key: decode(raw.slice(0, at)),
            value: decode(raw.slice(at + 1)),
            raw,
          };
    });

/** Writes parameters as a query string; ones that weren't edited stay exactly as they were. */
export const writeQuery = (params: readonly Param[]): string =>
  params
    .filter(({ key, value }) => key || value)
    .map(
      ({ key, value, raw, bare }) =>
        raw ??
        (bare && !value
          ? encodeURIComponent(key)
          : `${encodeURIComponent(key)}=${encodeURIComponent(value)}`),
    )
    .join("&");

/** Splits an address into its parts, adding https:// when the scheme is missing. */
export const parseUrl = (text: string): Result<UrlParts> => {
  const input = text.trim();
  const notes: string[] = [];
  const hasScheme = /^[a-z][a-z\d+.-]*:(?!\d+(?:[/?#]|$))/i.test(input);
  if (/^[/?#.]/.test(input) && !input.startsWith("//"))
    return failure(
      "This is only part of an address. Start with the domain, such as example.com/page.",
    );
  let url: URL;
  try {
    url = new URL(hasScheme ? input : `https://${input.replace(/^\/\//, "")}`);
  } catch {
    return failure(
      /\s/.test(input)
        ? "An address can't contain spaces in this place."
        : "This isn't a valid address. Check the domain and the port.",
    );
  }
  if (!hasScheme) notes.push("There is no scheme, so https:// is assumed.");
  if (url.username || url.password)
    notes.push(
      `The part before @ is a user name, not the website. This address leads to ${url.hostname}.`,
    );
  const unicodeHost = url.hostname.split(".").map(decodeLabel).join(".");
  if (unicodeHost !== url.hostname)
    notes.push(
      `The domain has letters outside A to Z. Browsers send it as ${url.hostname}.`,
    );
  if (url.protocol === "http:")
    notes.push("This is http, so the connection isn't encrypted.");
  const params = readQuery(url.search);
  const keys = params.map(({ key }) => key);
  const repeated = [...new Set(keys.filter((key, i) => keys.indexOf(key) < i))];
  if (repeated.length)
    notes.push(
      `More than once in the query: ${repeated.join(", ")}. Servers differ on which value they use.`,
    );
  return success({
    protocol: url.protocol.slice(0, -1),
    username: decode(url.username.replaceAll("+", "%2B")),
    password: decode(url.password.replaceAll("+", "%2B")),
    host: url.hostname,
    unicodeHost: unicodeHost === url.hostname ? undefined : unicodeHost,
    port:
      url.port ||
      (DEFAULT_PORTS[url.protocol]
        ? `${DEFAULT_PORTS[url.protocol]} (default)`
        : ""),
    path: url.pathname,
    params,
    hash: url.hash.slice(1),
    notes,
    href: url.href,
  });
};

/** Replaces the query of an address, keeping everything else. */
export const withParams = (href: string, params: readonly Param[]): string => {
  const [, base, hash] = /^([^?#]*)(?:\?[^#]*)?(#[\s\S]*)?$/.exec(href)!;
  const query = writeQuery(params);
  return `${base}${query ? `?${query}` : ""}${hash ?? ""}`;
};

/** Returns a parameter's value when it is itself a web address, as in redirect links. */
export const innerUrl = (value: string): string | undefined =>
  /^https?:\/\/[^\s/]+/i.test(value)
    ? value
    : /^https?%3a%2f%2f/i.test(value)
      ? decode(value.replaceAll("+", "%2B"))
      : undefined;

/** Writes parameters as JSON; a key that is there more than once becomes a list. */
export const paramsToJson = (params: readonly Param[]): string => {
  const values = new Map<string, string[]>();
  for (const { key, value } of params)
    values.set(key, [...(values.get(key) ?? []), value]);
  return JSON.stringify(
    Object.fromEntries(
      [...values].map(([key, list]) => [key, list.length > 1 ? list : list[0]]),
    ),
    null,
    2,
  );
};
