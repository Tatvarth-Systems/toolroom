import { fromHex, toHex } from "../_kit/bytes";
import { randomBytes, randomString } from "../_kit/random";
import { failure, success, type Result } from "../_kit/result";

export type IdKind = "v4" | "v7" | "ulid" | "nanoid";
export type ListFormat = "lines" | "json" | "sql";

export type IdOptions = {
  kind: IdKind;
  count: number;
  uppercase: boolean;
  hyphens: boolean;
  /** Length of a Nano ID. */
  length: number;
};

export type IdReport = {
  name: string;
  /** What the ID is built from. */
  detail: string;
  /** Creation time in Unix milliseconds, for IDs that carry one. */
  time?: number;
};

export const MAX_COUNT = 10_000;

/** Crockford's Base32: no I, L, O or U. */
const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const NANO_ALPHABET = [
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-",
];
/** Milliseconds between the start of the Gregorian calendar, used by UUID v1 and v6, and 1970. */
const GREGORIAN_OFFSET = 12_219_292_800_000;

/** Writes 16 bytes as a UUID after setting its version and variant bits. */
const formatUuid = (bytes: Uint8Array, version: number): string => {
  bytes[6] = (bytes[6] & 0x0f) | (version << 4);
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return toHex(bytes).replace(
    /^(.{8})(.{4})(.{4})(.{4})(.{12})$/,
    "$1-$2-$3-$4-$5",
  );
};

/** Makes a random UUID (version 4). */
export const uuidV4 = (): string => formatUuid(randomBytes(16), 4);

/** Makes a UUID that starts with the time in milliseconds (version 7). */
export const uuidV7 = (now: number): string => {
  const bytes = randomBytes(16);
  for (let i = 0; i < 6; i++) bytes[i] = Math.floor(now / 256 ** (5 - i)) % 256;
  return formatUuid(bytes, 7);
};

/** Makes a ULID: 10 characters of time, then 16 random ones. */
export const ulid = (now: number): string => {
  let time = "";
  for (let i = 0, rest = now; i < 10; i++, rest = Math.floor(rest / 32))
    time = CROCKFORD[rest % 32] + time;
  return time + randomString([...CROCKFORD], 16);
};

/** Makes a list of IDs; time-ordered kinds are sorted, so a batch made in the same millisecond is in order too. */
export const generateIds = (options: IdOptions, now: number): string[] => {
  const { kind, count, uppercase, hyphens, length } = options;
  /** Makes one ID of the chosen kind. */
  const make = () => {
    if (kind === "nanoid") return randomString(NANO_ALPHABET, length);
    if (kind === "ulid") return ulid(now);
    const id = kind === "v7" ? uuidV7(now) : uuidV4();
    const spaced = hyphens ? id : id.replaceAll("-", "");
    return uppercase ? spaced.toUpperCase() : spaced;
  };
  const ids = Array.from({ length: Math.min(count, MAX_COUNT) }, make);
  return kind === "v7" || kind === "ulid" ? ids.sort() : ids;
};

/** Writes a list of IDs one per line, as a JSON array, or quoted for a SQL IN list. */
export const formatList = (
  ids: readonly string[],
  format: ListFormat,
): string => {
  if (format === "json") return JSON.stringify(ids, undefined, 2);
  if (format === "sql") return ids.map((id) => `'${id}'`).join(",\n");
  return ids.join("\n");
};

const UUID_DETAILS: Record<string, string> = {
  "1": "Time and the network address of the computer that made it",
  "2": "DCE Security, very rarely used",
  "3": "MD5 hash of a name, so the same name always gives the same ID",
  "4": "122 random bits",
  "5": "SHA-1 hash of a name, so the same name always gives the same ID",
  "6": "Time first, a sortable version of v1",
  "7": "Unix time in milliseconds, then random bits",
  "8": "Custom data chosen by the software that made it",
};

/** Reads the time in a UUID, for the versions that hold one. */
const uuidTime = (hex: string, version: string): number | undefined => {
  if (version === "7") return Number.parseInt(hex.slice(0, 12), 16);
  const ticks =
    version === "1"
      ? hex.slice(13, 16) + hex.slice(8, 12) + hex.slice(0, 8)
      : version === "6" && hex.slice(0, 12) + hex.slice(13, 16);
  // Ticks are 100 nanoseconds, too many for a plain number to hold exactly.
  return ticks
    ? Number(BigInt(`0x${ticks}`) / BigInt(10_000)) - GREGORIAN_OFFSET
    : undefined;
};

/** Works out what kind of ID some text is, and the time inside it when there is one. */
export const inspectId = (input: string): Result<IdReport> => {
  const text = input
    .trim()
    .replace(/^urn:uuid:/i, "")
    .replace(/^\{|\}$/g, "");
  if (/^[0-7][0-9a-hjkmnp-tv-z]{25}$/i.test(text)) {
    const time = [...text.slice(0, 10).toUpperCase()].reduce(
      (sum, char) => sum * 32 + CROCKFORD.indexOf(char),
      0,
    );
    return success({
      name: "ULID",
      detail: "Unix time in milliseconds, then 80 random bits",
      time,
    });
  }
  if (/^[0-9a-f]{24}$/i.test(text))
    return success({
      name: "MongoDB ObjectId",
      detail: "Unix time in seconds, a random value and a counter",
      time: Number.parseInt(text.slice(0, 8), 16) * 1000,
    });
  if (
    !/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(
      text,
    )
  )
    return failure(
      "This isn't a UUID, ULID or MongoDB ObjectId. A UUID has 32 hex digits, usually split 8-4-4-4-12.",
    );
  const hex = text.replaceAll("-", "").toLowerCase();
  if (/^0+$/.test(hex))
    return success({ name: "Nil UUID", detail: "All zeros, meaning no value" });
  if (/^f+$/.test(hex))
    return success({ name: "Max UUID", detail: "All ones, the highest value" });
  const bytes = fromHex(hex);
  const version = hex[12];
  if (
    !bytes.ok ||
    (bytes.value[8] & 0xc0) !== 0x80 ||
    !(version in UUID_DETAILS)
  )
    return success({
      name: "Non-standard UUID",
      detail: "It has the right shape, but not a standard version and variant",
    });
  return success({
    name: `UUID version ${version}`,
    detail: UUID_DETAILS[version],
    time: uuidTime(hex, version),
  });
};
