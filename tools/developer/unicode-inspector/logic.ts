export type FindingKind =
  | "invisible"
  | "direction"
  | "control"
  | "space"
  | "punctuation"
  | "lookalike"
  | "damaged";

export type Special = {
  kind: FindingKind;
  name: string;
  /** Short label shown in the text where the character is. */
  label: string;
  /** What to put in its place when cleaning; "" removes it. */
  plain: string;
};

export type Finding = Special & {
  /** Such as U+200B. */
  code: string;
  char: string;
  count: number;
  /** The first few places, as line and column. */
  places: { line: number; column: number }[];
};

/** A run of ordinary text, or one special character. */
export type Segment = { text: string; special?: Special & { code: string } };

export type Inspection = {
  findings: Finding[];
  segments: Segment[];
  /** Text hidden in invisible tag characters, if there is any. */
  hidden: string;
  /** Letters written as a base letter plus a separate accent, which could be one character. */
  decomposed: boolean;
  sizes: {
    characters: number;
    codePoints: number;
    utf16: number;
    utf8: number;
  };
};

export type CleanOptions = Record<
  "invisible" | "spaces" | "punctuation" | "lookalikes" | "compose",
  boolean
>;

const PLACES_SHOWN = 3;

/** Describes invisible characters by number. */
const NAMED: Record<number, [FindingKind, string, string, string]> = {
  0xad: ["invisible", "Soft hyphen", "SHY", ""],
  0x34f: ["invisible", "Combining grapheme joiner", "CGJ", ""],
  0x61c: ["direction", "Arabic letter mark", "ALM", ""],
  0x115f: ["invisible", "Hangul filler", "HF", ""],
  0x1160: ["invisible", "Hangul filler", "HF", ""],
  0x180e: ["invisible", "Mongolian vowel separator", "MVS", ""],
  0x200b: ["invisible", "Zero-width space", "ZWSP", ""],
  0x200c: ["invisible", "Zero-width non-joiner", "ZWNJ", ""],
  0x200d: ["invisible", "Zero-width joiner", "ZWJ", ""],
  0x200e: ["direction", "Left-to-right mark", "LRM", ""],
  0x200f: ["direction", "Right-to-left mark", "RLM", ""],
  0x202a: ["direction", "Left-to-right embedding", "LRE", ""],
  0x202b: ["direction", "Right-to-left embedding", "RLE", ""],
  0x202c: ["direction", "End of direction change", "PDF", ""],
  0x202d: ["direction", "Left-to-right override", "LRO", ""],
  0x202e: ["direction", "Right-to-left override", "RLO", ""],
  0x2060: ["invisible", "Word joiner", "WJ", ""],
  0x2061: ["invisible", "Invisible maths sign", "INV", ""],
  0x2062: ["invisible", "Invisible maths sign", "INV", ""],
  0x2063: ["invisible", "Invisible maths sign", "INV", ""],
  0x2064: ["invisible", "Invisible maths sign", "INV", ""],
  0x2066: ["direction", "Left-to-right isolate", "LRI", ""],
  0x2067: ["direction", "Right-to-left isolate", "RLI", ""],
  0x2068: ["direction", "First strong isolate", "FSI", ""],
  0x2069: ["direction", "End of isolate", "PDI", ""],
  0x2065: ["invisible", "Unassigned invisible character", "INV", ""],
  0x2800: ["space", "Blank Braille pattern", "BRB", " "],
  0x3164: ["invisible", "Hangul filler", "HF", ""],
  0xfeff: ["invisible", "Byte order mark", "BOM", ""],
  0xfff9: ["invisible", "Ruby text mark", "RUBY", ""],
  0xfffa: ["invisible", "Ruby text mark", "RUBY", ""],
  0xfffb: ["invisible", "Ruby text mark", "RUBY", ""],
  0xffa0: ["invisible", "Hangul filler", "HF", ""],
  0xa0: ["space", "No-break space", "NBSP", " "],
  0x1680: ["space", "Ogham space", "SP", " "],
  0x2007: ["space", "Figure space", "SP", " "],
  0x2009: ["space", "Thin space", "SP", " "],
  0x200a: ["space", "Hair space", "SP", " "],
  0x2028: ["space", "Line separator", "LS", "\n"],
  0x2029: ["space", "Paragraph separator", "PS", "\n"],
  0x202f: ["space", "Narrow no-break space", "NNBSP", " "],
  0x205f: ["space", "Maths space", "SP", " "],
  0x3000: ["space", "Wide space", "SP", " "],
  0x2010: ["punctuation", "Typographic hyphen", "‐", "-"],
  0x2011: ["punctuation", "No-break hyphen", "‑", "-"],
  0x2012: ["punctuation", "Figure dash", "‒", "-"],
  0x2013: ["punctuation", "En dash", "–", "-"],
  0x2014: ["punctuation", "Em dash", "—", "-"],
  0x2015: ["punctuation", "Long dash", "―", "-"],
  0x2212: ["punctuation", "Minus sign", "−", "-"],
  0x2018: ["punctuation", "Curly single quote", "‘", "'"],
  0x2019: ["punctuation", "Curly single quote or apostrophe", "’", "'"],
  0x201a: ["punctuation", "Low single quote", "‚", "'"],
  0x201b: ["punctuation", "Curly single quote", "‛", "'"],
  0x201c: ["punctuation", "Curly double quote", "“", '"'],
  0x201d: ["punctuation", "Curly double quote", "”", '"'],
  0x201e: ["punctuation", "Low double quote", "„", '"'],
  0x201f: ["punctuation", "Curly double quote", "‟", '"'],
  0x2032: ["punctuation", "Prime", "′", "'"],
  0x2033: ["punctuation", "Double prime", "″", '"'],
  0x2026: ["punctuation", "Ellipsis", "…", "..."],
  0xfffd: ["damaged", "Replacement character, where text was lost", "�", "�"],
};

/** Cyrillic and Greek letters next to the Latin letters they look like. */
const LOOKALIKES = new Map(
  [
    ..."аaеeоoрpсcуyхxіiјjѕsԁdһhӏlԛqԝwАAВBЕEЅSІIЈJКKМMНHОOРPСCТTУYХXԌGԚQԜW".matchAll(
      /(.)(.)/gu,
    ),
    ..."οoνvαaρpιiκkυuΑAΒBΕEΖZΗHΙIΚKΜMΝNΟOΡPΤTΥYΧX".matchAll(/(.)(.)/gu),
  ].map((pair) => [pair[1], pair[2]]),
);

const PICTURE = /\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u{fe0f}/u;
/** Scripts in which joiners change how letters are drawn, so they belong there. */
const JOINING =
  /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mongolian}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/** Writes a character's number, such as U+200B. */
export const codeText = (char: string): string =>
  `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`;

/** Decides whether the character at an index is special, using the ones beside it. */
const classify = (
  chars: readonly string[],
  index: number,
): Special | undefined => {
  const char = chars[index];
  const code = char.codePointAt(0)!;
  const previous = chars[index - 1] ?? "";
  if (code >= 0x20 && code < 0x7f) return undefined;
  if (code === 0x200d || code === 0x200c) {
    // Joiners hold family emoji together and shape letters in many scripts.
    if (
      code === 0x200d &&
      PICTURE.test(previous) &&
      PICTURE.test(chars[index + 1] ?? "")
    )
      return undefined;
    if (JOINING.test(previous)) return undefined;
  }
  const named = NAMED[code];
  if (named) {
    const [kind, name, label, plain] = named;
    return { kind, name, label, plain };
  }
  if (code >= 0x2000 && code <= 0x2006)
    return {
      kind: "space",
      name: "Typographic space",
      label: "SP",
      plain: " ",
    };
  // Old formatting codes, and marks that only structure sheet music.
  if (
    (code >= 0x206a && code <= 0x206f) ||
    (code >= 0x1d173 && code <= 0x1d17a)
  )
    return {
      kind: "invisible",
      name: "Invisible formatting code",
      label: "FMT",
      plain: "",
    };
  if (code < 0x20 || (code >= 0x7f && code < 0xa0))
    return "\t\n\r".includes(char)
      ? undefined
      : {
          kind: "control",
          name: "Control character",
          label: codeText(char).slice(2),
          plain: "",
        };
  if (code >= 0xe0000 && code <= 0xe007f) {
    // Flags such as Scotland's are a black flag followed by tags.
    for (let i = index - 1; i >= 0 && index - i < 8; i--) {
      if (chars[i] === "🏴") return undefined;
      const tag = chars[i].codePointAt(0)!;
      if (tag < 0xe0000 || tag > 0xe007f) break;
    }
    return {
      kind: "invisible",
      name: "Hidden tag character",
      label: "TAG",
      plain: "",
    };
  }
  const selector =
    (code >= 0xfe00 && code <= 0xfe0f) || (code >= 0xe0100 && code <= 0xe01ef);
  // One selector after a visible character picks its style; more than one hides data.
  if (
    selector &&
    (!previous || /[\s\u{fe00}-\u{fe0f}\u{e0100}-\u{e01ef}]/u.test(previous))
  )
    return {
      kind: "invisible",
      name: "Stray variation selector",
      label: "VS",
      plain: "",
    };
  if ((code >= 0xe000 && code <= 0xf8ff) || code >= 0xf0000)
    return {
      kind: "damaged",
      name: "Private character, shown only by its own font",
      label: "PUA",
      plain: char,
    };
  return undefined;
};

/** Finds the places of look-alike letters: those in a word that also has Latin letters. */
const findLookalikes = (text: string): Set<number> => {
  const found = new Set<number>();
  for (const word of text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) {
    if (!/\p{Script=Latin}/u.test(word[0])) continue;
    let at = word.index;
    for (const char of word[0]) {
      if (LOOKALIKES.has(char)) found.add(at);
      at += char.length;
    }
  }
  return found;
};

/** Finds characters that can't be seen, are easily mistaken for others or cause trouble in code. */
export const inspectText = (text: string): Inspection => {
  const chars = [...text];
  const lookalikes = findLookalikes(text);
  const findings = new Map<string, Finding>();
  const segments: Segment[] = [];
  let hidden = "";
  let ordinary = "";
  let [line, column, offset] = [1, 1, 0];

  chars.forEach((char, index) => {
    const special: Special | undefined = lookalikes.has(offset)
      ? {
          kind: "lookalike",
          name: `${/\p{Script=Greek}/u.test(char) ? "Greek" : "Cyrillic"} letter that looks like "${LOOKALIKES.get(char)}"`,
          label: char,
          plain: LOOKALIKES.get(char)!,
        }
      : classify(chars, index);
    if (special) {
      const code = codeText(char);
      if (ordinary) segments.push({ text: ordinary });
      ordinary = "";
      segments.push({ text: char, special: { ...special, code } });
      const finding = findings.get(char) ?? {
        ...special,
        code,
        char,
        count: 0,
        places: [],
      };
      finding.count += 1;
      if (finding.places.length < PLACES_SHOWN)
        finding.places.push({ line, column });
      findings.set(char, finding);
      const tag = char.codePointAt(0)! - 0xe0000;
      if (tag >= 0x20 && tag < 0x7f) hidden += String.fromCharCode(tag);
    } else ordinary += char;
    if (char === "\n") [line, column] = [line + 1, 1];
    else column += 1;
    offset += char.length;
  });
  if (ordinary) segments.push({ text: ordinary });

  return {
    findings: [...findings.values()],
    segments,
    hidden,
    decomposed: text.normalize("NFC") !== text,
    sizes: {
      characters: [...new Intl.Segmenter().segment(text)].length,
      codePoints: chars.length,
      utf16: text.length,
      utf8: new TextEncoder().encode(text).length,
    },
  };
};

const CLEANED_BY: Partial<Record<FindingKind, keyof CleanOptions>> = {
  invisible: "invisible",
  direction: "invisible",
  control: "invisible",
  space: "spaces",
  punctuation: "punctuation",
  lookalike: "lookalikes",
};

/** Replaces or removes the chosen kinds of special characters and leaves everything else. */
export const cleanText = (
  segments: readonly Segment[],
  options: CleanOptions,
): string => {
  const cleaned = segments
    .map(({ text, special }) => {
      const option = special && CLEANED_BY[special.kind];
      return option && options[option] ? special.plain : text;
    })
    .join("");
  return options.compose ? cleaned.normalize("NFC") : cleaned;
};

export type CharacterRow = {
  char: string;
  code: string;
  /** Bytes in UTF-8, as hex. */
  utf8: string;
  script: string;
};

/** Describes the first characters of a text one by one. */
export const listCharacters = (text: string, limit: number): CharacterRow[] =>
  [...text.slice(0, limit * 2)].slice(0, limit).map((char) => ({
    char,
    code: codeText(char),
    utf8: [...new TextEncoder().encode(char)]
      .map((byte) => byte.toString(16).toUpperCase().padStart(2, "0"))
      .join(" "),
    script: TYPES.find(([test]) => test.test(char))?.[1] ?? "Other",
  }));

const TYPES: [RegExp, string][] = [
  [/\p{Script=Latin}/u, "Latin letter"],
  [/\p{Script=Devanagari}/u, "Devanagari"],
  [/\p{Script=Cyrillic}/u, "Cyrillic letter"],
  [/\p{Script=Greek}/u, "Greek letter"],
  [/\p{Script=Arabic}/u, "Arabic"],
  [/\p{Script=Han}/u, "Chinese character"],
  [/\p{Nd}/u, "Digit"],
  [/\p{L}/u, "Letter"],
  [/\p{M}/u, "Accent or vowel sign"],
  [
    /\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}/u,
    "Emoji or symbol",
  ],
  [/\p{P}/u, "Punctuation"],
  [/\p{Sc}/u, "Currency sign"],
  [/\p{S}/u, "Symbol"],
  [/\p{Z}|[\t\n\r]/u, "Space or line break"],
  [/\p{C}/u, "Invisible or control"],
];
