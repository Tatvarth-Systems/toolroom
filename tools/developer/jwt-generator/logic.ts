import { readJsonText, writeJsonText } from "../_kit/json-text";
import type { JwtAlgorithm } from "../_kit/jwt";
import { failure, success, type Result } from "../_kit/result";
import { parseJson } from "../json-formatter/logic";

/** Expiry choices, in seconds from now; the negative one makes a token that has already expired. */
export const LIFETIMES = [
  { label: "15 minutes", seconds: 900 },
  { label: "1 hour", seconds: 3600 },
  { label: "1 day", seconds: 86_400 },
  { label: "30 days", seconds: 2_592_000 },
  { label: "Already expired", seconds: -3600 },
] as const;

/** Fewest bytes a secret needs for each HMAC algorithm (RFC 7518, section 3.2). */
const MIN_SECRET_BYTES: Partial<Record<JwtAlgorithm, number>> = {
  HS256: 32,
  HS384: 48,
  HS512: 64,
};

/** Reads the payload box, which must hold a JSON object, and returns it on one line with every digit kept. */
export const readPayload = (text: string): Result<string> => {
  const parsed = parseJson(text);
  if (!parsed.ok) {
    const { message, line, column } = parsed.error;
    return failure(
      line ? `${message} (line ${line}, column ${column})` : message,
    );
  }
  const { value } = parsed;
  return value && typeof value === "object" && !Array.isArray(value)
    ? success(writeJsonText(readJsonText(text), ""))
    : failure('The payload must be a JSON object, such as {"sub": "42"}.');
};

/** Sets iat to now and exp to a time after it in a JSON object, keeping the other claims in place. */
export const withLifetime = (
  payload: string,
  now: number,
  seconds: number,
): string => {
  const node = readJsonText(payload);
  if (node.type !== "object") return payload;
  const times = {
    // A token that has already expired must have been issued before it expired.
    iat: Math.min(now, now + seconds * 2),
    exp: now + seconds,
  };
  for (const [claim, time] of Object.entries(times)) {
    const value = { type: "value", text: String(time) } as const;
    const entry = node.entries.find(([key]) => key === claim);
    if (entry) entry[1] = value;
    else node.entries.push([claim, value]);
  }
  return writeJsonText(node, "  ");
};

/** Warns when a secret is shorter than the standard asks for; undefined when it is long enough. */
export const secretWarning = (
  alg: JwtAlgorithm,
  bytes: number,
): string | undefined => {
  const needed = MIN_SECRET_BYTES[alg];
  if (needed && bytes < needed)
    return `${alg} needs a secret of at least ${needed} bytes and this has ${bytes}. Some libraries will refuse it.`;
};
