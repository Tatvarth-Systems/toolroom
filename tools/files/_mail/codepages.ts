/** Names that browsers have for the code pages of Windows. */
const LABELS: Readonly<Record<number, string>> = {
  866: "ibm866",
  874: "windows-874",
  932: "shift_jis",
  936: "gbk",
  949: "euc-kr",
  950: "big5",
  1200: "utf-16le",
  1201: "utf-16be",
  10000: "macintosh",
  20866: "koi8-r",
  20932: "euc-jp",
  21866: "koi8-u",
  50220: "iso-2022-jp",
  50221: "iso-2022-jp",
  50222: "iso-2022-jp",
  51932: "euc-jp",
  51949: "euc-kr",
  54936: "gb18030",
  65001: "utf-8",
};

/** Code pages by the language part of a Windows locale, for those that don't use Western European. */
const LANGUAGES: Readonly<Record<number, number>> = {
  0x01: 1256,
  0x02: 1251,
  0x04: 936,
  0x05: 1250,
  0x08: 1253,
  0x0d: 1255,
  0x0e: 1250,
  0x11: 932,
  0x12: 949,
  0x15: 1250,
  0x18: 1250,
  0x19: 1251,
  0x1b: 1250,
  0x1e: 874,
  0x1f: 1254,
  0x22: 1251,
  0x23: 1251,
  0x24: 1250,
  0x25: 1257,
  0x26: 1257,
  0x27: 1257,
  0x29: 1256,
  0x2a: 1258,
};

/** Finds the code page that Windows uses for a locale. */
export const pageOfLocale = (locale: number): number => {
  // Taiwan, Hong Kong and Macau write traditional characters.
  if ([0x0404, 0x0c04, 0x1404].includes(locale)) return 950;
  return LANGUAGES[locale & 0x3ff] ?? 1252;
};

/** Gives the reader for a code page; one that browsers don't know is read as Western European. */
export const decoderFor = (page: number): TextDecoder => {
  const label =
    LABELS[page] ??
    (page >= 1250 && page <= 1258
      ? `windows-${page}`
      : page >= 28591 && page <= 28606
        ? `iso-8859-${page - 28590}`
        : "windows-1252");
  try {
    return new TextDecoder(label);
  } catch {
    return new TextDecoder("windows-1252");
  }
};

/** Reads text as UTF-8 if it is valid, or else in the given code page. */
export const decodeText = (bytes: Uint8Array, page: number): string => {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return decoderFor(page).decode(bytes);
  }
};
