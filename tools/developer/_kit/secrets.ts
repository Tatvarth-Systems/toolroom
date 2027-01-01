/** Names of headers, parameters and JSON keys whose values should stay private. */
const SENSITIVE_NAME =
  /^(?:auth|authorization|proxy-authorization|cookie|set-cookie|code|sig|jwt|bearer|pwd|pass|key|sid|otp|pin)$|(?:^|[-_.])(?:auth|jwt|sig|sid|otp)(?:$|[-_.])|token|secret|passw|session|signature|credential|api[-_]?key|access[-_]?key|private[-_]?key|client[-_]?key|assertion|authorization/i;

/** Formats that are recognised as secrets wherever they stand. */
const SECRET_PATTERNS: readonly { name: string; pattern: RegExp }[] = [
  {
    name: "private key",
    pattern:
      /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
  },
  {
    name: "JSON Web Token",
    pattern: /\beyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]*/g,
  },
  { name: "AWS access key", pattern: /\b(?:AKIA|ASIA)[A-Z\d]{16}\b/g },
  {
    name: "GitHub token",
    // Tokens of GitHub apps can hold a whole JSON Web Token: ghs_12345_eyJ….….…
    pattern:
      /\b(?:ghs_\w+?_eyJ[\w-]+\.[\w-]+\.[\w-]*|gh[pousr]_[A-Za-z\d]{36,}|github_pat_\w{40,})/g,
  },
  { name: "GitLab token", pattern: /\bglpat-[\w-]{20,}/g },
  { name: "Slack token", pattern: /\bxox[abeoprs]-[\w-]{10,}/g },
  { name: "Google API key", pattern: /\bAIza[\w-]{35}/g },
  {
    name: "Stripe key",
    pattern: /\b(?:sk|rk)_(?:live|test)_[A-Za-z\d]{16,}/g,
  },
  {
    name: "API key",
    pattern: /\bsk-(?:proj-|ant-)?[\w-]{20,}/g,
  },
  {
    name: "bearer token",
    pattern: /\bBearer\s+[\w.~+/-]{16,}=*/gi,
  },
];

/** Returns whether a header, parameter or key with this name usually holds a secret. */
export const isSensitiveName = (name: string): boolean =>
  SENSITIVE_NAME.test(name);

/** Lists the kinds of known secrets that appear in a text. */
export const findSecrets = (text: string): string[] =>
  SECRET_PATTERNS.filter(({ pattern }) => text.search(pattern) >= 0).map(
    ({ name }) => name,
  );

/** Replaces every known secret in a text with a fixed text, or with one made from the secret. */
export const maskSecrets = (
  text: string,
  mask: string | ((found: string) => string),
): string =>
  SECRET_PATTERNS.reduce(
    (current, { pattern }) =>
      current.replace(pattern, (found) =>
        typeof mask === "string" ? mask : mask(found),
      ),
    text,
  );
