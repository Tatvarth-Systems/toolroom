import type { DocumentView } from "./types";

/**
 * Characters the embedded PDF font can draw: Latin, Greek and Cyrillic letters, punctuation and
 * currency signs. Must match fonts/inter-*.ttf; pdf.test.ts compares the two.
 */
const DRAWABLE =
  /^[\n\x20-\x7E\u00A0-\u00AC\u00AE-\u0148\u014A-\u017F\u0375-\u0376\u037A-\u037D\u037F\u0384-\u038A\u038C\u038E-\u03A1\u03A3-\u03D7\u03DC-\u03DD\u03F0-\u03F6\u03F9-\u03FA\u03FC-\u045F\u0490-\u0491\u1E00-\u1E9B\u1E9D-\u1EFF\u2010-\u2015\u2018-\u201E\u2020-\u2022\u2026\u2030\u2032-\u2033\u2039-\u203A\u20A0-\u20AF\u20B1-\u20B5\u20B8-\u20BA\u20BC-\u20BF\u2116\u2122\u2190-\u2193\u2212\u2248\u2260\u2264-\u2265]$/;

/** Swaps look-alike characters people paste from other apps for ones the PDF font has. */
export const tidyText = (text: string): string =>
  text
    .normalize("NFC")
    .replace(/[\u2000-\u200A\u202F\u205F\u3000\t]/g, " ")
    .replace(/[\u00AD\u200B-\u200D\u2060\uFE0F\uFEFF]/g, "")
    .replace(/\r\n?/g, "\n");

/** Collects every piece of text in a view, whatever it is nested in, leaving out image data. */
const textsIn = (value: unknown): string[] => {
  if (typeof value === "string")
    return value.startsWith("data:") ? [] : [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(textsIn);
};

/** Finds the characters in some text that the PDF font can't draw, such as Hindi or Tamil letters. */
export const undrawableIn = (texts: readonly string[]): string[] => [
  ...new Set(
    texts
      .flatMap((text) => [...tidyText(text)])
      .filter((character) => !DRAWABLE.test(character)),
  ),
];

/** Finds the characters anywhere in a document that the PDF font can't draw. */
export const undrawable = (view: DocumentView): string[] =>
  undrawableIn(textsIn({ ...view, upi: view.upi?.caption }));

/** Names a file after the document, e.g. "INV-26-27-001.pdf", without characters file systems refuse. */
export const fileName = (view: DocumentView, extension: string): string => {
  const name = view.footer
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
  return `${name || "document"}.${extension}`;
};
