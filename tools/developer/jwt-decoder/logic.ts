import { readJsonText, writeJsonText } from "../_kit/json-text";
import type { JsonObject } from "../_kit/jwt";

export type TokenStatus = {
  state: "valid" | "expired" | "early" | "no-expiry";
  message: string;
};

export type ClaimRow = {
  name: string;
  value: string;
  /** What the claim means, when it is a well-known one. */
  meaning: string;
  /** Unix seconds, for claims that hold a time. */
  time?: number;
};

/** Registered and common claims, from RFC 7519 and OpenID Connect Core. */
const CLAIMS: Record<string, string> = {
  iss: "Issuer: who created the token",
  sub: "Subject: the user or account it is about",
  aud: "Audience: the service meant to accept it",
  exp: "Expires: it must be rejected after this",
  nbf: "Not before: it must be rejected until this",
  iat: "Issued at",
  jti: "Token ID, used to spot reuse",
  auth_time: "When the user last signed in",
  azp: "Client the token was issued to",
  client_id: "Client the token was issued to",
  scope: "Permissions granted",
  scp: "Permissions granted",
  roles: "Roles given to the user",
  groups: "Groups the user belongs to",
  nonce: "Ties the token to one sign-in request",
  at_hash: "Hash of the matching access token",
  acr: "How strongly the user was authenticated",
  amr: "Methods used to sign in",
  sid: "Session ID",
  name: "Full name",
  given_name: "First name",
  family_name: "Last name",
  preferred_username: "Username",
  email: "Email address",
  email_verified: "Whether the email address was confirmed",
  phone_number: "Phone number",
  picture: "Profile picture URL",
  locale: "Language and region",
  tid: "Tenant ID (Microsoft Entra)",
  oid: "User object ID (Microsoft Entra)",
};

const TIME_CLAIMS = new Set(["exp", "nbf", "iat", "auth_time"]);
/** Values this large are milliseconds: as seconds they would be past the year 5000. */
const MILLISECONDS_FROM = 1e11;

const UNITS = [
  ["day", 86_400],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
] as const;

/** Writes a length of time with its two largest units, e.g. "2 hours 5 minutes". */
export const formatDuration = (seconds: number): string => {
  let rest = Math.abs(Math.round(seconds));
  const parts: string[] = [];
  for (const [unit, size] of UNITS) {
    const count = Math.floor(rest / size);
    rest -= count * size;
    if (count) parts.push(`${count} ${unit}${count === 1 ? "" : "s"}`);
    if (parts.length === 2) break;
  }
  return parts.join(" ") || "0 seconds";
};

/** Reads a numeric time claim, or undefined when it is missing or not a number. */
const readTime = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

/** Works out from exp and nbf whether a token is usable at a moment, in Unix seconds. */
export const tokenStatus = (payload: JsonObject, now: number): TokenStatus => {
  const exp = readTime(payload.exp);
  const nbf = readTime(payload.nbf);
  if (exp !== undefined && now >= exp)
    return {
      state: "expired",
      message: `Expired ${formatDuration(now - exp)} ago`,
    };
  if (nbf !== undefined && now < nbf)
    return {
      state: "early",
      message: `Not valid yet, starts in ${formatDuration(nbf - now)}`,
    };
  if (exp === undefined)
    return { state: "no-expiry", message: "No expiry time set" };
  return {
    state: "valid",
    message: `Not expired, ${formatDuration(exp - now)} left`,
  };
};

/** Lists a token's claims with their meaning; values come from the text, which keeps every digit of long numbers. */
export const describeClaims = (
  payload: JsonObject,
  text = JSON.stringify(payload),
): ClaimRow[] => {
  const node = readJsonText(text);
  const written = new Map(node.type === "object" ? node.entries : []);
  return Object.entries(payload).map(([name, value]) => ({
    name,
    value:
      typeof value === "string" ? value : writeJsonText(written.get(name)!, ""),
    meaning: Object.hasOwn(CLAIMS, name) ? CLAIMS[name] : "",
    time: TIME_CLAIMS.has(name) ? readTime(value) : undefined,
  }));
};

/** Finds things about a token that commonly cause bugs or security holes. */
export const findWarnings = (
  header: JsonObject,
  payload: JsonObject,
): string[] => {
  const warnings: string[] = [];
  if (String(header.alg).toLowerCase() === "none")
    warnings.push(
      "The algorithm is none, so the token isn't signed and anyone could have written it. Servers must reject tokens like this.",
    );
  if (payload.exp === undefined)
    warnings.push(
      "There is no exp claim, so the token never expires on its own. If it leaks, it works until the key is changed.",
    );
  for (const name of TIME_CLAIMS) {
    const value = payload[name];
    if (typeof value === "string")
      warnings.push(`${name} is text. Libraries expect a number of seconds.`);
    else if (typeof value === "number" && value >= MILLISECONDS_FROM)
      warnings.push(
        `${name} looks like milliseconds. JWT times are in seconds, so divide it by 1000.`,
      );
  }
  return warnings;
};
