import { parseCsv } from "@/tools/data/_table/csv";
import { failure, success, type Result } from "@/tools/developer/_kit/result";

import type { StrengthLevel } from "../_kit/guess-time";

export type Login = {
  /** The website or app, e.g. "example.co.in". */
  site: string;
  username: string;
  password: string;
  /** True when the saved address starts with http://. */
  insecure: boolean;
};

export type LoginFile = { logins: Login[]; skipped: number };

/** Column names used by browsers and password managers, without spaces and marks. */
const COLUMNS = {
  password: ["password", "loginpassword", "pass", "passwd"],
  url: [
    "url",
    "loginuri",
    "website",
    "websiteurl",
    "loginurl",
    "web",
    "uri",
    "urls",
  ],
  username: [
    "username",
    "loginusername",
    "login",
    "user",
    "email",
    "accountname",
  ],
  name: ["name", "title", "account", "itemname", "hostname"],
} as const;

/** Endings such as .co.in under which people register names, so the part before them counts. */
const SHARED_ENDING =
  /\.(?:(?:co|com|net|org|gov|nic|ac|edu|res|gen|firm|ind|bank|mil)\.[a-z]{2})$/;

/** Shortens a host name to the part one company owns, e.g. "accounts.google.com" → "google.com". */
export const siteOf = (host: string): string => {
  const clean = host.toLowerCase().replace(/\.$/, "");
  if (/^[\d.]+$/.test(clean) || clean.includes(":")) return clean;
  const parts = clean.split(".");
  return parts.slice(SHARED_ENDING.test(clean) ? -3 : -2).join(".");
};

/** Reads the website from a saved address, or from the entry's name when there is no address. */
const readSite = (url: string, name: string): string => {
  const address = url.trim();
  // Android apps are saved as android://<key>@com.example.app/
  const app = /^android(?:app)?:\/\/(?:[^@/]*@)?([\w.]+)/i.exec(address);
  if (app) return app[1];
  try {
    const { hostname } = new URL(
      /^[a-z][\w+.-]*:\/\//i.test(address) ? address : `https://${address}`,
    );
    if (hostname) return siteOf(hostname);
  } catch {
    // Not an address; the name is the next best thing.
  }
  return name.trim() || address || "Unnamed entry";
};

/** Reads a password export from any common browser or password manager. */
export const readLogins = (text: string): Result<LoginFile> => {
  const { rows } = parseCsv(text);
  const [header, ...body] = rows;
  if (!header) return failure("This file is empty.");
  const names = header.map((cell) => cell.toLowerCase().replace(/[^a-z]/g, ""));
  /** Finds a column by the first of its known names. */
  const find = (known: readonly string[]) =>
    known.map((name) => names.indexOf(name)).find((index) => index >= 0) ?? -1;
  const at = {
    password: find(COLUMNS.password),
    url: find(COLUMNS.url),
    username: find(COLUMNS.username),
    name: find(COLUMNS.name),
  };
  if (at.password < 0)
    return failure(
      "There is no password column in this file. Choose the CSV file that your browser or password manager exported.",
    );
  const logins = body.flatMap((row): Login[] => {
    const password = row[at.password] ?? "";
    const url = row[at.url] ?? "";
    return password
      ? [
          {
            site: readSite(url, row[at.name] ?? ""),
            username: row[at.username] ?? "",
            password,
            insecure: /^http:\/\/(?!localhost|127\.|192\.168\.|10\.)/i.test(
              url.trim(),
            ),
          },
        ]
      : [];
  });
  return success({ logins, skipped: body.length - logins.length });
};

/** Groups items by a key, keeping their order. */
const groupBy = <T>(items: readonly T[], keyOf: (item: T) => string): T[][] => {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return [...groups.values()];
};

/** Counts the different values of a field. */
const distinct = (logins: readonly Login[], field: "site" | "password") =>
  new Set(logins.map((login) => login[field])).size;

/** Finds passwords used on more than one website, the most used first. */
export const findReused = (logins: readonly Login[]): Login[][] =>
  groupBy(logins, ({ password }) => password)
    .filter((group) => distinct(group, "site") > 1)
    .sort((a, b) => b.length - a.length);

const LOOK_ALIKES: Readonly<Record<string, string>> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
};

/** Returns the word a password is built on, without its ending, capitals and swapped letters. */
export const stemOf = (password: string): string =>
  password
    .toLowerCase()
    .replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "")
    .replace(/[0134570@$!]/g, (char) => LOOK_ALIKES[char] ?? char);

/** Finds different passwords built on the same word, such as Bruno@1 and bruno2024. */
export const findSimilar = (logins: readonly Login[]): Login[][] =>
  groupBy(
    logins.filter(({ password }) => stemOf(password).length >= 4),
    ({ password }) => stemOf(password),
  )
    .filter((group) => distinct(group, "password") > 1)
    .sort((a, b) => b.length - a.length);

/** Lists logins whose password is weaker than "Strong", weakest first. */
export const findWeak = (
  logins: readonly Login[],
  levels: ReadonlyMap<string, StrengthLevel>,
): Login[] =>
  logins
    .filter(({ password }) => (levels.get(password) ?? 4) < 3)
    .sort((a, b) => levels.get(a.password)! - levels.get(b.password)!);

export type Findings = {
  reused: Login[][];
  similar: Login[][];
  weak: Login[];
  insecure: Login[];
};

/** Lists the accounts to change and why, worst first, without any passwords in it. */
export const writeTodo = ({
  reused,
  similar,
  weak,
  insecure,
}: Findings): string[][] => {
  const reasons = new Map<Login, string[]>();
  /** Notes a reason beside a login. */
  const note = (logins: readonly Login[], reason: string) =>
    logins.forEach((login) =>
      reasons.set(login, [...(reasons.get(login) ?? []), reason]),
    );
  note(weak, "Weak password");
  note(reused.flat(), "Used on several websites");
  note(similar.flat(), "Similar to another password");
  note(insecure, "Saved with an http:// address");
  return [
    ["Website", "Username", "Why"],
    ...[...reasons]
      .sort(([, a], [, b]) => b.length - a.length)
      .map(([{ site, username }, why]) => [site, username, why.join("; ")]),
  ];
};

/** Made-up export to try the tool with. */
export const SAMPLE = `name,url,username,password,note
mail.example.com,https://mail.example.com/login,asha@example.com,Bruno@123,
shop.example.net,https://shop.example.net/,asha@example.com,Bruno@123,
bank.example.org,https://bank.example.org/,asha,h7#Vq2!mZx9$Lw4t,
forum.example.edu,http://forum.example.edu/,asha_p,bruno2024,
video.example.info,https://video.example.info/,asha@example.com,qwerty123,
photos.example.biz,https://photos.example.biz/,asha@example.com,Br0no!,
`;
