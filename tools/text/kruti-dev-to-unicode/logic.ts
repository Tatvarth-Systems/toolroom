import { KRUTI_TO_UNICODE, REPH, UNICODE_TO_KRUTI } from "./mapping";

const CONSONANT = "[\\u0915-\\u0939]\\u093c?";
/** A consonant cluster: any half consonants followed by a full one, such as स्थ or क्र. */
const CLUSTER = `(?:${CONSONANT}\\u094d)*${CONSONANT}`;
/** Vowel signs that follow a consonant. */
const SIGNS = "[\\u093e-\\u094c\\u0945\\u0949]*";

/** Reads one special form at a position, returning its output and length, or undefined to use the table. */
type Rule = (text: string, at: number) => readonly [string, number] | undefined;

/** Splits text into the longest codes a table knows, mapping each; unknown characters pass through. */
const translate = (
  text: string,
  table: ReadonlyMap<string, string>,
  longest: number,
  rule?: Rule,
): string => {
  let out = "";
  for (let i = 0; i < text.length;) {
    const special = rule?.(text, i);
    if (special) {
      out += special[0];
      i += special[1];
      continue;
    }
    let size = Math.min(longest, text.length - i);
    while (size > 1 && !table.has(text.slice(i, i + size))) size--;
    const piece = text.slice(i, i + size);
    out += table.get(piece) ?? piece;
    i += size;
  }
  return out;
};

const FROM_KRUTI = new Map(KRUTI_TO_UNICODE);
const KRUTI_LONGEST = Math.max(
  ...KRUTI_TO_UNICODE.map(([code]) => code.length),
);

/** Converts text typed in the Kruti Dev 010 font to Unicode Hindi. */
export const krutiToUnicode = (kruti: string): string =>
  translate(kruti, FROM_KRUTI, KRUTI_LONGEST)
    // Typists often add a stroke that the font hides: Dk is क, =kk is त्रा and aa is ं.
    .replace(/\u094d(?=[\u093e\u094b\u094c])\u093e?/g, "")
    .replace(/\u093e(?=[\u093e\u094b\u094c])/g, "")
    .replace(/\u0902{2,}/g, "\u0902")
    // ि is typed before the letters it follows.
    .replace(new RegExp(`\\u093f(${CLUSTER})`, "g"), "$1\u093f")
    .replace(/\u093f\u093e/g, "\u093f")
    // The reph is typed after its syllable but comes first in Unicode: र्
    .replace(
      new RegExp(`(${CLUSTER})(${SIGNS})${REPH}([\\u0901\\u0902]?)`, "g"),
      "र्$1$2$3",
    )
    // A reph with nothing to sit on is kept as a plain र्.
    .replaceAll(REPH, "र्");

const TO_KRUTI = new Map(UNICODE_TO_KRUTI);
const UNICODE_LONGEST = Math.max(
  ...UNICODE_TO_KRUTI.map(([text]) => text.length),
);

/** Kruti Dev codes for full consonants. */
const FULL = new Map(
  UNICODE_TO_KRUTI.filter(([text]) => /^[\u0915-\u0939]$/.test(text)),
);

/** A letter with ्र joined below, such as ग्र, is the full letter followed by z, unless it has its own shape. */
const subscriptRa: Rule = (text, at) => {
  const letter = FULL.get(text[at]);
  if (
    !letter ||
    text[at + 1] !== "\u094d" ||
    text[at + 2] !== "\u0930" ||
    text[at + 3] === "\u094d"
  )
    return undefined;
  return TO_KRUTI.has(text.slice(at, at + 3)) ? undefined : [`${letter}z`, 3];
};

/** Converts Unicode Hindi to the codes the Kruti Dev 010 font shows as Hindi. */
export const unicodeToKruti = (text: string): string => {
  const ordered = text
    .normalize("NFC")
    // The reph comes first in Unicode but is typed after its syllable in Kruti Dev.
    .replace(
      new RegExp(
        `(?<![\\u094d\\u200d])\\u0930\\u094d(?!\\u200d)(${CLUSTER})(${SIGNS})([\\u0901\\u0902]?)`,
        "g",
      ),
      `$1$2${REPH}$3`,
    )
    // ि comes after its letters in Unicode but is typed before them in Kruti Dev.
    .replace(new RegExp(`(${CLUSTER})\\u093f`, "g"), "\u093f$1");
  return translate(ordered, TO_KRUTI, UNICODE_LONGEST, subscriptRa);
};

/** True when text contains Devanagari letters, so it is already Unicode. */
export const hasDevanagari = (text: string): boolean =>
  /[\u0900-\u097f]/.test(text);

/** Characters that draw a Hindi sign in the Kruti Dev font. */
const KRUTI_CHARACTERS = new Set(
  [...FROM_KRUTI.keys()].flatMap((code) => [...code]),
);

/** Counts letters and signs such as A, % or [ that Kruti Dev can't show: in that font they turn into Hindi. */
export const countUnshown = (text: string): number =>
  [...text].filter(
    (char) =>
      /[A-Za-z]/.test(char) ||
      (KRUTI_CHARACTERS.has(char) && !TO_KRUTI.has(char)),
  ).length;
