/** Returns a file's name without its extension, falling back to "document". */
export const stem = (name: string): string =>
  name.replace(/\.pdf$/i, "").trim() || "document";

/** Makes a file name from the original one and what was done, e.g. "report-pages-1-3.pdf". */
export const outputName = (original: string, suffix: string): string =>
  `${stem(original)}-${suffix}.pdf`;

/** Takes characters out of a text that file systems refuse, and keeps it to a sensible length. */
export const safeName = (text: string): string =>
  text
    .normalize("NFC")
    .replace(/[\u0000-\u001f<>:"/\\|?*]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[. ]+|[. ]+$/g, "")
    .slice(0, 80)
    .trim();
