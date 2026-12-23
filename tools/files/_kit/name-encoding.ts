/** Ways to read file names that a ZIP stores without saying how. */
export const NAME_ENCODINGS = [
  { value: "auto", label: "Automatic" },
  { value: "utf-8", label: "Unicode (UTF-8)" },
  { value: "windows-1252", label: "Western European" },
  { value: "ibm866", label: "Cyrillic (DOS)" },
  { value: "windows-1251", label: "Cyrillic (Windows)" },
  { value: "shift_jis", label: "Japanese" },
  { value: "gb18030", label: "Chinese, simplified" },
  { value: "big5", label: "Chinese, traditional" },
  { value: "euc-kr", label: "Korean" },
] as const;

export type NameEncoding = (typeof NAME_ENCODINGS)[number]["value"];

/** Reads a name whose encoding the ZIP doesn't state. Undefined leaves it to the old standard, IBM code page 437. */
export const decodeName = (
  bytes: Uint8Array,
  encoding: NameEncoding,
): string | undefined => {
  if (encoding !== "auto") return new TextDecoder(encoding).decode(bytes);
  try {
    // Text in another encoding is hardly ever valid UTF-8 by chance.
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
};
