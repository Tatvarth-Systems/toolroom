import {
  getHeader,
  type FormPart,
  type HttpRequest,
  type RequestBody,
} from "./http-request";
import { failure, success, type Result } from "./result";
import { LINE_BREAK, quoteWord, splitCommand, type Shell } from "./shell";

/** Short options with their long names. */
const SHORT: Record<string, string> = {
  X: "request",
  H: "header",
  d: "data",
  F: "form",
  u: "user",
  b: "cookie",
  A: "user-agent",
  e: "referer",
  I: "head",
  G: "get",
  L: "location",
  k: "insecure",
  m: "max-time",
  x: "proxy",
  T: "upload-file",
  o: "output",
  w: "write-out",
  c: "cookie-jar",
  E: "cert",
  K: "config",
  r: "range",
  U: "proxy-user",
  D: "dump-header",
  C: "continue-at",
  y: "speed-time",
  Y: "speed-limit",
  z: "time-cond",
  Q: "quote",
  P: "ftp-port",
  t: "telnet-option",
  s: "silent",
  S: "show-error",
  v: "verbose",
  i: "include",
  f: "fail",
  g: "globoff",
  N: "no-buffer",
  O: "remote-name",
  J: "remote-header-name",
  R: "remote-time",
  j: "junk-session-cookies",
  n: "netrc",
  q: "disable",
  a: "append",
  Z: "parallel",
  "#": "progress-bar",
  "0": "http1.0",
  "1": "tlsv1",
  "2": "sslv2",
  "3": "sslv3",
  "4": "ipv4",
  "6": "ipv6",
};

/** Options that take a value but change nothing about the request itself. */
const IGNORED_WITH_VALUE = new Set(
  "output write-out dump-header speed-time speed-limit retry retry-delay retry-max-time stderr trace trace-ascii limit-rate keepalive-time max-filesize output-dir create-file-mode connect-timeout parallel-max parallel-max-host rate libcurl trace-config keepalive-cnt ip-tos vlan-priority tftp-blksize egd-file random-file ssl-sessions expect100-timeout happy-eyeballs-timeout-ms".split(
    " ",
  ),
);
/** Options with a value that do change the request but can't be carried over. */
const UNSUPPORTED_WITH_VALUE = new Set(
  "cookie-jar cert cert-type key key-type pass cacert capath pinnedpubkey ciphers tls13-ciphers tls-max curves config proxy-user proxy-header proxy-cacert proxy-cert proxy-key preproxy noproxy socks4 socks4a socks5 socks5-hostname resolve connect-to interface local-port unix-socket abstract-unix-socket dns-servers doh-url continue-at time-cond quote ftp-port telnet-option aws-sigv4 max-redirs netrc-file etag-save etag-compare service-name variable url-query request-target proto proto-redir proto-default engine crlfile hsts alt-svc delegation dns-interface dns-ipv4-addr dns-ipv6-addr ech ftp-account ftp-alternative-to-user ftp-method ftp-ssl-ccc-mode haproxy-clientip hostpubmd5 hostpubsha256 httpsig-algo httpsig-headers httpsig-key httpsig-keyid ipfs-gateway knownhosts krb krb4 login-options mail-auth mail-from mail-rcpt proxy-capath proxy-cert-type proxy-ciphers proxy-crlfile proxy-key-type proxy-pass proxy-pinnedpubkey proxy-service-name proxy-tls13-ciphers proxy-tlsauthtype proxy-tlspassword proxy-tlsuser proxy1.0 pubkey sasl-authzid sigalgs socks5-gssapi-service tlsauthtype tlspassword tlsuser upload-flags".split(
    " ",
  ),
);
/** Options without a value that matter and can't be carried over. */
const UNSUPPORTED = new Set(
  "netrc netrc-optional digest ntlm negotiate anyauth crlf ssl-reqd ftp-pasv append tr-encoding".split(
    " ",
  ),
);

export type ParsedCurl = { request: HttpRequest; notes: string[] };

/** Encodes a value the way curl's --data-urlencode does. */
const encodeValue = (text: string): string =>
  encodeURIComponent(text).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );

/** Reads the value of -F, such as photo=@cat.jpg;type=image/jpeg. */
const readFormPart = (text: string, literal: boolean): FormPart | undefined => {
  const at = text.indexOf("=");
  if (at < 1) return undefined;
  const name = text.slice(0, at);
  const value = text.slice(at + 1);
  if (literal) return { name, value };
  if (value.startsWith('"') && value.endsWith('"') && value.length > 1)
    return { name, value: value.slice(1, -1).replace(/\\(["\\])/g, "$1") };
  const [main, ...options] = value.split(
    /;(?=\s*(?:type|filename|headers|encoder)=)/,
  );
  /** Finds an option after the value, such as type. */
  const option = (key: string) =>
    options
      .map((item) => item.trim())
      .find((item) => item.startsWith(`${key}=`))
      ?.slice(key.length + 1)
      .replace(/^"|"$/g, "");
  const type = option("type");
  const filename = option("filename");
  const extras = { ...(type && { type }), ...(filename && { filename }) };
  return main.startsWith("@")
    ? { name, file: main.slice(1).replace(/^"|"$/g, ""), ...extras }
    : { name, value: main, ...extras };
};

/** Reads a curl command, in the form used by any shell, into a request. */
export const parseCurl = (input: string): Result<ParsedCurl> => {
  const split = splitCommand(input.trim().replace(/^[$>]\s+/, ""));
  if (!split.ok) return split;
  const words = [...split.value];
  // Skips variables and sudo before the command.
  while (words.length && (/^\w+=/.test(words[0]) || words[0] === "sudo"))
    words.shift();
  if (!/(?:^|[\\/])curl(?:\.exe)?$/i.test(words[0] ?? ""))
    return failure("This doesn't start with curl. Paste the whole command.");

  const notes: string[] = [];
  const urls: string[] = [];
  const headers: [string, string][] = [];
  const removed = new Set<string>();
  const data: string[] = [];
  const parts: FormPart[] = [];
  const request: HttpRequest = { method: "", url: "", headers };
  let file: string | undefined;
  let upload: string | undefined;
  let [head, get, json] = [false, false, false];
  /** Adds a header unless -H already set it. */
  const addDefault = (name: string, value: string) => {
    if (
      getHeader(headers, name) === undefined &&
      !removed.has(name.toLowerCase())
    )
      headers.push([name, value]);
  };
  const defaults: [string, string][] = [];
  /** Remembers a header set by an option of its own; the last one counts, as in curl. */
  const setDefault = (name: string, value: string) => {
    const before = defaults.find(([key]) => key === name);
    if (before) before[1] = value;
    else defaults.push([name, value]);
  };
  const cookies: string[] = [];

  /** Applies one option; returns whether it used the value it was offered. */
  const apply = (name: string, value: string | undefined): boolean => {
    const text = value ?? "";
    switch (name) {
      case "url":
        urls.push(text);
        return true;
      case "request":
        request.method = text;
        return true;
      case "header": {
        const [, key, sign, rest] =
          /^([^:;]+)([:;])([\s\S]*)$/.exec(text) ?? [];
        if (text.startsWith("@"))
          notes.push(`Headers in the file ${text.slice(1)} aren't included.`);
        else if (!key)
          notes.push(`"${text}" isn't a header, so it is left out.`);
        else if (sign === ";" && !rest.trim()) headers.push([key.trim(), ""]);
        else if (!rest.trim()) removed.add(key.trim().toLowerCase());
        else headers.push([key.trim(), rest.trim()]);
        return true;
      }
      case "data":
      case "data-ascii":
      case "data-binary":
      case "json":
        json ||= name === "json";
        if (text.startsWith("@")) file = text.slice(1);
        else data.push(text);
        return true;
      case "data-raw":
        data.push(text);
        return true;
      case "data-urlencode": {
        const [, key, sign, rest] =
          /^([^=@]*)([=@])([\s\S]*)$/.exec(text) ?? [];
        if (sign === "@")
          notes.push(`The contents of ${rest} aren't included in the data.`);
        else if (sign) data.push((key ? `${key}=` : "") + encodeValue(rest));
        else data.push(encodeValue(text));
        return true;
      }
      case "form":
      case "form-string": {
        const part = readFormPart(text, name === "form-string");
        if (part) parts.push(part);
        else notes.push(`"${text}" isn't a form field, so it is left out.`);
        return true;
      }
      case "user": {
        const at = text.indexOf(":");
        request.auth = {
          user: at < 0 ? text : text.slice(0, at),
          password: at < 0 ? "" : text.slice(at + 1),
        };
        if (at < 0) notes.push("There is no password. curl would ask for it.");
        return true;
      }
      case "oauth2-bearer":
        setDefault("Authorization", `Bearer ${text}`);
        return true;
      case "cookie":
        if (text.includes("=")) {
          cookies.push(text);
          setDefault("Cookie", cookies.join("; "));
        } else notes.push(`Cookies in the file ${text} aren't included.`);
        return true;
      case "user-agent":
        setDefault("User-Agent", text);
        return true;
      case "referer":
        setDefault("Referer", text.replace(/;auto$/, ""));
        return true;
      case "range":
        setDefault("Range", `bytes=${text}`);
        return true;
      case "max-time":
        request.timeout = Number(text) || undefined;
        return true;
      case "proxy":
        request.proxy = text;
        return true;
      case "upload-file":
        upload = text;
        return true;
      case "head":
        head = true;
        return false;
      case "get":
        get = true;
        return false;
      case "location":
      case "location-trusted":
        request.follow = true;
        return false;
      case "insecure":
        request.insecure = true;
        return false;
    }
    if (IGNORED_WITH_VALUE.has(name)) return true;
    const flag = name.length > 1 ? `--${name}` : `-${name}`;
    if (UNSUPPORTED_WITH_VALUE.has(name)) {
      notes.push(`${flag} isn't carried over.`);
      return true;
    }
    if (UNSUPPORTED.has(name)) notes.push(`${flag} isn't carried over.`);
    return false;
  };

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    if (word === "--next" || word === "-:") {
      notes.push("Only the first request, before --next, is used.");
      break;
    }
    if (word.startsWith("--")) {
      if (apply(word.slice(2), words[i + 1])) i += 1;
    } else if (/^-./.test(word)) {
      // Short options can be joined, and the last one may hold its value: -sXPOST.
      for (let at = 1; at < word.length; at++) {
        const rest = word.slice(at + 1);
        const name = SHORT[word[at]] ?? word[at];
        if (!apply(name, rest || words[i + 1])) continue;
        if (!rest) i += 1;
        break;
      }
    } else urls.push(word);
  }
  if (!urls.length) return failure("There is no address in this command.");
  if (urls.length > 1)
    notes.push(
      `There are ${urls.length} addresses. Only the first one is used.`,
    );

  let url = urls[0];
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(url)) url = `http://${url}`;
  const login = /^([a-z][a-z\d+.-]*:\/\/)([^/?#@]*)@/i.exec(url);
  if (login) {
    url = login[1] + url.slice(login[0].length);
    const [user, ...password] = login[2].split(":");
    request.auth ??= {
      user: decodeSafely(user),
      password: decodeSafely(password.join(":")),
    };
  }
  let body: RequestBody | undefined;
  // --json joins its pieces directly, -d joins them with &.
  const text = data.join(json ? "" : "&");
  if (parts.length) body = { type: "form", parts };
  else if (upload !== undefined) body = { type: "file", path: upload };
  else if (file !== undefined) {
    body = { type: "file", path: file };
    if (data.length)
      notes.push(
        "Data from a file and typed data can't be mixed here. Only the file is used.",
      );
  } else if (data.length && !get) body = { type: "text", text };
  if (get && data.length) {
    const [address, hash] = url.split(/(?=#)/);
    url = `${address}${address.includes("?") ? "&" : "?"}${text}${hash ?? ""}`;
  }
  for (const [name, value] of defaults) addDefault(name, value);
  if (json) {
    addDefault("Content-Type", "application/json");
    addDefault("Accept", "application/json");
  } else if (body && body.type !== "form" && upload === undefined)
    addDefault("Content-Type", "application/x-www-form-urlencoded");
  request.url = url;
  request.body = body;
  request.method ||= head
    ? "HEAD"
    : upload !== undefined
      ? "PUT"
      : body
        ? "POST"
        : "GET";
  request.method = request.method.toUpperCase();
  return success({ request, notes: [...new Set(notes)] });
};

/** Decodes percent codes, or returns the text unchanged when they are malformed. */
const decodeSafely = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

export type CurlOptions = {
  shell: Shell;
  /** One option per line. */
  multiline: boolean;
  /** Options that don't belong to the request, such as -i. */
  extra?: string[];
};

/** Writes one form field as the value of -F, or of --form-string when -F would misread it. */
const writePart = (part: FormPart): [string, string] => {
  const type = part.type ? `;type=${part.type}` : "";
  if (part.file !== undefined) {
    const path = /[;,"]/.test(part.file)
      ? `"${part.file.replace(/["\\]/g, "\\$&")}"`
      : part.file;
    const filename = part.filename ? `;filename=${part.filename}` : "";
    return ["-F", `${part.name}=@${path}${type}${filename}`];
  }
  const value = part.value ?? "";
  return !type && /^[@<"]|;/.test(value)
    ? ["--form-string", `${part.name}=${value}`]
    : ["-F", `${part.name}=${value}${type}`];
};

/** Writes a request as a curl command for a shell. */
export const writeCurl = (
  request: HttpRequest,
  { shell, multiline, extra = [] }: CurlOptions,
): string => {
  const { method, url, headers, body, auth } = request;
  const lines: string[][] = [];
  const natural = body ? "POST" : "GET";
  if (method === "HEAD" && !body) lines.push(["-I"]);
  else if (method !== natural) lines.push(["-X", method]);
  // curl would read brackets in an address as a pattern.
  if (/[[\]{}]/.test(url)) lines.push(["-g"]);
  if (request.follow) lines.push(["-L"]);
  if (request.insecure) lines.push(["-k"]);
  if (request.timeout) lines.push(["-m", String(request.timeout)]);
  if (request.proxy) lines.push(["-x", request.proxy]);
  if (auth) lines.push(["-u", `${auth.user}:${auth.password}`]);
  for (const [name, value] of headers)
    lines.push(["-H", value ? `${name}: ${value}` : `${name};`]);
  // Without this, curl would label the data as a web form.
  if (
    body &&
    body.type !== "form" &&
    getHeader(headers, "Content-Type") === undefined
  )
    lines.push(["-H", "Content-Type:"]);
  if (body?.type === "text") lines.push(["--data-raw", body.text]);
  if (body?.type === "file") lines.push(["--data-binary", `@${body.path}`]);
  if (body?.type === "form") lines.push(...body.parts.map(writePart));
  for (const option of extra) lines.push(option.split(" "));
  // In Windows PowerShell, plain curl is another command.
  const command = shell === "bash" ? "curl" : "curl.exe";
  return [
    `${command} ${quoteWord(url, shell)}`,
    ...lines.map(([option, value]) =>
      value === undefined ? option : `${option} ${quoteWord(value, shell)}`,
    ),
  ].join(multiline ? LINE_BREAK[shell] : " ");
};
