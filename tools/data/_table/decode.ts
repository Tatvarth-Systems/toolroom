export type DecodedText = {
  text: string;
  /** The encoding the bytes were read as, e.g. "UTF-8" or "Windows-1252". */
  encoding: string;
  /** True when the file started with a byte order mark. */
  bom: boolean;
};

/** Reads bytes as UTF-8, or as UTF-16 when a byte order mark says so, falling back to an older single-byte encoding. */
export const decodeBytes = (
  bytes: Uint8Array,
  fallback = "windows-1252",
): DecodedText => {
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return {
      text: new TextDecoder("utf-8").decode(bytes.subarray(3)),
      encoding: "UTF-8",
      bom: true,
    };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return {
      text: new TextDecoder("utf-16le").decode(bytes.subarray(2)),
      encoding: "UTF-16 LE",
      bom: true,
    };
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return {
      text: new TextDecoder("utf-16be").decode(bytes.subarray(2)),
      encoding: "UTF-16 BE",
      bom: true,
    };
  }
  try {
    return {
      text: new TextDecoder("utf-8", { fatal: true }).decode(bytes),
      encoding: "UTF-8",
      bom: false,
    };
  } catch {
    const decoder = new TextDecoder(fallback);
    return {
      text: decoder.decode(bytes),
      encoding: decoder.encoding.replace(/^windows/, "Windows"),
      bom: false,
    };
  }
};

/** Reads a file the visitor chose as text, working out its encoding. */
export const readFileText = async (file: Blob): Promise<DecodedText> =>
  decodeBytes(new Uint8Array(await file.arrayBuffer()));
