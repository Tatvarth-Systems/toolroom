import type { HttpRequest } from "../_kit/http-request";
import { failure, success, type Result } from "../_kit/result";
import { isSensitiveName, maskSecrets } from "../_kit/secrets";

type Pair = { name: string; value: string };

/** The parts of a HAR entry this tool reads; files from different browsers leave some out. */
type RawEntry = {
  startedDateTime?: string;
  time?: number;
  timings?: Record<string, unknown>;
  request?: {
    method?: string;
    url?: string;
    headers?: Pair[];
    bodySize?: number;
    postData?: { mimeType?: string; text?: string };
  };
  response?: {
    status?: number;
    statusText?: string;
    headers?: Pair[];
    content?: {
      size?: number;
      mimeType?: string;
      text?: string;
      encoding?: string;
    };
    bodySize?: number;
    redirectURL?: string;
    _transferSize?: number;
    _error?: string | null;
  };
  _resourceType?: string;
};

export type Kind =
  | "document"
  | "script"
  | "style"
  | "image"
  | "font"
  | "api"
  | "media"
  | "other";

export type Entry = {
  /** Place in the file. */
  index: number;
  method: string;
  url: string;
  host: string;
  /** Last part of the path, with the query. */
  name: string;
  /** 0 when there was no answer. */
  status: number;
  statusText: string;
  error?: string;
  kind: Kind;
  mime: string;
  /** Bytes sent over the network; unset when the browser didn't say. */
  size?: number;
  /** Milliseconds from the first request. */
  start: number;
  /** Milliseconds. */
  time: number;
  timings: { label: string; ms: number }[];
  requestHeaders: Pair[];
  responseHeaders: Pair[];
  requestBody?: string;
  responseBody?: string;
  /** The answer isn't text. */
  binary: boolean;
};

export type Har = {
  entries: Entry[];
  creator: string;
  /** Milliseconds from the first request to the last answer. */
  duration: number;
  /** The file as it was read, for writing a cleaned copy. */
  raw: unknown;
};

const TIMINGS: [string, string][] = [
  ["blocked", "Waiting to start"],
  ["dns", "Finding the server"],
  ["connect", "Connecting"],
  ["send", "Sending"],
  ["wait", "Waiting for the answer"],
  ["receive", "Downloading"],
];

/** Works out what kind of file an entry is. */
const readKind = (type: string | undefined, mime: string): Kind => {
  if (type === "xhr" || type === "fetch") return "api";
  if (/html/.test(mime)) return "document";
  if (/javascript|ecmascript|wasm/.test(mime)) return "script";
  if (/css/.test(mime)) return "style";
  if (/^image\//.test(mime)) return "image";
  if (/font/.test(mime)) return "font";
  if (/^(?:audio|video)\//.test(mime)) return "media";
  if (/json|xml|graphql|event-stream/.test(mime)) return "api";
  return "other";
};

/** Returns a list, or an empty one when the file has something else in its place. */
const listOf = (value: unknown): Pair[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is Pair =>
          typeof item?.name === "string" && typeof item?.value === "string",
      )
    : [];

/** Returns the first number that is known; HAR writes -1 for "not known". */
const known = (...values: unknown[]): number | undefined =>
  values.find(
    (value): value is number => typeof value === "number" && value >= 0,
  );

/** Reads one entry. */
const readEntry = (raw: RawEntry, index: number, first: number): Entry => {
  const { request = {}, response = {} } = raw;
  const url = request.url ?? "";
  const [address] = url.split(/[#]/);
  const [, host = "", path = address] =
    /^[a-z][\w+.-]*:\/\/([^/?]*)(.*)$/i.exec(address) ?? [];
  const mime = (response.content?.mimeType ?? "").split(";")[0].toLowerCase();
  const headers = listOf(response.headers);
  // A blocked request has no size either, but wasn't answered at all.
  const cached = raw.response?._transferSize === 0 && Boolean(response.status);
  const body = known(response.bodySize);
  return {
    index,
    method: request.method ?? "GET",
    url,
    host,
    name: path.split("?")[0].split("/").filter(Boolean).at(-1) ?? (path || "/"),
    status: known(response.status) ?? 0,
    statusText: response.statusText ?? "",
    error:
      response._error ??
      (known(response.status) ? undefined : "There was no answer"),
    kind: readKind(raw._resourceType, mime),
    mime,
    size: cached
      ? 0
      : known(response._transferSize) || (response.status ? body : undefined),
    start: Math.max(0, Date.parse(raw.startedDateTime ?? "") - first) || 0,
    time: known(raw.time) ?? 0,
    timings: TIMINGS.flatMap(([key, label]) => {
      const ms = known(raw.timings?.[key]);
      return ms ? [{ label, ms }] : [];
    }),
    requestHeaders: listOf(request.headers),
    responseHeaders: headers,
    requestBody: request.postData?.text || undefined,
    responseBody:
      response.content?.encoding === "base64"
        ? undefined
        : response.content?.text || undefined,
    binary: response.content?.encoding === "base64",
  };
};

/** Reads a HAR file. */
export const readHar = (text: string): Result<Har> => {
  let raw: unknown;
  try {
    raw = JSON.parse(text.replace(/^\ufeff/, ""));
  } catch {
    return failure(
      "This isn't valid JSON, so the file may be cut off. Export it from the browser again.",
    );
  }
  const log = (
    raw as {
      log?: {
        entries?: unknown;
        creator?: Pair & { version?: string };
        browser?: { name?: string; version?: string };
      };
    } | null
  )?.log;
  if (!Array.isArray(log?.entries))
    return failure(
      "This isn't a HAR file, because it has no list of requests. In the browser, open the Network tab and choose Export HAR.",
    );
  const list = log.entries as RawEntry[];
  const first = list.reduce((least, entry) => {
    const start = Date.parse(entry?.startedDateTime ?? "");
    return start < least ? start : least;
  }, Infinity);
  const entries = list.map((entry, index) =>
    readEntry(entry ?? {}, index, first),
  );
  const { name, version } = log.browser ?? log.creator ?? {};
  return success({
    entries,
    creator: [name, version].filter(Boolean).join(" "),
    duration: entries.reduce(
      (most, { start, time }) => Math.max(most, start + time),
      0,
    ),
    raw,
  });
};

/** Returns whether a request failed: an error status or no answer. */
export const isFailed = ({ status }: Entry): boolean =>
  status === 0 || status >= 400;

export type SortKey = "start" | "time" | "size" | "status" | "name";
export type Filter = {
  text: string;
  kind: Kind | "all";
  failedOnly: boolean;
  sort: SortKey;
};

/** Picks and sorts entries; times and sizes start with the largest. */
export const pickEntries = (
  entries: readonly Entry[],
  { text, kind, failedOnly, sort }: Filter,
): Entry[] => {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return entries
    .filter((entry) => {
      const all =
        `${entry.method} ${entry.status} ${entry.url} ${entry.mime}`.toLowerCase();
      return (
        (kind === "all" || entry.kind === kind) &&
        (!failedOnly || isFailed(entry)) &&
        words.every((word) => all.includes(word))
      );
    })
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "start"
          ? a.start - b.start
          : (b[sort] ?? 0) - (a[sort] ?? 0),
    );
};

/** Turns an entry into a request, for writing it as cURL. */
export const toRequest = (entry: Entry): HttpRequest => {
  const headers = entry.requestHeaders
    // Names starting with : belong to HTTP/2, and curl works out the length and compression itself.
    .filter(
      ({ name }) =>
        !/^:|^(?:content-length|accept-encoding|connection|host)$/i.test(name),
    )
    .map(({ name, value }): [string, string] => [name, value]);
  return {
    method: entry.method,
    url: entry.url.split("#")[0],
    headers,
    ...(entry.requestBody !== undefined && {
      body: { type: "text", text: entry.requestBody },
    }),
  };
};

export type CleanOptions = { bodies: boolean };
export const REMOVED = "[removed]";
const LOGIN = /(\b[a-z][a-z\d+.-]{0,20}:\/\/)[^\s/?#@"'<>]{1,200}@/gi;

/** Removes the values of private parameters from an address or a form body. */
const cleanQuery = (text: string, onFound: () => void): string =>
  text.replace(
    /([?&#;]|^)([^=&?#\s;]+)=([^&#\s;]+)/g,
    (all, sign: string, name: string) => {
      if (!isSensitiveName(name)) return all;
      onFound();
      return `${sign}${name}=${REMOVED}`;
    },
  );

/** Removes the values of private keys from JSON text, leaving the rest as it is. */
const cleanJson = (text: string, onFound: () => void): string =>
  text.replace(
    /"((?:\\.|[^"\\])*)"(\s*:\s*)("(?:\\.|[^"\\])*"|-?\d[\d.eE+-]*)/g,
    (all, name: string, sign: string) => {
      if (!isSensitiveName(name)) return all;
      onFound();
      return `"${name}"${sign}"${REMOVED}"`;
    },
  );

/** Writes a copy of a HAR file without cookies, logins and tokens, and without contents when asked; counts what was removed. */
export const cleanHar = (
  raw: unknown,
  { bodies }: CleanOptions,
): { text: string; removed: number } => {
  let removed = 0;
  /** Counts one removed value. */
  const count = () => {
    removed += 1;
  };
  /** Cleans any text. */
  const cleanText = (text: string): string => {
    const known = maskSecrets(text, () => {
      count();
      return REMOVED;
    })
      // A login can also stand inside an address: https://name:password@site
      .replace(LOGIN, (_, start: string) => {
        count();
        return `${start}${REMOVED}@`;
      });
    if (/^\s*[[{]/.test(known)) return cleanJson(known, count);
    return known.includes("=") ? cleanQuery(known, count) : known;
  };
  /** Copies a value; `parent` is the key it was found under. */
  const copy = (value: unknown, parent: string): unknown => {
    if (typeof value === "string") return cleanText(value);
    if (typeof value !== "object" || value === null) return value;
    if (Array.isArray(value)) {
      // Messages of WebSockets are contents too.
      if (parent === "_webSocketMessages" && bodies) {
        removed += value.length;
        return [];
      }
      return value.map((item) => copy(item, parent));
    }
    const record = value as Record<string, unknown>;
    // Headers, cookies, query parameters and form fields are all pairs of name and value.
    if (typeof record.name === "string" && typeof record.value === "string") {
      const secret = parent === "cookies" || isSensitiveName(record.name);
      if (secret && record.value) {
        count();
        return { ...record, value: REMOVED };
      }
    }
    return Object.fromEntries(
      Object.entries(record).map(([key, child]) => {
        const isBody =
          (parent === "postData" && (key === "text" || key === "params")) ||
          (parent === "content" && key === "text");
        if (isBody && bodies && child) {
          if (Array.isArray(child) && !child.length) return [key, child];
          count();
          return [key, Array.isArray(child) ? [] : REMOVED];
        }
        // Base64 can't be searched, so a hidden secret would stay.
        if (isBody && record.encoding === "base64" && typeof child === "string")
          return [key, child];
        return [key, copy(child, key)];
      }),
    );
  };
  const text = JSON.stringify(copy(raw, ""), null, 2);
  return { text, removed };
};
