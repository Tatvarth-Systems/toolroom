import {
  fromBase32,
  fromHex,
  toBase32,
  toHex,
  utf8Decode,
  utf8Encode,
  type Bytes,
} from "../_kit/bytes";
import { failure, success, type Result } from "../_kit/result";

export type ByteFormat = "binary" | "hex" | "decimal" | "octal" | "base32";

export type CharacterRow = {
  char: string;
  codePoint: string;
  bytes: string;
};

/** Base and digits per byte of the formats written one byte at a time. */
const RADIX = {
  binary: { base: 2, width: 8, digits: "0 and 1" },
  octal: { base: 8, width: 3, digits: "0 to 7" },
  decimal: { base: 10, width: 0, digits: "0 to 9" },
} as const;

/** Writes bytes in a format, with a separator between them where the format allows one. */
export const writeBytes = (
  bytes: Uint8Array,
  format: ByteFormat,
  separator: string,
): string => {
  if (format === "base32") return toBase32(bytes);
  if (format === "hex") return toHex(bytes, separator);
  const { base, width } = RADIX[format];
  // Decimal bytes have different lengths, so without a separator they couldn't be read back.
  return Array.from(bytes, (byte) =>
    byte.toString(base).padStart(width, "0"),
  ).join(format === "decimal" ? separator || " " : separator);
};

/** Reads bytes written in binary, hex, decimal, octal or Base32. */
export const readBytes = (text: string, format: ByteFormat): Result<Bytes> => {
  if (format === "hex") return fromHex(text);
  if (format === "base32") return fromBase32(text);
  const { base, width, digits } = RADIX[format];
  const groups = text
    .replace(/0b|0o/gi, " ")
    .split(/[\s,;]+/)
    .filter(Boolean);
  const bad = groups
    .join("")
    .match(base === 2 ? /[^01]/u : base === 8 ? /[^0-7]/u : /[^0-9]/u);
  if (bad)
    return failure(`"${bad[0]}" isn't allowed here. Use the digits ${digits}.`);
  // Groups of seven are fine when all are, but one short group among bytes has lost a digit.
  const short =
    base === 2 &&
    groups.some(({ length }) => length >= 8) &&
    groups.find(({ length }) => length < 8);
  if (short)
    return failure(
      `"${short}" has ${short.length} digits and the others have 8. A digit may be missing.`,
    );
  const parts: string[] = [];
  for (const group of groups) {
    if (width && group.length > width) {
      if (group.length % width)
        return failure(
          `"${group.length > 24 ? `${group.slice(0, 24)}…` : group}" has ${group.length} digits, which doesn't divide into bytes of ${width}. A digit may be missing.`,
        );
      parts.push(...(group.match(new RegExp(`.{${width}}`, "g")) ?? []));
    } else parts.push(group);
  }
  const values = parts.map((part) => Number.parseInt(part, base));
  const large = values.findIndex((value) => value > 255);
  if (large >= 0)
    return failure(`${parts[large]} is more than 255, the largest byte.`);
  return success(new Uint8Array(values));
};

/** Reads bytes as UTF-8 text, falling back to one character per byte when they aren't UTF-8. */
export const bytesToText = (
  bytes: Uint8Array,
): { text: string; utf8: boolean } => {
  const text = utf8Decode(bytes);
  return text === null
    ? {
        text: Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""),
        utf8: false,
      }
    : { text, utf8: true };
};

/** Lists the first characters of a text with their code points and bytes. */
export const describeCharacters = (
  text: string,
  format: ByteFormat,
  limit: number,
): CharacterRow[] => {
  const rows: CharacterRow[] = [];
  for (const char of text) {
    if (rows.length === limit) break;
    rows.push({
      char,
      codePoint: `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`,
      bytes: writeBytes(
        utf8Encode(char),
        format === "base32" ? "hex" : format,
        " ",
      ),
    });
  }
  return rows;
};
