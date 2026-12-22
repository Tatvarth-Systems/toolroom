import { failure, success, type Result } from "@/tools/developer/_kit/result";

import type { HashSettings } from "../_kit/password-hash-types";

export type Login = { id: number; user: string; password: string };
export type Format = "bcrypt" | "sha512crypt" | "apr1";

/** Settings behind each format. Apache writes bcrypt hashes with $2y$. */
export const SETTINGS: Record<Format, HashSettings> = {
  bcrypt: { method: "bcrypt", cost: 10, version: "2y" },
  sha512crypt: { method: "sha512crypt" },
  apr1: { method: "apr1" },
};

/** Longest user name that Apache accepts, in bytes. */
const MOST_USER_BYTES = 255;

/** Says what is wrong with a user name, or nothing when it is fine. */
export const userProblem = (user: string): string | undefined => {
  if (user.includes(":"))
    return "A user name can't contain a colon, because the file uses it as the separator.";
  if (/[\r\n\t]/.test(user) || user !== user.trim())
    return "Remove the spaces around the user name.";
  if (user.startsWith("#"))
    return "A user name can't start with #, because the line would be a comment.";
  return new TextEncoder().encode(user).length > MOST_USER_BYTES
    ? "Apache accepts at most 255 bytes for a user name."
    : undefined;
};

/** Picks the logins that are filled in and checks them. */
export const readLogins = (logins: readonly Login[]): Result<Login[]> => {
  const filled = logins.filter(({ user, password }) => user || password);
  if (!filled.length) return failure("Add a user name and a password.");
  const seen = new Set<string>();
  for (const { user, password } of filled) {
    const problem = userProblem(user);
    if (problem) return failure(problem);
    if (!user) return failure("One of the passwords has no user name.");
    if (!password) return failure(`Set a password for ${user}.`);
    if (seen.has(user)) return failure(`${user} is listed twice.`);
    seen.add(user);
  }
  return success(filled);
};

/** Adds new entries to an existing file, replacing the lines of users that are in both. */
export const mergeFile = (
  existing: string,
  entries: readonly { user: string; hash: string }[],
): string => {
  const left = new Map(entries.map(({ user, hash }) => [user, hash]));
  const kept = existing
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) => {
      const user = line.slice(0, Math.max(0, line.indexOf(":")));
      const hash = left.get(user);
      if (!hash) return line;
      left.delete(user);
      return `${user}:${hash}`;
    });
  return [
    ...kept,
    ...[...left].map(([user, hash]) => `${user}:${hash}`),
    "",
  ].join("\n");
};

export type Server = "apache" | "nginx";

/** Quotes a value for a server's configuration file. */
const quote = (text: string): string =>
  `"${text.replace(/[\r\n]/g, " ").replace(/["\\]/g, "\\$&")}"`;

/** Writes the lines that make a server ask for a password. */
export const writeConfig = (
  server: Server,
  path: string,
  realm: string,
): string =>
  server === "apache"
    ? [
        "AuthType Basic",
        `AuthName ${quote(realm)}`,
        "AuthBasicProvider file",
        `AuthUserFile ${quote(path)}`,
        "Require valid-user",
      ].join("\n")
    : [
        "location / {",
        // nginx reads $ as the start of a variable and has no way to escape it.
        `    auth_basic           ${quote(realm.replaceAll("$", ""))};`,
        `    auth_basic_user_file ${/[\s;"'{}\\]/.test(path) ? quote(path) : path};`,
        "}",
      ].join("\n");
