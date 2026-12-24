/** Letters of Unicode that look like a style, such as 𝗯𝗼𝗹𝗱. They are other characters, not formatting. */
type Alphabet = {
  /** Code points of the styled A, a and 0. */
  upper: number;
  lower: number;
  digit?: number;
  /** Letters that Unicode has in another place. */
  except?: Readonly<Record<string, string>>;
};

const ALPHABETS = {
  "bold-sans": { upper: 0x1d5d4, lower: 0x1d5ee, digit: 0x1d7ec },
  "italic-sans": { upper: 0x1d608, lower: 0x1d622 },
  "bold-italic-sans": { upper: 0x1d63c, lower: 0x1d656 },
  bold: { upper: 0x1d400, lower: 0x1d41a, digit: 0x1d7ce },
  italic: { upper: 0x1d434, lower: 0x1d44e, except: { h: "ℎ" } },
  "bold-italic": { upper: 0x1d468, lower: 0x1d482 },
  mono: { upper: 0x1d670, lower: 0x1d68a, digit: 0x1d7f6 },
} as const satisfies Record<string, Alphabet>;

/** Marks that are put behind each letter and drawn through or below it. */
const LINES = { strike: "\u0336", underline: "\u0332" } as const;

export type LetterStyle = keyof typeof ALPHABETS | keyof typeof LINES;

/** Finds the styled form of one plain letter or digit. */
const styleLetter = (letter: string, alphabet: Alphabet): string => {
  const own = alphabet.except?.[letter];
  if (own) return own;
  const code = letter.codePointAt(0) ?? 0;
  if (code >= 65 && code <= 90)
    return String.fromCodePoint(alphabet.upper + code - 65);
  if (code >= 97 && code <= 122)
    return String.fromCodePoint(alphabet.lower + code - 97);
  if (alphabet.digit !== undefined && code >= 48 && code <= 57)
    return String.fromCodePoint(alphabet.digit + code - 48);
  return letter;
};

const PLAIN_LETTERS = [
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
];

/** Leads from every styled letter back to the plain one. */
const BACK: ReadonlyMap<string, string> = new Map(
  Object.values(ALPHABETS).flatMap((alphabet) =>
    PLAIN_LETTERS.map((letter): [string, string] => [
      styleLetter(letter, alphabet),
      letter,
    ]).filter(([styled, letter]) => styled !== letter),
  ),
);

/** Turns styled letters back into plain ones and takes out lines through or below them. */
export const toPlain = (text: string): string =>
  Array.from(
    text.replace(/[\u0336\u0332]/g, ""),
    (letter) => BACK.get(letter) ?? letter,
  ).join("");

/** Tells whether text contains styled letters or lines. */
export const hasStyle = (text: string): boolean => toPlain(text) !== text;

/** Writes text in a style. Letters that the style lacks, such as Hindi ones, stay as they are. */
export const applyStyle = (text: string, style: LetterStyle): string => {
  if (style === "strike" || style === "underline")
    return text.replace(/[^\s\p{M}](?:\p{M})*/gu, (letter) =>
      letter.includes(LINES[style]) ? letter : letter + LINES[style],
    );
  const alphabet: Alphabet = ALPHABETS[style];
  return Array.from(toPlain(text), (letter) =>
    styleLetter(letter, alphabet),
  ).join("");
};

/** Puts a style on text, or takes styles off when all of it has this one already. */
export const toggleStyle = (text: string, style: LetterStyle): string =>
  text.trim() && applyStyle(text, style) === text
    ? toPlain(text)
    : applyStyle(text, style);
