export const ENCODINGS = [
  { value: "utf-8", label: "UTF-8" },
  { value: "windows-1252", label: "Western European (Windows-1252, Latin-1)" },
  { value: "utf-16le", label: "UTF-16 LE" },
  { value: "utf-16be", label: "UTF-16 BE" },
  { value: "windows-1250", label: "Central European (Windows-1250)" },
  { value: "windows-1251", label: "Cyrillic (Windows-1251)" },
  { value: "windows-1253", label: "Greek (Windows-1253)" },
  { value: "windows-1254", label: "Turkish (Windows-1254)" },
  { value: "windows-1256", label: "Arabic (Windows-1256)" },
  { value: "shift_jis", label: "Japanese (Shift_JIS)" },
  { value: "gb18030", label: "Chinese Simplified (GBK, GB18030)" },
  { value: "big5", label: "Chinese Traditional (Big5)" },
  { value: "euc-kr", label: "Korean (EUC-KR)" },
  { value: "macintosh", label: "Mac Roman" },
] as const;

export type Encoding = (typeof ENCODINGS)[number]["value"];

export type Detection = {
  encoding: Encoding;
  /** "certain" for a byte order mark, "likely" for valid UTF-8 or UTF-16, "guess" otherwise. */
  confidence: "certain" | "likely" | "guess";
  bom: boolean;
  /** True when every byte is plain ASCII, so any encoding reads it the same. */
  ascii: boolean;
};

/** Works out which encoding a file most likely uses. */
export const detectEncoding = (bytes: Uint8Array): Detection => {
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return {
      encoding: "utf-8",
      confidence: "certain",
      bom: true,
      ascii: false,
    };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe)
    return {
      encoding: "utf-16le",
      confidence: "certain",
      bom: true,
      ascii: false,
    };
  if (bytes[0] === 0xfe && bytes[1] === 0xff)
    return {
      encoding: "utf-16be",
      confidence: "certain",
      bom: true,
      ascii: false,
    };

  const sample = bytes.subarray(0, 4096);
  let evenZeros = 0;
  let oddZeros = 0;
  sample.forEach((byte, index) => {
    if (byte === 0) {
      if (index % 2) oddZeros += 1;
      else evenZeros += 1;
    }
  });
  if (oddZeros > sample.length / 4 && evenZeros < sample.length / 20) {
    return {
      encoding: "utf-16le",
      confidence: "likely",
      bom: false,
      ascii: false,
    };
  }
  if (evenZeros > sample.length / 4 && oddZeros < sample.length / 20) {
    return {
      encoding: "utf-16be",
      confidence: "likely",
      bom: false,
      ascii: false,
    };
  }

  const ascii = bytes.every((byte) => byte < 0x80);
  if (ascii)
    return {
      encoding: "utf-8",
      confidence: "certain",
      bom: false,
      ascii: true,
    };
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return {
      encoding: "utf-8",
      confidence: "likely",
      bom: false,
      ascii: false,
    };
  } catch {
    return {
      encoding: "windows-1252",
      confidence: "guess",
      bom: false,
      ascii: false,
    };
  }
};

/** Reads bytes as text in the given encoding, dropping a byte order mark. */
export const decodeAs = (bytes: Uint8Array, encoding: Encoding): string =>
  new TextDecoder(encoding, { ignoreBOM: false }).decode(bytes);

/** Counts characters that couldn't be read in the chosen encoding (shown as �). */
export const countReplacement = (text: string): number => {
  let count = 0;
  for (const char of text) if (char === "\uFFFD") count += 1;
  return count;
};

/** Characters Windows-1252 puts in bytes 0x80–0x9F; the rest of 0xA0–0xFF match Unicode directly. */
const CP1252_HIGH = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008DŽ\u008F\u0090‘’“”•–—˜™š›œ\u009DžŸ";

/** Maps each character Windows-1252 can produce back to its byte, for undoing mis-decoded text. */
const CP1252_BYTES = (() => {
  const map = new Map<string, number>();
  for (let byte = 0x80; byte <= 0x9f; byte += 1) {
    map.set(CP1252_HIGH[byte - 0x80], byte);
    // Some programs show these bytes as control characters instead.
    map.set(String.fromCharCode(byte), byte);
  }
  for (let byte = 0xa0; byte <= 0xff; byte += 1)
    map.set(String.fromCharCode(byte), byte);
  return map;
})();

const utf8 = new TextDecoder("utf-8", { fatal: true });

/** Returns how many continuation bytes a UTF-8 lead byte needs, or -1 if it can't start a character. */
const sequenceLength = (byte: number): number => {
  // 0xC6–0xCD and 0xD5, 0xD6 and 0xDC–0xDF lead to phonetic signs and scripts that files hardly hold,
  // while É” or Ü“ at the end of a quoted word is common.
  if (
    (byte >= 0xc2 && byte <= 0xc5) ||
    (byte >= 0xce && byte <= 0xd4) ||
    (byte >= 0xd7 && byte <= 0xdb)
  )
    return 1;
  if (byte >= 0xe0 && byte <= 0xef) return 2;
  if (byte >= 0xf0 && byte <= 0xf4) return 3;
  return -1;
};

const PUNCTUATION = /^[‚„…‘’“”•–—™‹›«»]+$/;

/** Tells whether a sequence could also be correct text: a word that ends in an accented letter, then a quote, dash, … or ™. */
const isDoubtful = (chars: readonly string[], start: number, end: number) =>
  PUNCTUATION.test(chars.slice(start + 1, end).join("")) &&
  !/\p{L}/u.test(chars[end] ?? "") &&
  (chars[start] === chars[start].toLowerCase() ||
    /[\p{Lu}“„‘«]/u.test(chars[start - 1] ?? ""));

/** Repairs one pass of mojibake: UTF-8 text that was read as Windows-1252, such as "Ã©" for "é" or "â‚¹" for "₹". */
const repairOnce = (
  text: string,
  doubtful: boolean,
): { text: string; fixed: number } => {
  const chars = [...text];
  let out = "";
  let fixed = 0;
  for (let index = 0; index < chars.length; index += 1) {
    const lead = CP1252_BYTES.get(chars[index]);
    const extra = lead === undefined ? -1 : sequenceLength(lead);
    if (
      lead !== undefined &&
      extra > 0 &&
      index + extra < chars.length &&
      (doubtful || !isDoubtful(chars, index, index + extra + 1))
    ) {
      const bytes = [lead];
      for (let offset = 1; offset <= extra; offset += 1) {
        const byte = CP1252_BYTES.get(chars[index + offset]);
        if (byte === undefined || byte < 0x80 || byte > 0xbf) break;
        bytes.push(byte);
      }
      if (bytes.length === extra + 1) {
        try {
          out += utf8.decode(new Uint8Array(bytes));
          fixed += 1;
          index += extra;
          continue;
        } catch {
          // Not a real UTF-8 sequence: keep the characters as they are.
        }
      }
    }
    out += chars[index];
  }
  return { text: out, fixed };
};

/** Repairs mojibake, including text that was garbled twice; returns how many characters were restored. */
export const repairMojibake = (
  text: string,
): { text: string; fixed: number } => {
  let current = text;
  let total = 0;
  for (let pass = 0; pass < 3; pass += 1) {
    // Sequences that could be correct text are only repaired when the rest shows that the text is garbled.
    if (!repairOnce(current, false).fixed) break;
    const result = repairOnce(current, true);
    current = result.text;
    total += result.fixed;
  }
  return { text: current, fixed: total };
};
