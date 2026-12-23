import { isCardNumber } from "@/tools/developer/secret-redactor/logic";

export const KINDS = [
  { id: "NAME", label: "Names" },
  { id: "PHONE", label: "Phone numbers" },
  { id: "EMAIL", label: "Email addresses" },
  { id: "AADHAAR", label: "Aadhaar and VID" },
  { id: "PAN", label: "PAN and GSTIN" },
  { id: "CARD", label: "Card numbers" },
  { id: "BANK", label: "Account numbers and IFSC" },
  { id: "UPI", label: "UPI IDs" },
  { id: "BIRTH", label: "Birth dates" },
  { id: "CODE", label: "OTPs and passwords" },
  { id: "ID", label: "Vehicle and passport numbers" },
] as const;

export type Kind = (typeof KINDS)[number]["id"];
export type Style = "labels" | "blocks";

export type Redacted = {
  text: string;
  /** How many places were hidden. */
  count: number;
  /** What each placeholder stands for, to put it back later. */
  originals: ReadonlyMap<string, string>;
};

type Rule = {
  kind: Kind;
  /** What to hide is the first group, or everything when there is no group. */
  pattern: RegExp;
  /** Takes back a match that isn't what it looks like. */
  accept?: (found: string) => boolean;
};

/** One to four words that start with a capital, such as "Asha Rao" or "R. K. Rao". */
const NAME = String.raw`((?:\p{Lu}\.[ \t]*){0,3}\p{Lu}[\p{L}'’-]+(?:[ \t]+\p{Lu}[\p{L}'’-]*){0,3})`;

/** Words that stand where a name could be but aren't one. */
const NOT_A_NAME =
  /^(?:Sir|Sirs|Madam|Ma'am|Ma’am|Mam|Team|All|Everyone|Everybody|Customer|Customers|Friend|Friends|Colleague|Colleagues|Parent|Parents|Student|Students|Member|Members|Hiring|Manager|Support|Concerned|Respected|There|Applicant|Tenant|Landlord|Seller|Buyer|User|Valued|The|Your|This|Please|Thank|Thanks|Not|To|For|Of|And|Bank|Branch|Company)$/;

/** Returns the digits of a text. */
const digits = (text: string): string => text.replace(/\D/g, "");

/** The more exact a rule is, the earlier it comes, because a place is hidden only once. */
const RULES: readonly Rule[] = [
  {
    kind: "EMAIL",
    pattern:
      /[\w.%+-]{1,64}@(?:[A-Za-z\d][A-Za-z\d-]{0,62}\.)+[A-Za-z]{2,24}(?![\w-])/gu,
  },
  {
    kind: "UPI",
    pattern:
      /(?<![\w.@-])[A-Za-z\d][\w.-]{1,254}@[A-Za-z][A-Za-z\d]{1,63}(?![\w@-]|\.[A-Za-z\d])/gu,
  },
  {
    kind: "CODE",
    pattern:
      /\b(?:OTP|PIN|MPIN|CVV|[Pp]assword|[Pp]asscode|[Vv]erification code)(?: number)?[ \t]*(?:[:=]|\bis\b[ \t]*:?)[ \t]*([^\s,;]*[^\s,;.])/gu,
    // "The password is wrong" gives nothing away.
    accept: (found) => /[\d@#$%&*!]/.test(found),
  },
  {
    kind: "CODE",
    pattern:
      /\b(?:OTP|MPIN|CVV|[Vv]erification code)\b[^\n.\d]{0,40}?\b(\d{3,8})\b/gu,
  },
  {
    kind: "CODE",
    pattern:
      /(?<![\w.-])(\d{4,8})(?= is (?:your|the)\b[^\n.]{0,40}\b(?:OTP|code|password)\b)/gu,
  },
  {
    kind: "BANK",
    pattern:
      /\b(?:account|acct?|a\/c)\b\.?[ \t]*(?:no|num|number)?\b\.?[ \t]*(?:[:#=-]|is\b)?[ \t]*(\d(?:[ -]?\d){7,17})(?![\w])/giu,
  },
  { kind: "BANK", pattern: /\b[A-Z]{4}0[A-Z\d]{6}\b/gu },
  {
    kind: "AADHAAR",
    pattern:
      /\b(?:VID|[Vv]irtual ID)\b[^\n\d]{0,12}(\d{4}(?:[ -]?\d{4}){3})(?!\d)/gu,
  },
  {
    kind: "CARD",
    pattern: /(?<![\w.-])\d(?:[ -]?\d){12,18}(?![\w-])/gu,
    // Four groups of four are hidden even when a digit is wrong.
    accept: (found) =>
      isCardNumber(digits(found)) ||
      /^\d{4}([ -])\d{4}\1\d{4}\1\d{4}$/.test(found),
  },
  {
    kind: "AADHAAR",
    pattern: /(?<![\w+-]|\d )[2-9]\d{3}([ -]?)\d{4}\1\d{4}(?![\w-]| \d)/gu,
  },
  {
    kind: "AADHAAR",
    pattern: /\b[Aa]adhaa?r\b[^\n\d]{0,20}(\d(?:[ -]?\d){11})(?!\d)/gu,
  },
  // A GSTIN has the PAN inside it.
  { kind: "PAN", pattern: /\b\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]\b/giu },
  { kind: "PAN", pattern: /\b[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]\b/giu },
  {
    kind: "ID",
    pattern: /\b[A-Z]{2}[ -]?\d{1,2}[ -]?[A-Z]{1,3}[ -]?\d{4}\b/gu,
  },
  {
    kind: "ID",
    pattern: /\b[Pp]assport\b[^\n\d]{0,20}?\b([A-Z][ ]?\d{7})\b/gu,
  },
  {
    kind: "BIRTH",
    pattern:
      /\b(?:DOB|D\.O\.B\.?|[Dd]ate of [Bb]irth|[Bb]irth ?date|[Bb]orn(?: on)?)[ \t:.-]*(?:is )?(\d{1,2}[/. -]\d{1,2}[/. -]\d{2,4}|\d{4}-\d{2}-\d{2}|\d{1,2}(?:st|nd|rd|th)? \p{L}{3,9},? \d{4})/gu,
  },
  {
    // Indian mobile numbers, however they are grouped.
    kind: "PHONE",
    pattern:
      /(?<![\w.+-])(?:(?:\+|00)?91[ -]?|0)?[6-9]\d(?:[ -]?\d){8}(?![\w-]|\.\d)/gu,
  },
  {
    kind: "PHONE",
    pattern:
      /(?<![\w.+-])(?:\+\d{1,3}[ .-]?(?:\(\d{1,4}\)[ .-]?)?\d{1,5}(?:[ .-]?\d{2,5}){1,4}|\(\d{3}\) ?\d{3}-\d{4}|\d{3}-\d{3}-\d{4}|\(?0\d{2,4}\)?[ -]\d{6,8})(?![\w-]|\.\d)/gu,
    accept: (found) => digits(found).length >= 8,
  },
];

/** Places where a name follows. They need capitals, so each case is spelled out. */
const NAME_CLUES: readonly RegExp[] = [
  String.raw`\b(?:Mr|Mrs|Ms|Miss|Dr|Shri|Sri|Smt|Kumari|Prof|Adv)\b\.?[ \t]+`,
  String.raw`\b(?:Dear|Hi|Hello|Hey|Namaste)\b,?[ \t]+(?:(?:Mr|Mrs|Ms|Dr|Shri|Smt)\b\.?[ \t]+)?`,
  String.raw`\b(?:[Rr]egards|[Ss]incerely|[Ff]aithfully|[Tt]hanks|[Tt]hank you|[Cc]heers)[,.!]*[ \t]*\r?\n\s*`,
  String.raw`\b[Mm]y name is[ \t]+`,
  String.raw`\b(?:[Nn]ame|NAME)[ \t]*[:=-][ \t]*(?:(?:Mr|Mrs|Ms|Dr|Shri|Smt)\b\.?[ \t]+)?`,
  String.raw`\b[SDWC]\/[Oo]\b\.?[ \t]*:?[ \t]*(?:(?:Mr|Shri|Smt)\b\.?[ \t]+)?`,
].map((clue) => new RegExp(clue + NAME, "gu"));

/** Escapes a text for use in a pattern. */
const escape = (text: string): string =>
  text.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");

/** Finds names by what stands before them, and by their first or last word where they come again. */
const findNames = (source: string): Map<string, string> => {
  /** Every way to write a name, with the full name it belongs to. */
  const names = new Map<string, string>();
  const full = new Set<string>();
  for (const pattern of NAME_CLUES)
    for (const [, found] of source.matchAll(pattern)) {
      const words = found.replace(/['’]s$/, "").split(/[ \t]+/);
      const end = words.findIndex((word) => NOT_A_NAME.test(word));
      const name = words.slice(0, end < 0 ? undefined : end).join(" ");
      if (name.length > 1) full.add(name);
    }
  // Longer names first, so "Asha" is taken as part of "Asha Rao".
  const ordered = [...full].sort((a, b) => b.length - a.length);
  const shared = new Set<string>();
  for (const name of ordered) {
    if (!names.has(name)) names.set(name, name);
    if (!name.includes(" ")) continue;
    for (const part of name.split(" ")) {
      if (part.length < 3) continue;
      if (names.has(part) && names.get(part) !== name) shared.add(part);
      names.set(part, name);
    }
  }
  // A family name that two people have can't be given to one of them.
  for (const part of shared) names.set(part, part);
  return names;
};

/** A place with a personal detail. Places with the same key hold the same detail. */
export type Place = { start: number; end: number; label: string; key: string };

/** Finds personal details in a text, from start to end. No place overlaps another. */
export const findPlaces = (
  source: string,
  kinds: ReadonlySet<Kind>,
  words: readonly string[] = [],
): Place[] => {
  const taken = new Uint8Array(source.length);
  const found: Place[] = [];
  /** Notes a place to hide, unless a part of it is hidden already. */
  const add = (start: number, value: string, label: string, key: string) => {
    const end = start + value.length;
    if (!value || taken.subarray(start, end).includes(1)) return;
    taken.fill(1, start, end);
    found.push({ start, end, label, key });
  };

  const own = words
    .map((word) => word.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (own.length)
    for (const match of source.matchAll(
      new RegExp(
        String.raw`(?<![\p{L}\d])(?:${own.map(escape).join("|")})(?![\p{L}\d])`,
        "giu",
      ),
    ))
      add(match.index, match[0], "PRIVATE", match[0].toLowerCase());

  for (const { kind, pattern, accept } of RULES) {
    if (!kinds.has(kind)) continue;
    for (const match of source.matchAll(pattern)) {
      // A group of only spaces is a separator, not what to hide.
      const value = match[1]?.trim().length > 1 ? match[1] : match[0];
      if (accept && !accept(value)) continue;
      const number = digits(value);
      add(
        match.index + match[0].lastIndexOf(value),
        value,
        kind,
        kind === "PHONE"
          ? number.slice(-10)
          : value.replace(/[ -]/g, "").toLowerCase(),
      );
    }
  }
  if (kinds.has("NAME")) {
    const names = findNames(source);
    const all = [...names.keys()].sort((a, b) => b.length - a.length);
    if (all.length)
      for (const match of source.matchAll(
        new RegExp(
          String.raw`(?<![\p{L}\d])(?:${all.map(escape).join("|")})(?![\p{L}\d])`,
          "gu",
        ),
      ))
        add(match.index, match[0], "NAME", names.get(match[0]) ?? match[0]);
  }

  return found.sort((a, b) => a.start - b.start);
};

/** Hides personal details in a text. The same detail always gets the same placeholder. */
export const redact = (
  source: string,
  kinds: ReadonlySet<Kind>,
  words: readonly string[],
  style: Style,
): Redacted => {
  const found = findPlaces(source, kinds, words);
  const labels = new Map<string, string>();
  const counts = new Map<string, number>();
  const originals = new Map<string, string>();
  let text = "";
  let at = 0;
  for (const { start, end, label, key } of found) {
    const id = `${label} ${key}`;
    if (!labels.has(id)) {
      const count = (counts.get(label) ?? 0) + 1;
      counts.set(label, count);
      labels.set(id, `[${label}_${count}]`);
      originals.set(
        `${label}_${count}`,
        label === "NAME" ? key : source.slice(start, end),
      );
    }
    text += source.slice(at, start);
    // All blocks have the same length, so they don't tell how long the word was.
    text += style === "blocks" ? "█████" : labels.get(id);
    at = end;
  }
  return { text: text + source.slice(at), count: found.length, originals };
};

/** Puts the real details back into a text with placeholders, such as the answer of an AI assistant. */
export const restore = (
  text: string,
  originals: ReadonlyMap<string, string>,
): { text: string; count: number } => {
  let count = 0;
  return {
    // Some assistants write the underscore as \_ because of their formatting.
    text: text.replace(/\[([A-Z]+)\\?_(\d+)\]/g, (all, label, number) => {
      const original = originals.get(`${label}_${number}`);
      if (original === undefined) return all;
      count++;
      return original;
    }),
    count,
  };
};
