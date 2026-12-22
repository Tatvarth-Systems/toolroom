/** International Morse code (ITU-R M.1677-1), plus a few common extras, in both directions. */

const CODES: Readonly<Record<string, string>> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "'": ".----.",
  "/": "-..-.",
  "(": "-.--.",
  ")": "-.--.-",
  ":": "---...",
  "=": "-...-",
  "+": ".-.-.",
  "-": "-....-",
  '"': ".-..-.",
  "@": ".--.-.",
  É: "..-..",
  // Not in the ITU list, but widely used.
  "!": "-.-.--",
  "&": ".-...",
  ";": "-.-.-.",
  _: "..--.-",
  $: "...-..-",
  Ä: ".-.-",
  Ö: "---.",
  Ü: "..--",
  Ñ: "--.--",
};

/** Codes that are only ever read, such as SOS sent as one signal without gaps. */
const READ_ONLY: Readonly<Record<string, string>> = { "...---...": "SOS" };

const LETTERS = new Map(
  Object.entries(CODES).map(([letter, code]) => [code, letter]),
);
for (const [code, text] of Object.entries(READ_ONLY)) LETTERS.set(code, text);

/** Sort order for the chart: letters, then numbers, then punctuation (object keys would put numbers first). */
const chartRank = (char: string): number =>
  /[A-Z]/.test(char) ? 0 : /[0-9]/.test(char) ? 1 : /\p{L}/u.test(char) ? 3 : 2;

/** The Morse table, for showing as a reference: letters, numbers, then punctuation. */
export const MORSE_TABLE: readonly (readonly [string, string])[] =
  Object.entries(CODES).sort(
    ([a], [b]) => chartRank(a) - chartRank(b) || a.localeCompare(b),
  );

/** Typographic quotes and apostrophes written as the plain ones Morse has codes for. */
const PLAIN: Readonly<Record<string, string>> = {
  "‘": "'",
  "’": "'",
  "“": '"',
  "”": '"',
};

export type Encoded = { code: string; unknown: string[] };

/** Writes text in Morse: letters separated by spaces, words by " / ", lines kept. */
export const toMorse = (text: string): Encoded => {
  const unknown = new Set<string>();
  /** The code for one character, trying it without accents if it has none of its own. */
  const encode = (char: string): string => {
    const upper = (PLAIN[char] ?? char).toUpperCase();
    const code =
      CODES[upper] ?? CODES[upper.normalize("NFD").replace(/\p{M}/gu, "")];
    if (!code) unknown.add(char);
    return code ?? "";
  };
  const code = text
    .split("\n")
    .map((line) =>
      line
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => [...word].map(encode).filter(Boolean).join(" "))
        .filter(Boolean)
        .join(" / "),
    )
    .join("\n");
  return { code, unknown: [...unknown] };
};

export type Decoded = { text: string; unknown: string[] };

/** Reads Morse written with dots and dashes (or · • − _ –), letters split by spaces and words by / or | or wider gaps. */
export const fromMorse = (morse: string): Decoded => {
  const unknown = new Set<string>();
  const text = morse
    .replace(/[·•∙]/g, ".")
    .replace(/[−–—_]/g, "-")
    .split("\n")
    .map((line) =>
      line
        .trim()
        .split(/\s*[/|]\s*|\s{3,}/)
        .map((word) =>
          word
            .split(/\s+/)
            .filter(Boolean)
            .map((code) => {
              const letter = LETTERS.get(code);
              if (!letter) unknown.add(code);
              return letter ?? "�";
            })
            .join(""),
        )
        .filter(Boolean)
        .join(" "),
    )
    .join("\n");
  return { text, unknown: [...unknown] };
};

/** True when the input is written in dots and dashes rather than letters. */
export const looksLikeMorse = (text: string): boolean =>
  /[.\-·•−_–]/.test(text) && /^[\s.\-·•∙−–—_/|]+$/.test(text);
