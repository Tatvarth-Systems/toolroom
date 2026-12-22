import type { MarkedPart } from "../_kit/marked-text";
import { GSM_EXTENDED, GSM_REPLACEMENTS, isGsm } from "./gsm";

export type SmsEncoding = "gsm" | "unicode";

/** Places per message: one message on its own, or each part of a longer one (the rest carries the joining header). */
export const SMS_LIMITS: Record<SmsEncoding, { single: number; part: number }> =
  {
    gsm: { single: 160, part: 153 },
    unicode: { single: 70, part: 67 },
  };

export type UnusualCharacter = {
  character: string;
  count: number;
  /** A plain stand-in, when there is one. */
  replacement?: string;
};

export type SmsCount = {
  encoding: SmsEncoding;
  /** Places used: GSM-7 characters (extension ones count twice) or UTF-16 units for Unicode. */
  units: number;
  segments: number;
  /** Places each segment holds for this message. */
  perSegment: number;
  /** Places still free in the last segment. */
  remaining: number;
  /** Characters that forced Unicode, most frequent first. */
  nonGsm: UnusualCharacter[];
  /** GSM characters that take two places, such as € and {. */
  extended: number;
};

/** Packs character sizes into segments without breaking a character across two; returns the count and the last one's fill. */
const packSegments = (
  sizes: readonly number[],
  part: number,
): { segments: number; lastUsed: number } => {
  let segments = 1;
  let used = 0;
  for (const size of sizes) {
    if (used + size > part) {
      segments++;
      used = 0;
    }
    used += size;
  }
  return { segments, lastUsed: used };
};

/** Works out an SMS's encoding, length and number of segments the way phone networks do. */
export const countSms = (text: string): SmsCount => {
  const characters = [...text];
  const unusual = new Map<string, number>();
  let extended = 0;
  for (const character of characters) {
    if (!isGsm(character))
      unusual.set(character, (unusual.get(character) ?? 0) + 1);
    else if (GSM_EXTENDED.has(character)) extended++;
  }
  const encoding: SmsEncoding = unusual.size ? "unicode" : "gsm";
  const sizes = characters.map((character) =>
    encoding === "unicode"
      ? character.length
      : GSM_EXTENDED.has(character)
        ? 2
        : 1,
  );
  const units = sizes.reduce((sum, size) => sum + size, 0);
  const limits = SMS_LIMITS[encoding];
  const single = units <= limits.single;
  const packed = single
    ? { segments: units ? 1 : 0, lastUsed: units }
    : packSegments(sizes, limits.part);
  const perSegment = single ? limits.single : limits.part;

  return {
    encoding,
    units,
    segments: packed.segments,
    perSegment,
    remaining: perSegment - packed.lastUsed,
    nonGsm: [...unusual]
      .map(([character, count]) => ({
        character,
        count,
        replacement: plainStandIn(character),
      }))
      .sort((a, b) => b.count - a.count),
    extended: encoding === "gsm" ? extended : 0,
  };
};

/** Returns a GSM stand-in for a character: a listed replacement, or the letter without its accent. */
export const plainStandIn = (character: string): string | undefined => {
  const listed = GSM_REPLACEMENTS[character];
  if (listed !== undefined) return listed;
  const bare = character.normalize("NFD").replace(/\p{M}/gu, "");
  return bare && bare !== character && [...bare].every(isGsm)
    ? bare
    : undefined;
};

/** Replaces every character that has a GSM stand-in, leaving the rest (such as emoji or Hindi) as they are. */
export const toGsm = (text: string): string =>
  [...text]
    .map((character) =>
      isGsm(character) ? character : (plainStandIn(character) ?? character),
    )
    .join("");

/** Splits text into plain stretches and marked characters: red for ones that force Unicode, amber for ones that count twice. */
export const smsParts = (text: string, encoding: SmsEncoding): MarkedPart[] => {
  const parts: MarkedPart[] = [];
  let plain = "";
  for (const character of text) {
    const forcesUnicode = !isGsm(character);
    const doubled = encoding === "gsm" && GSM_EXTENDED.has(character);
    if (!forcesUnicode && !doubled) {
      plain += character;
      continue;
    }
    if (plain) parts.push({ text: plain });
    plain = "";
    parts.push(
      forcesUnicode
        ? {
            text: character,
            tone: "danger",
            title: "Switches the message to Unicode",
          }
        : { text: character, tone: "warning", title: "Takes two places" },
    );
  }
  if (plain) parts.push({ text: plain });
  return parts;
};
