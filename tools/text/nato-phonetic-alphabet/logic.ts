/** The NATO (ICAO) spelling alphabet, with spoken numbers and symbols, in both directions. */

/** Code words with ICAO's spelling (Alfa, Juliett) and pronunciation, stressed part in capitals. */
export const LETTER_WORDS: readonly {
  letter: string;
  word: string;
  say: string;
}[] = [
  { letter: "A", word: "Alfa", say: "AL-fah" },
  { letter: "B", word: "Bravo", say: "BRAH-voh" },
  { letter: "C", word: "Charlie", say: "CHAR-lee" },
  { letter: "D", word: "Delta", say: "DELL-tah" },
  { letter: "E", word: "Echo", say: "ECK-oh" },
  { letter: "F", word: "Foxtrot", say: "FOKS-trot" },
  { letter: "G", word: "Golf", say: "GOLF" },
  { letter: "H", word: "Hotel", say: "hoh-TELL" },
  { letter: "I", word: "India", say: "IN-dee-ah" },
  { letter: "J", word: "Juliett", say: "JEW-lee-ett" },
  { letter: "K", word: "Kilo", say: "KEY-loh" },
  { letter: "L", word: "Lima", say: "LEE-mah" },
  { letter: "M", word: "Mike", say: "MIKE" },
  { letter: "N", word: "November", say: "no-VEM-ber" },
  { letter: "O", word: "Oscar", say: "OSS-cah" },
  { letter: "P", word: "Papa", say: "pah-PAH" },
  { letter: "Q", word: "Quebec", say: "keh-BECK" },
  { letter: "R", word: "Romeo", say: "ROW-me-oh" },
  { letter: "S", word: "Sierra", say: "see-AIR-rah" },
  { letter: "T", word: "Tango", say: "TANG-go" },
  { letter: "U", word: "Uniform", say: "YOU-nee-form" },
  { letter: "V", word: "Victor", say: "VIK-tah" },
  { letter: "W", word: "Whiskey", say: "WISS-key" },
  { letter: "X", word: "X-ray", say: "ECKS-ray" },
  { letter: "Y", word: "Yankee", say: "YANG-key" },
  { letter: "Z", word: "Zulu", say: "ZOO-loo" },
];

const PLAIN_NUMBERS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
];
/** How pilots and radio operators say numbers, so they can't be misheard. */
const RADIO_NUMBERS = [
  "Zero",
  "One",
  "Two",
  "Tree",
  "Fower",
  "Fife",
  "Six",
  "Seven",
  "Eight",
  "Niner",
];

const SYMBOLS: Readonly<Record<string, string>> = {
  "@": "at",
  ".": "dot",
  "-": "dash",
  _: "underscore",
  "/": "slash",
  "\\": "backslash",
  "+": "plus",
  "&": "and",
  "#": "hash",
  "*": "star",
  ":": "colon",
  ";": "semicolon",
  ",": "comma",
  "'": "apostrophe",
  '"': "quote",
  "!": "exclamation mark",
  "?": "question mark",
  "(": "open bracket",
  ")": "close bracket",
  "%": "percent",
  "=": "equals",
  $: "dollar",
  "₹": "rupee",
};

const WORDS = new Map(LETTER_WORDS.map(({ letter, word }) => [letter, word]));

export type SpellOptions = {
  /** Say numbers as pilots do: Tree, Fower, Fife, Niner. */
  radioNumbers: boolean;
  /** Say "capital" or "small" before letters, for codes where case matters, such as passwords. */
  markCase: boolean;
};

export type Spelled = { char: string; words: string };

/** Spells text character by character; spaces become null, characters without a word are kept as they are. */
export const spell = (
  text: string,
  options: SpellOptions,
): (Spelled | null)[] =>
  [...text.normalize("NFC")].map((char) => {
    if (/\s/.test(char)) return null;
    const upper = char.toUpperCase();
    const base = upper.normalize("NFD").replace(/\p{M}/gu, "");
    const word = WORDS.get(upper) ?? WORDS.get(base);
    if (word) {
      const lettered = /\p{Lu}/u.test(char) ? "capital" : "small";
      return { char, words: options.markCase ? `${lettered} ${word}` : word };
    }
    if (/^[0-9]$/.test(char))
      return {
        char,
        words: (options.radioNumbers ? RADIO_NUMBERS : PLAIN_NUMBERS)[
          Number(char)
        ],
      };
    return { char, words: SYMBOLS[char] ?? char };
  });

/** Writes spelled text as code words, with " / " between words. */
export const spellInline = (spelled: readonly (Spelled | null)[]): string =>
  spelled
    .map((item) => item?.words ?? "/")
    .join(" ")
    .replace(/(\s*\/\s*)+/g, " / ")
    .replace(/^ \/ | \/ $/g, "")
    .trim();

/** Writes spelled text one character per line, such as "B  Bravo". */
export const spellList = (spelled: readonly (Spelled | null)[]): string =>
  spelled
    .map((item) => (item ? `${item.char}  ${item.words}` : ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** Code words read back, including common variants such as Alpha, Juliet and Niner. */
const READ = new Map<string, string>([
  ...LETTER_WORDS.map(
    ({ letter, word }) =>
      [word.toLowerCase().replace("-", ""), letter] as const,
  ),
  ["alpha", "A"],
  ["juliet", "J"],
  ["whisky", "W"],
  ...PLAIN_NUMBERS.map(
    (word, digit) => [word.toLowerCase(), String(digit)] as const,
  ),
  ...RADIO_NUMBERS.map(
    (word, digit) => [word.toLowerCase(), String(digit)] as const,
  ),
  ["nought", "0"],
  ["oh", "0"],
  ...Object.entries(SYMBOLS)
    .filter(([, word]) => !word.includes(" "))
    .map(([symbol, word]) => [word, symbol] as const),
  ["hyphen", "-"],
  ["period", "."],
  ["point", "."],
]);

/** Reads code words back into text: "Bravo Oscar Two" becomes "BO2"; "/" or "space" marks a space. */
export const readBack = (text: string): { text: string; unknown: string[] } => {
  const unknown: string[] = [];
  let lower = false;
  let out = "";
  for (const raw of text.split(/[\s,]+/).filter(Boolean)) {
    const word = raw.toLowerCase().replace(/[-.]/g, "");
    if (raw === "/" || raw === "|" || word === "space") out += " ";
    else if (word === "capital") lower = false;
    else if (word === "small" || word === "lowercase") lower = true;
    else if (READ.has(word)) {
      const value = READ.get(word)!;
      out += lower ? value.toLowerCase() : value;
      lower = false;
    } else unknown.push(raw);
  }
  return { text: out.trim(), unknown };
};

/** True when most words in the text are spelling-alphabet words, so it should be read back. */
export const looksSpelled = (text: string): boolean => {
  const words = text.split(/[\s,/|]+/).filter(Boolean);
  if (words.length < 2) return false;
  const known = words.filter((word) => {
    const key = word.toLowerCase().replace(/[-.]/g, "");
    return READ.has(key) || key === "capital" || key === "small";
  });
  return known.length / words.length >= 0.6;
};
