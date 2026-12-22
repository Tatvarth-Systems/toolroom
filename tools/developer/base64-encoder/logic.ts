import {
  fromBase64,
  toBase64,
  utf8Decode,
  utf8Encode,
  type Bytes,
} from "../_kit/bytes";
import { detectFileType, type FileType } from "../_kit/file-type";
import { success, type Result } from "../_kit/result";

export type EncodeOptions = {
  urlSafe: boolean;
  padding: boolean;
  /** Breaks lines at 76 characters, as email (MIME) expects. */
  wrap: boolean;
};

export type DecodedBase64 = {
  bytes: Bytes;
  /** The bytes as text, or null when they aren't UTF-8 text. */
  text: string | null;
  /** The type named by a data URI, or recognised from the first bytes. */
  type: FileType | undefined;
};

/** Encodes bytes as Base64 with the chosen alphabet, padding and line length. */
export const encodeBytes = (
  bytes: Uint8Array,
  { urlSafe, padding, wrap }: EncodeOptions,
): string => {
  const encoded = toBase64(bytes, { urlSafe, padding });
  return wrap ? encoded.replace(/(.{76})(?=.)/g, "$1\n") : encoded;
};

/** Encodes text as Base64 through UTF-8, so every script and emoji survives. */
export const encodeText = (text: string, options: EncodeOptions): string =>
  encodeBytes(utf8Encode(text), options);

/** Builds a data URI for a file, for use in HTML and CSS. */
export const toDataUri = (bytes: Uint8Array, mime: string): string =>
  `data:${mime || "application/octet-stream"};base64,${toBase64(bytes)}`;

/** Returns whether bytes hold control characters that real text doesn't have. */
const looksBinary = (text: string): boolean =>
  /[\u0000-\u0008\u000e-\u001a\u001c-\u001f]/.test(text);

/** Decodes Base64 or a data URI, working out whether it holds text or a file. */
export const decodeBase64 = (input: string): Result<DecodedBase64> => {
  const uri = /^\s*data:([^;,]*)[^,]*;base64,/i.exec(input);
  const decoded = fromBase64(uri ? input.slice(uri[0].length) : input);
  if (!decoded.ok) return decoded;
  const bytes = decoded.value;
  const text = utf8Decode(bytes);
  const detected = detectFileType(bytes);
  const mime = uri?.[1].toLowerCase();
  return success({
    bytes,
    text: text !== null && !looksBinary(text) ? text : null,
    type:
      detected ??
      (mime
        ? {
            mime,
            extension: mime === "image/svg+xml" ? "svg" : "bin",
            name: mime,
          }
        : undefined),
  });
};
