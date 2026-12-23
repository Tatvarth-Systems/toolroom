/**
 * Letters and signs that the fonts hold: Latin, Greek and Cyrillic, punctuation, currencies and
 * arrows. letters.test.ts compares this list with the font files.
 */
const HELD =
  /^[\u0020-\u007E\u00A0-\u024F\u0370-\u0377\u037A-\u037F\u0384-\u038A\u038C\u038E-\u03A1\u03A3-\u045F\u0490-\u0491\u1E00-\u1EFF\u2010-\u2015\u2018-\u2022\u2026\u2030\u2032-\u2033\u2039-\u203A\u20A0-\u20BE\u2116\u2122\u2190-\u2193\u2212\u2248\u2260\u2264-\u2265]*$/;

/** Swaps look-alikes from other programs for the usual signs and takes out invisible ones that no font draws. */
export const tidyLine = (text: string): string =>
  text
    .normalize("NFC")
    .replace(/[\u2000-\u200A\u202F\u205F\u3000\t]/g, " ")
    // Joiners matter in Indian scripts and Arabic, so they stay there.
    .replace(/[\u00AD\u200B\u2060\uFEFF]/g, "");

/** Whether every letter of some text is in the fonts, so that it can be written as text. The rest is put in as a picture. */
export const isWritable = (text: string): boolean => HELD.test(tidyLine(text));
