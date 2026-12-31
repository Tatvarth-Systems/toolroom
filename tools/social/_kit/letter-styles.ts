/** Letters of Unicode that look like a style, such as 𝗯𝗼𝗹𝗱. They are other characters, not formatting. */
type Alphabet = {
  /** Code points of the styled A, a and 0. */
  upper?: number;
  lower?: number;
  digit?: number;
  /** Letters that Unicode has in another place. */
  except?: Readonly<Record<string, string>>;
};

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";

/** Pairs plain letters with styled ones that have no order in Unicode. */
const pair = (plain: string, styled: string): Record<string, string> => {
  const other = Array.from(styled);
  return Object.fromEntries(
    Array.from(plain, (letter, index) => [letter, other[index]]),
  );
};

const RAISED_LOWER = pair(
  "abcdefghijklmnoprstuvwxyz",
  "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ",
);

const ALPHABETS = {
  "bold-sans": { upper: 0x1d5d4, lower: 0x1d5ee, digit: 0x1d7ec },
  "italic-sans": { upper: 0x1d608, lower: 0x1d622 },
  "bold-italic-sans": { upper: 0x1d63c, lower: 0x1d656 },
  bold: { upper: 0x1d400, lower: 0x1d41a, digit: 0x1d7ce },
  italic: { upper: 0x1d434, lower: 0x1d44e, except: { h: "ℎ" } },
  "bold-italic": { upper: 0x1d468, lower: 0x1d482 },
  mono: { upper: 0x1d670, lower: 0x1d68a, digit: 0x1d7f6 },
  sans: { upper: 0x1d5a0, lower: 0x1d5ba, digit: 0x1d7e2 },
  script: {
    upper: 0x1d49c,
    lower: 0x1d4b6,
    except: pair("BEFHILMRego", "ℬℰℱℋℐℒℳℛℯℊℴ"),
  },
  "bold-script": { upper: 0x1d4d0, lower: 0x1d4ea },
  fraktur: {
    upper: 0x1d504,
    lower: 0x1d51e,
    except: pair("CHIRZ", "ℭℌℑℜℨ"),
  },
  "bold-fraktur": { upper: 0x1d56c, lower: 0x1d586 },
  double: {
    upper: 0x1d538,
    lower: 0x1d552,
    digit: 0x1d7d8,
    except: pair("CHNPQRZ", "ℂℍℕℙℚℝℤ"),
  },
  wide: { upper: 0xff21, lower: 0xff41, digit: 0xff10 },
  circled: {
    upper: 0x24b6,
    lower: 0x24d0,
    except: pair(DIGITS, "⓪①②③④⑤⑥⑦⑧⑨"),
  },
  "circled-dark": {
    upper: 0x1f150,
    lower: 0x1f150,
    except: pair(DIGITS, "⓿❶❷❸❹❺❻❼❽❾"),
  },
  squared: { upper: 0x1f130, lower: 0x1f130 },
  "squared-dark": { upper: 0x1f170, lower: 0x1f170 },
  "small-caps": {
    except: pair("abcdefghijklmnopqrstuvwyz", "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡʏᴢ"),
  },
  raised: {
    except: {
      ...RAISED_LOWER,
      // Capitals that Unicode lacks or that fonts rarely have are written small.
      ...pair("CFQSXYZ", "ᶜᶠQˢˣʸᶻ"),
      ...pair("ABDEGHIJKLMNOPRTUVW", "ᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ"),
      ...pair(`${DIGITS}+-=()`, "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾"),
    },
  },
  lowered: {
    except: pair(
      `aehijklmnoprstuvx${DIGITS}+-=()`,
      "ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎",
    ),
  },
} as const satisfies Record<string, Alphabet>;

/** Marks that are put behind each letter and drawn through, below or above it. */
const LINES = {
  strike: "\u0336",
  slash: "\u0338",
  wave: "\u0334",
  underline: "\u0332",
  "underline-double": "\u0333",
  overline: "\u0305",
} as const;

export type LetterStyle = keyof typeof ALPHABETS | keyof typeof LINES;
export type LineStyle = keyof typeof LINES;

/** Tells whether a style is a line instead of other letters. */
const isLine = (style: LetterStyle): style is LineStyle => style in LINES;

/** Finds the styled form of one plain letter or digit. */
const styleLetter = (letter: string, alphabet: Alphabet): string => {
  const own = alphabet.except?.[letter];
  if (own) return own;
  for (const [plain, first] of [
    [UPPER, alphabet.upper],
    [LOWER, alphabet.lower],
    [DIGITS, alphabet.digit],
  ] as const) {
    const place = plain.indexOf(letter);
    if (place >= 0 && first !== undefined)
      return String.fromCodePoint(first + place);
  }
  return letter;
};

/** Styles whose digits and signs are used on their own, as in m² or ①, and so aren't decoration for sure. */
const SIGNS: ReadonlySet<string> = new Set([
  "circled",
  "circled-dark",
  "raised",
  "lowered",
]);

/** Lists the styled letters of all alphabets with the plain ones they stand for. */
const pairs = (letters: string, only: (name: string) => boolean) =>
  Object.entries(ALPHABETS)
    .filter(([name]) => only(name))
    .flatMap(([, alphabet]) =>
      Array.from(letters, (letter): [string, string] => [
        styleLetter(letter, alphabet),
        letter,
      ]).filter(([styled, letter]) => styled !== letter),
    );

/** Leads from styled letters back to plain ones. The last entry wins, so capitals come last. */
const BACK: ReadonlyMap<string, string> = new Map([
  ...pairs(LOWER, (name) => name !== "raised"),
  ...pairs(UPPER, (name) => name !== "raised"),
  ...pairs(DIGITS, (name) => !SIGNS.has(name)),
  ...pairs(UPPER, (name) => name === "raised"),
  ...pairs(LOWER, (name) => name === "raised"),
]);

/** Leads back from digits and signs such as ² and ①. */
const SIGNS_BACK: ReadonlyMap<string, string> = new Map(
  pairs(`${DIGITS}+-=()`, (name) => SIGNS.has(name)),
);

/** Counts the marks on a letter without the lines that this kit draws, each taken once. */
export const countAccents = (marks: string): number =>
  marks.length -
  Object.values(LINES).filter((line) => marks.includes(line)).length;

/** Small capitals that can't be mistaken for anything else. The one for q is also a letter of Navajo. */
const SMALL_CAPITALS = /[ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘʀꜱᴛᴜᴠᴡʏᴢ]/u;

const ALL_LINES = new RegExp(`[${Object.values(LINES).join("")}]`, "gu");

/** Turns styled letters back into plain ones and takes out lines through or around them. */
export const toPlain = (text: string, withSigns = false): string => {
  const isSmall = SMALL_CAPITALS.test(text);
  return Array.from(
    // An accent or a sign such as ≠ may be stored in two parts, which belong together.
    text.normalize("NFC").replace(ALL_LINES, ""),
    (letter) =>
      letter === "ǫ" && !isSmall
        ? letter
        : (BACK.get(letter) ??
          (withSigns ? SIGNS_BACK.get(letter) : undefined) ??
          letter),
  ).join("");
};

/** Tells whether text contains styled letters or lines. */
export const hasStyle = (text: string): boolean =>
  toPlain(text) !== text.normalize("NFC");

/** Draws a line through or around each letter, and on request through the spaces between them. */
export const applyLine = (
  text: string,
  style: LineStyle,
  throughSpaces = false,
): string =>
  text.replace(
    throughSpaces ? /[^\n\p{M}]\p{M}*/gu : /[^\s\p{M}]\p{M}*/gu,
    (letter) =>
      letter.includes(LINES[style]) ? letter : letter + LINES[style],
  );

/** Writes text in a style. Letters that the style lacks, such as Hindi ones, stay as they are. */
export const applyStyle = (text: string, style: LetterStyle): string => {
  if (isLine(style)) return applyLine(text, style);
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

/** Lists the English letters and digits of a text that a style has no form for. */
export const missingLetters = (text: string, style: LetterStyle): string[] =>
  isLine(style)
    ? []
    : [
        ...new Set(
          Array.from(toPlain(text)).filter(
            (letter) =>
              /[a-z0-9]/i.test(letter) &&
              styleLetter(letter, ALPHABETS[style]) === letter &&
              // A small x looks the same as a small capital X.
              !(style === "small-caps" && /[A-Zx]/.test(letter)),
          ),
        ),
      ];
