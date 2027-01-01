import { toBase64, utf8Encode } from "../_kit/bytes";
import {
  getHeader,
  type FormPart,
  type HttpRequest,
} from "../_kit/http-request";
import { findSecrets, isSensitiveName } from "../_kit/secrets";

export const TARGETS = [
  { value: "fetch", label: "JavaScript fetch", extension: "js" },
  { value: "node", label: "Node.js fetch", extension: "mjs" },
  { value: "axios", label: "Axios", extension: "mjs" },
  { value: "python", label: "Python Requests", extension: "py" },
  { value: "go", label: "Go", extension: "go" },
  { value: "php", label: "PHP cURL", extension: "php" },
] as const;
export type Target = (typeof TARGETS)[number]["value"];

export type Code = { code: string; notes: string[] };

/** Headers that browsers set themselves and don't let a script change. */
const FORBIDDEN =
  /^(?:accept-charset|accept-encoding|access-control-request-.*|connection|content-length|cookie2?|date|dnt|expect|host|keep-alive|origin|proxy-.*|referer|sec-.*|te|trailer|transfer-encoding|upgrade|via)$/i;

/** Writes text as a string that JavaScript, Python and Go all read the same way. */
const text = (value: string): string =>
  JSON.stringify(value).replace(
    /[\u007f\u2028\u2029]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );

/** Writes text as a PHP string. */
const phpText = (value: string): string =>
  `'${value.replace(/['\\]/g, "\\$&")}'`;

/** Indents every line after the first. */
const indentRest = (code: string, spaces: number): string =>
  code.replace(/\n/g, `\n${" ".repeat(spaces)}`);

/** Writes a JSON value as a literal; Python has its own words for true, false and null. */
const literal = (value: unknown, python: boolean): string => {
  const words: Record<string, string> = python
    ? { true: "True", false: "False", null: "None" }
    : {};
  /** Writes one level. */
  const write = (item: unknown, depth: number): string => {
    const pad = "  ".repeat(depth + 1).repeat(python ? 2 : 1);
    const end = "  ".repeat(depth).repeat(python ? 2 : 1);
    if (typeof item === "string") return text(item);
    if (typeof item !== "object" || item === null)
      return words[String(item)] ?? String(item);
    const list = Array.isArray(item);
    const lines = list
      ? item.map((child) => write(child, depth + 1))
      : Object.entries(item).map(
          ([key, child]) =>
            `${python || !/^[A-Za-z_$][\w$]*$/.test(key) ? text(key) : key}: ${write(child, depth + 1)}`,
        );
    if (!lines.length) return list ? "[]" : "{}";
    return `${list ? "[" : "{"}\n${lines.map((line) => `${pad}${line},\n`).join("")}${end}${list ? "]" : "}"}`;
  };
  return write(value, 0);
};

/** Reads a JSON body, but only when writing it again would send exactly the same data. */
const jsonBody = ({ headers, body }: HttpRequest): unknown => {
  if (body?.type !== "text") return undefined;
  if (
    !/^application\/(?:[\w.-]+\+)?json\b/i.test(
      getHeader(headers, "Content-Type") ?? "",
    )
  )
    return undefined;
  try {
    const value: unknown = JSON.parse(body.text);
    const compact = body.text.replace(/("(?:\\.|[^"\\])*")|\s+/g, "$1");
    // Large numbers, repeated keys and __proto__ don't survive as an object.
    return typeof value === "object" &&
      value !== null &&
      !/"__proto__"/.test(compact) &&
      JSON.stringify(value) ===
        compact.replace(/\\\/|\\u[\da-f]{4}/gi, (code) =>
          JSON.stringify(JSON.parse(`"${code}"`)).slice(1, -1),
        )
      ? value
      : undefined;
  } catch {
    return undefined;
  }
};

/** Returns headers without the given ones. */
const without = (request: HttpRequest, ...names: string[]) =>
  request.headers.filter(
    ([name]) =>
      !names.some((item) => item.toLowerCase() === name.toLowerCase()),
  );

/** Returns the headers to write; the boundary of a form is made by the library, so its type is left out. */
const usedHeaders = (request: HttpRequest) =>
  request.body?.type === "form"
    ? without(request, "Content-Type")
    : request.headers;

/** Returns the last part of a path. */
const baseName = (path: string): string => path.split(/[\\/]/).at(-1) || path;

/** Joins headers of the same name, which an object can't hold twice. */
const mergeHeaders = (
  headers: readonly [string, string][],
): [string, string][] => {
  const merged = new Map<string, [string, string]>();
  for (const [name, value] of headers) {
    const key = name.toLowerCase();
    const before = merged.get(key);
    const separator = key === "cookie" ? "; " : ", ";
    merged.set(key, [
      before?.[0] ?? name,
      before ? `${before[1]}${separator}${value}` : value,
    ]);
  }
  return [...merged.values()];
};

/** Writes headers as an object or a dictionary, indented to sit inside a call. */
const headerObject = (
  headers: readonly [string, string][],
  pad: string,
): string =>
  `{\n${mergeHeaders(headers)
    .map(([name, value]) => `${pad}  ${text(name)}: ${text(value)},\n`)
    .join("")}${pad}}`;

/** Writes the login as a header, for libraries without their own option. */
const withLogin = (
  request: HttpRequest,
  headers: [string, string][],
): [string, string][] =>
  request.auth && getHeader(headers, "Authorization") === undefined
    ? [
        ...headers,
        [
          "Authorization",
          `Basic ${toBase64(utf8Encode(`${request.auth.user}:${request.auth.password}`))}`,
        ],
      ]
    : headers;

/** Notes about connection settings a target can't express. */
const connectionNotes = (request: HttpRequest, where: string): string[] => [
  ...(request.insecure ? [`-k isn't possible in ${where}.`] : []),
  ...(request.proxy ? [`The proxy isn't carried over to ${where}.`] : []),
];

/** Writes the Node.js call that opens a file, with its type when it is known. */
const openBlob = (path: string, type?: string): string =>
  `await openAsBlob(${text(path)}${type ? `, { type: ${text(type)} }` : ""})`;

/** Notes for JavaScript about header values that can't be sent as they are. */
const headerNotes = (headers: readonly [string, string][]): string[] =>
  headers
    .filter(([, value]) => /[^\x00-\xff]/.test(value))
    .map(
      ([name]) =>
        `${name} has letters that JavaScript can't put into a header. Encode the value first.`,
    );

/** Writes fetch for the browser or for Node.js. */
const writeFetch = (request: HttpRequest, node: boolean): Code => {
  const { method, url, body, timeout } = request;
  const notes = connectionNotes(request, "fetch");
  let headers = withLogin(request, usedHeaders(request));
  let credentials = false;
  if (!node) {
    const blocked = headers.filter(([name]) => FORBIDDEN.test(name));
    credentials = blocked.some(([name]) => /^cookie$/i.test(name));
    if (blocked.length)
      notes.push(
        `Browsers don't let scripts set ${blocked.map(([name]) => name).join(", ")}, so that is left out.`,
      );
    if (credentials)
      notes.push(
        'credentials: "include" sends the cookies the browser already has for that website.',
      );
    headers = headers.filter(([name]) => !FORBIDDEN.test(name));
  }
  notes.push(...headerNotes(headers));
  const imports: string[] = [];
  const setup: string[] = [];
  const options: string[] = [];
  if (method !== "GET") options.push(`method: ${text(method)},`);
  if (headers.length) options.push(`headers: ${headerObject(headers, "  ")},`);
  if (credentials) options.push('credentials: "include",');
  /** Writes the file for this place. */
  const file = (path: string, type?: string) => {
    if (!node) return "file";
    imports.push('import { openAsBlob } from "node:fs";');
    return openBlob(path, type);
  };
  const needsPicker =
    !node &&
    (body?.type === "file" ||
      (body?.type === "form" &&
        body.parts.some((part) => part.file !== undefined)));
  if (needsPicker)
    setup.push(
      "// A page can only send a file that the visitor has chosen.",
      "const file = document.querySelector('input[type=\"file\"]').files[0];",
    );
  if (body?.type === "text") {
    const json = jsonBody(request);
    options.push(
      json === undefined
        ? `body: ${text(body.text)},`
        : `body: JSON.stringify(${indentRest(literal(json, false), 2)}),`,
    );
  } else if (body?.type === "file") options.push(`body: ${file(body.path)},`);
  else if (body) {
    setup.push(...writeFormData(body.parts, file));
    options.push("body: form,");
  }
  if (timeout)
    options.push(`signal: AbortSignal.timeout(${Math.round(timeout * 1000)}),`);
  if (body && /^(?:GET|HEAD)$/.test(method))
    notes.push(`fetch refuses to send a body with ${method}.`);
  const call = options.length
    ? `fetch(${text(url)}, {\n${options.map((line) => `  ${line}\n`).join("")}})`
    : `fetch(${text(url)})`;
  const code = [
    ...new Set(imports),
    ...(imports.length ? [""] : []),
    ...setup,
    ...(setup.length ? [""] : []),
    `const response = await ${call};`,
    "",
    "if (!response.ok) throw new Error(`Request failed: ${response.status}`);",
    method === "HEAD"
      ? "console.log(Object.fromEntries(response.headers));"
      : "console.log(await response.text());",
  ].join("\n");
  return { code: `${code}\n`, notes };
};

/** Writes the lines that fill a FormData object. */
const writeFormData = (
  parts: readonly FormPart[],
  file: (path: string, type?: string) => string,
): string[] => [
  "const form = new FormData();",
  ...parts.map((part) =>
    part.file === undefined
      ? `form.append(${text(part.name)}, ${text(part.value ?? "")});`
      : `form.append(${text(part.name)}, ${file(part.file, part.type)}, ${text(part.filename ?? baseName(part.file))});`,
  ),
];

/** Writes Axios for Node.js. */
const writeAxios = (request: HttpRequest): Code => {
  const { method, url, body, auth, timeout, insecure } = request;
  const notes = connectionNotes({ ...request, insecure: false }, "this code");
  const headers = usedHeaders(request);
  notes.push(...headerNotes(headers));
  const imports = ['import axios from "axios";'];
  const setup: string[] = [];
  const options = [
    `method: ${text(method.toLowerCase())},`,
    `url: ${text(url)},`,
  ];
  if (headers.length) options.push(`headers: ${headerObject(headers, "  ")},`);
  if (auth)
    options.push(
      `auth: { username: ${text(auth.user)}, password: ${text(auth.password)} },`,
    );
  if (body?.type === "text") {
    const json = jsonBody(request);
    options.push(
      `data: ${json === undefined ? text(body.text) : indentRest(literal(json, false), 2)},`,
    );
  } else if (body?.type === "file") {
    imports.push('import { readFile } from "node:fs/promises";');
    options.push(`data: await readFile(${text(body.path)}),`);
  } else if (body) {
    if (body.parts.some((part) => part.file !== undefined))
      imports.push('import { openAsBlob } from "node:fs";');
    setup.push(...writeFormData(body.parts, openBlob), "");
    options.push("data: form,");
  }
  if (timeout) options.push(`timeout: ${Math.round(timeout * 1000)},`);
  if (insecure) {
    imports.push('import https from "node:https";');
    options.push("httpsAgent: new https.Agent({ rejectUnauthorized: false }),");
  }
  return {
    code: `${[...imports, "", ...setup].join("\n")}
const response = await axios({
${options.map((line) => `  ${line}`).join("\n")}
});

console.log(response.${method === "HEAD" ? "headers" : "data"});
`,
    notes,
  };
};

/** Writes a Python string; letters outside ASCII are encoded, because Requests can't always do that itself. */
const pythonText = (value: string): string =>
  `${text(value)}${/[^\x00-\x7f]/.test(value) ? ".encode()" : ""}`;

/** Writes Python with the Requests library. */
const writePython = (request: HttpRequest): Code => {
  const { method, url, body, auth, timeout, insecure, proxy, follow } = request;
  const json = jsonBody(request);
  let headers = usedHeaders(request);
  // json= sets this header by itself.
  if (
    json !== undefined &&
    /^application\/json$/i.test(getHeader(headers, "Content-Type") ?? "")
  )
    headers = without(request, "Content-Type");
  const args = [`${text(url)},`];
  if (headers.length) args.push(`headers=${pythonHeaders(headers)},`);
  if (auth)
    args.push(`auth=(${pythonText(auth.user)}, ${pythonText(auth.password)}),`);
  if (body?.type === "text")
    args.push(
      json === undefined
        ? `data=${pythonText(body.text)},`
        : `json=${indentRest(literal(json, true), 4)},`,
    );
  if (body?.type === "file") args.push(`data=open(${text(body.path)}, "rb"),`);
  if (body?.type === "form")
    args.push(
      `files=[\n${body.parts
        .map((part) => {
          const name =
            part.file === undefined
              ? "None"
              : text(part.filename ?? baseName(part.file));
          const value =
            part.file === undefined
              ? text(part.value ?? "")
              : `open(${text(part.file)}, "rb")`;
          return `        (${text(part.name)}, (${name}, ${value}${part.type ? `, ${text(part.type)}` : ""})),\n`;
        })
        .join("")}    ],`,
    );
  if (method === "HEAD" && follow) args.push("allow_redirects=True,");
  if (proxy) {
    const address = text(/:\/\//.test(proxy) ? proxy : `http://${proxy}`);
    args.push(`proxies={"http": ${address}, "https": ${address}},`);
  }
  if (insecure) args.push("verify=False,");
  args.push(`timeout=${timeout ?? 30},`);
  const known = /^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/.test(method);
  if (!known) args.unshift(`${text(method)},`);
  return {
    code: `import requests

response = requests.${known ? method.toLowerCase() : "request"}(
${args.map((line) => `    ${line}`).join("\n")}
)

response.raise_for_status()
print(response.${method === "HEAD" ? "headers" : "text"})
`,
    notes: [],
  };
};

/** Writes headers as a Python dictionary inside a call. */
const pythonHeaders = (headers: readonly [string, string][]): string =>
  `{\n${mergeHeaders(headers)
    .map(([name, value]) => `        ${text(name)}: ${pythonText(value)},\n`)
    .join("")}    }`;

/** Writes Go with its standard library. */
const writeGo = (request: HttpRequest): Code => {
  const { method, url, body, auth, timeout, insecure, proxy } = request;
  const imports = new Set(["fmt", "io", "log", "net/http"]);
  const setup: string[] = [];
  const notes: string[] = [];
  const check = "\tif err != nil {\n\t\tlog.Fatal(err)\n\t}";
  let reader = "nil";
  if (body?.type === "text") {
    imports.add("strings");
    const raw = !body.text.includes("`") && !body.text.includes("\r");
    setup.push(
      `\tbody := strings.NewReader(${raw && body.text.includes('"') ? `\`${body.text}\`` : text(body.text)})`,
    );
    reader = "body";
  } else if (body?.type === "file") {
    imports.add("os");
    setup.push(
      `\tbody, err := os.Open(${text(body.path)})`,
      check,
      "\tdefer body.Close()",
    );
    reader = "body";
  } else if (body) {
    imports.add("bytes").add("mime/multipart");
    setup.push(
      "\tvar body bytes.Buffer",
      "\tform := multipart.NewWriter(&body)",
    );
    for (const part of body.parts) {
      if (part.file === undefined) {
        setup.push(
          `\tform.WriteField(${text(part.name)}, ${text(part.value ?? "")})`,
        );
        continue;
      }
      imports.add("os");
      setup.push(
        `\tif err := addFile(form, ${text(part.name)}, ${text(part.file)}, ${text(part.filename ?? baseName(part.file))}); err != nil {\n\t\tlog.Fatal(err)\n\t}`,
      );
    }
    setup.push("\tform.Close()");
    reader = "&body";
    if (body.parts.some((part) => part.type))
      notes.push("Go sends form files as application/octet-stream here.");
  }
  const headers = usedHeaders(request).map(([name, value]) =>
    /^host$/i.test(name)
      ? `\treq.Host = ${text(value)}`
      : `\treq.Header.Add(${text(name)}, ${text(value)})`,
  );
  if (body?.type === "form")
    headers.push(
      '\treq.Header.Set("Content-Type", form.FormDataContentType())',
    );
  if (auth)
    headers.push(
      `\treq.SetBasicAuth(${text(auth.user)}, ${text(auth.password)})`,
    );
  const transport: string[] = [];
  if (insecure) {
    imports.add("crypto/tls");
    transport.push("TLSClientConfig: &tls.Config{InsecureSkipVerify: true},");
  }
  if (proxy) {
    imports.add("net/url");
    setup.push(
      `\tproxy, err := url.Parse(${text(/:\/\//.test(proxy) ? proxy : `http://${proxy}`)})`,
      check,
    );
    transport.push("Proxy: http.ProxyURL(proxy),");
  }
  const settings: string[] = [];
  if (timeout) {
    imports.add("time");
    settings.push(`Timeout: ${Math.round(timeout * 1000)} * time.Millisecond,`);
  }
  if (transport.length)
    settings.push(
      `Transport: &http.Transport{\n${transport.map((line) => `\t\t\t${line}\n`).join("")}\t\t},`,
    );
  const client = settings.length
    ? `\tclient := &http.Client{\n${settings.map((line) => `\t\t${line}\n`).join("")}\t}`
    : "\tclient := http.DefaultClient";
  const helper = setup.some((line) => line.includes("addFile("))
    ? `
// addFile adds a file to the form.
func addFile(form *multipart.Writer, field, path, name string) error {
	file, err := os.Open(path)
	if err != nil {
		return err
	}
	defer file.Close()
	part, err := form.CreateFormFile(field, name)
	if err != nil {
		return err
	}
	_, err = io.Copy(part, file)
	return err
}
`
    : "";
  return {
    code: `package main

import (
${[...imports]
  .sort()
  .map((name) => `\t"${name}"`)
  .join("\n")}
)

func main() {
${[...setup, `\treq, err := http.NewRequest(${text(method)}, ${text(url)}, ${reader})`, check, ...headers, "", client, "\tresp, err := client.Do(req)", check, "\tdefer resp.Body.Close()", "", "\tdata, err := io.ReadAll(resp.Body)", check, "\tfmt.Println(resp.Status)", "\tfmt.Println(string(data))"].join("\n")}
}
${helper}`,
    notes,
  };
};

/** Writes PHP with its cURL extension. */
const writePhp = (request: HttpRequest): Code => {
  const { method, url, body, auth, timeout, insecure, proxy, follow } = request;
  const headers = usedHeaders(request);
  const options: [string, string][] = [["CURLOPT_RETURNTRANSFER", "true"]];
  if (method === "HEAD") options.push(["CURLOPT_NOBODY", "true"]);
  else if (method !== "GET" || body)
    options.push(["CURLOPT_CUSTOMREQUEST", phpText(method)]);
  if (headers.length)
    options.push([
      "CURLOPT_HTTPHEADER",
      `[\n${headers
        .map(
          ([name, value]) =>
            `        ${phpText(value ? `${name}: ${value}` : `${name};`)},\n`,
        )
        .join("")}    ]`,
    ]);
  if (auth)
    options.push(["CURLOPT_USERPWD", phpText(`${auth.user}:${auth.password}`)]);
  if (body?.type === "text")
    options.push(["CURLOPT_POSTFIELDS", phpText(body.text)]);
  if (body?.type === "file")
    options.push([
      "CURLOPT_POSTFIELDS",
      `file_get_contents(${phpText(body.path)})`,
    ]);
  if (body?.type === "form")
    options.push([
      "CURLOPT_POSTFIELDS",
      `[\n${body.parts
        .map(
          (part) =>
            `        ${phpText(part.name)} => ${
              part.file === undefined
                ? phpText(part.value ?? "")
                : `new CURLFile(${phpText(part.file)}, ${part.type ? phpText(part.type) : "null"}, ${phpText(part.filename ?? baseName(part.file))})`
            },\n`,
        )
        .join("")}    ]`,
    ]);
  if (follow) options.push(["CURLOPT_FOLLOWLOCATION", "true"]);
  if (timeout)
    options.push(["CURLOPT_TIMEOUT_MS", String(Math.round(timeout * 1000))]);
  if (proxy) options.push(["CURLOPT_PROXY", phpText(proxy)]);
  if (insecure)
    options.push(
      ["CURLOPT_SSL_VERIFYPEER", "false"],
      ["CURLOPT_SSL_VERIFYHOST", "0"],
    );
  const names =
    body?.type === "form" ? body.parts.map((part) => part.name) : [];
  return {
    code: `<?php

$curl = curl_init(${phpText(url)});
curl_setopt_array($curl, [
${options.map(([name, value]) => `    ${name} => ${value},`).join("\n")}
]);

$response = curl_exec($curl);
if ($response === false) {
    throw new RuntimeException(curl_error($curl));
}

echo ${method === "HEAD" ? "curl_getinfo($curl, CURLINFO_RESPONSE_CODE)" : "$response"};
`,
    notes:
      new Set(names).size < names.length
        ? [
            "A PHP array can't hold a field name twice, so only the last one is sent.",
          ]
        : [],
  };
};

/** Writes a request as code for a language or library. */
export const writeCode = (request: HttpRequest, target: Target): Code => {
  switch (target) {
    case "fetch":
      return writeFetch(request, false);
    case "node":
      return writeFetch(request, true);
    case "axios":
      return writeAxios(request);
    case "python":
      return writePython(request);
    case "go":
      return writeGo(request);
    case "php":
      return writePhp(request);
  }
};

/** Names the parts of a request that hold logins or keys. */
export const listSecrets = ({
  headers,
  auth,
  url,
  body,
}: HttpRequest): string[] => {
  const query = [...new URLSearchParams(/\?([^#]*)/.exec(url)?.[1] ?? "")];
  const found = [
    ...headers
      .filter(([name, value]) => value && isSensitiveName(name))
      .map(([name]) => name),
    ...(auth?.password ? ["the password"] : []),
    ...query
      .filter(([name, value]) => value && isSensitiveName(name))
      .map(([name]) => `${name} in the address`),
    ...(body?.type === "text"
      ? findSecrets(body.text).map((name) => `a ${name} in the data`)
      : []),
  ];
  return [...new Set(found)];
};
