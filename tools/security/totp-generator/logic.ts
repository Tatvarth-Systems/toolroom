import { fromBase32, fromBase64, toBase32 } from "@/tools/developer/_kit/bytes";
import { failure, success, type Result } from "@/tools/developer/_kit/result";

export type Algorithm = "SHA-1" | "SHA-256" | "SHA-512";

export type Account = {
  /** Base32 key without spaces or padding. */
  key: string;
  issuer: string;
  name: string;
  algorithm: Algorithm;
  digits: number;
  /** Seconds each code lasts, or null for codes that count instead of following the clock. */
  period: number | null;
  /** Next number of a counting account. */
  counter: number;
};

type Mac = (
  name: Algorithm,
  key: Uint8Array,
  message: Uint8Array,
) => Uint8Array;

export const DEFAULTS = {
  algorithm: "SHA-1",
  digits: 6,
  period: 30,
  counter: 0,
} as const;

/** Works out one code from a key and a counter (RFC 4226). The HMAC is passed in so pages stay light. */
export const hotp = (
  mac: Mac,
  key: Uint8Array,
  counter: number,
  digits: number,
  algorithm: Algorithm,
): string => {
  const message = new Uint8Array(8);
  new DataView(message.buffer).setBigUint64(0, BigInt(counter));
  const digest = mac(algorithm, key, message);
  const offset = digest[digest.length - 1] & 15;
  const value =
    new DataView(digest.buffer, digest.byteOffset).getUint32(offset) &
    0x7fffffff;
  return String(value % 10 ** digits).padStart(digits, "0");
};

/** Works out an account's code for a moment, or a number of codes later. */
export const codeFor = (
  mac: Mac,
  account: Account,
  now: number,
  later = 0,
): string => {
  const key = fromBase32(account.key);
  if (!key.ok) return "";
  const counter =
    (account.period === null
      ? account.counter
      : Math.floor(now / account.period)) + later;
  return hotp(mac, key.value, counter, account.digits, account.algorithm);
};

/** Reads and tidies a Base32 key. */
const readKey = (text: string): Result<string> => {
  const key = fromBase32(text);
  if (!key.ok) return key;
  if (!key.value.length) return failure("The key is empty.");
  return success(toBase32(key.value).replace(/=+$/, ""));
};

const ALGORITHMS: Readonly<Record<string, Algorithm>> = {
  SHA1: "SHA-1",
  SHA256: "SHA-256",
  SHA512: "SHA-512",
};

/** Decodes percent signs, leaving text that has a stray one as it is. */
const decode = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/** Reads an otpauth:// link, which is what a setup QR code holds. */
const readLink = (text: string): Result<Account> => {
  const parts = /^otpauth:\/\/(totp|hotp)\/([^?]*)\?(.*)$/i.exec(text);
  if (!parts)
    return failure(
      "This otpauth link isn't complete. It should look like otpauth://totp/Name?secret=…",
    );
  const query = new URLSearchParams(parts[3]);
  const key = readKey(query.get("secret") ?? "");
  if (!key.ok) return failure(`The link's key can't be read. ${key.error}`);
  const algorithm =
    ALGORITHMS[
      (query.get("algorithm") ?? "SHA1").toUpperCase().replace("-", "")
    ];
  if (!algorithm)
    return failure(
      `The link asks for ${query.get("algorithm")}, which authenticator apps don't use.`,
    );
  const digits = Number(query.get("digits") ?? DEFAULTS.digits);
  const period = Number(query.get("period") ?? DEFAULTS.period);
  if (![6, 7, 8].includes(digits))
    return failure("The number of digits in the link should be 6, 7 or 8.");
  if (!Number.isInteger(period) || period < 1 || period > 3600)
    return failure("The time per code in the link isn't valid.");
  const label = decode(parts[2]);
  const colon = label.indexOf(":");
  return success({
    key: key.value,
    issuer: query.get("issuer") ?? (colon > 0 ? label.slice(0, colon) : ""),
    name: label.slice(colon + 1).trim(),
    algorithm,
    digits,
    period: parts[1].toLowerCase() === "totp" ? period : null,
    counter: Number(query.get("counter")) || 0,
  });
};

type ProtoField = { field: number; value: number | Uint8Array };

/** Splits a protocol buffer message into its fields; throws when it is damaged. */
const readProto = (bytes: Uint8Array): ProtoField[] => {
  const fields: ProtoField[] = [];
  let at = 0;
  /** Reads a number of variable length. */
  const varint = (): number => {
    let value = 0;
    for (let shift = 0; shift < 64; shift += 7) {
      if (at >= bytes.length) throw new Error("cut off");
      const byte = bytes[at++];
      value += (byte & 127) * 2 ** shift;
      if (byte < 128) return value;
    }
    throw new Error("number too long");
  };
  while (at < bytes.length) {
    const tag = varint();
    const field = Math.floor(tag / 8);
    if (tag % 8 === 0) fields.push({ field, value: varint() });
    else if (tag % 8 === 2) {
      const length = varint();
      if (at + length > bytes.length) throw new Error("cut off");
      fields.push({ field, value: bytes.subarray(at, at + length) });
      at += length;
    } else throw new Error("unexpected type");
  }
  return fields;
};

/** Reads one account of a Google Authenticator export. */
const readExported = (bytes: Uint8Array): Account => {
  const fields = new Map(
    readProto(bytes).map(({ field, value }) => [field, value]),
  );
  /** Reads a text field. */
  const text = (field: number) => {
    const value = fields.get(field);
    return value instanceof Uint8Array ? new TextDecoder().decode(value) : "";
  };
  const secret = fields.get(1);
  if (!(secret instanceof Uint8Array) || !secret.length)
    throw new Error("no key");
  const algorithm = ([undefined, "SHA-1", "SHA-256", "SHA-512"] as const)[
    Number(fields.get(4) ?? 1)
  ];
  const label = text(2);
  const issuer = text(3);
  return {
    key: toBase32(secret).replace(/=+$/, ""),
    issuer,
    name: label.startsWith(`${issuer}:`)
      ? label.slice(issuer.length + 1).trim()
      : label,
    algorithm: algorithm ?? DEFAULTS.algorithm,
    digits: fields.get(5) === 2 ? 8 : 6,
    period: fields.get(6) === 1 ? null : DEFAULTS.period,
    counter: Number(fields.get(7) ?? 0),
  };
};

/** Reads the link in the QR code that Google Authenticator shows under "Transfer codes". */
const readExport = (text: string): Result<Account[]> => {
  const damaged = failure(
    "This Google Authenticator export can't be read. Take a sharper picture of the code.",
  );
  const data = /[?&]data=([^&]+)/.exec(text)?.[1];
  const bytes = data && fromBase64(decode(data));
  if (!bytes || !bytes.ok) return damaged;
  try {
    const accounts = readProto(bytes.value).flatMap(({ field, value }) =>
      field === 1 && value instanceof Uint8Array ? [readExported(value)] : [],
    );
    return accounts.length ? success(accounts) : damaged;
  } catch {
    return damaged;
  }
};

/** Reads whatever a visitor has: a key, one or more setup links, or a Google Authenticator export. */
export const readSetup = (input: string): Result<Account[]> => {
  const text = input.trim();
  if (/^otpauth-migration:/i.test(text)) return readExport(text);
  if (/^otpauth:/i.test(text)) {
    const accounts: Account[] = [];
    for (const line of text.split(/\s*\n\s*/)) {
      const account = readLink(line);
      if (!account.ok) return account;
      accounts.push(account.value);
    }
    return success(accounts);
  }
  if (/^\d{6}$|^\d{8}$/.test(text))
    return failure(
      "That looks like a code, not a key. The key is the longer text with letters that you get when you set up two-step login.",
    );
  const key = readKey(text);
  if (!key.ok)
    return failure(
      `${key.error} Check for a typing mistake, such as 0 for O or 1 for I.`,
    );
  return success([{ ...DEFAULTS, key: key.value, issuer: "", name: "" }]);
};

/** Writes the otpauth:// link of an account, for a setup QR code. */
export const writeLink = ({
  key,
  issuer,
  name,
  algorithm,
  digits,
  period,
  counter,
}: Account): string => {
  const label = [issuer, name || "Account"]
    .filter(Boolean)
    .map(encodeURIComponent)
    .join(":");
  const options = [
    `secret=${key}`,
    issuer && `issuer=${encodeURIComponent(issuer)}`,
    algorithm !== DEFAULTS.algorithm &&
      `algorithm=${algorithm.replace("-", "")}`,
    digits !== DEFAULTS.digits && `digits=${digits}`,
    period === null
      ? `counter=${counter}`
      : period !== DEFAULTS.period && `period=${period}`,
  ].filter(Boolean);
  return `otpauth://${period === null ? "hotp" : "totp"}/${label}?${options.join("&")}`;
};

/** Splits a code in half so it is easier to read, e.g. "123 456". */
export const spaceCode = (code: string): string => {
  const half = Math.ceil(code.length / 2);
  return `${code.slice(0, half)} ${code.slice(half)}`;
};

/** Splits a key into groups of four, the way websites show it. */
export const spaceKey = (key: string): string =>
  key.replace(/(.{4})(?=.)/g, "$1 ");
