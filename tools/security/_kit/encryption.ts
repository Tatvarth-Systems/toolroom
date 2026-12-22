import {
  concatBytes,
  utf8Encode,
  type Bytes,
} from "@/tools/developer/_kit/bytes";
import { randomBytes } from "@/tools/developer/_kit/random";
import { failure, success, type Result } from "@/tools/developer/_kit/result";

/*
 * Format of everything the encryption tools write. It is described on the File Encryption page and
 * mirrored in text-encryption/opener.ts, so a change needs a new version number, never an edit.
 *
 *   4 bytes   "TRE1"
 *   1 byte    kind: 1 text, 2 file
 *   4 bytes   PBKDF2-SHA-256 rounds, big-endian
 *   16 bytes  salt
 *   7 bytes   start of every nonce
 *   records   each up to 1 MiB of data, encrypted with AES-256-GCM, followed by its 16-byte tag
 *
 * The nonce of a record is those 7 bytes, the record's number (4 bytes, big-endian) and 1 for the
 * last record or 0 for the others. The 32 bytes before the records are authenticated with each one.
 * So records can't be changed, reordered, repeated or cut off without decryption failing.
 */
const MAGIC = utf8Encode("TRE1");
export const HEADER_SIZE = 32;
const TAG_SIZE = 16;
export const RECORD_SIZE = 1024 * 1024;
/** OWASP's recommendation for PBKDF2 with SHA-256, checked 2026-12-23. */
export const ROUNDS = 600_000;
/** A made-up header could otherwise keep a device busy for hours. */
const MOST_ROUNDS = 10_000_000;

export type Kind = "text" | "file";
const KINDS: Record<Kind, number> = { text: 1, file: 2 };

export type Options = {
  /** Told how many bytes are finished. */
  onProgress?: (done: number) => void;
  signal?: AbortSignal;
};

/** Said about a job that the visitor stopped. */
const STOPPED = "Stopped.";
const WRONG_PASSWORD =
  "The password is wrong, or the encrypted data was changed or cut off. Check capital letters and spaces.";

/** Turns a password into the AES key. The same text typed on different devices gives the same key. */
const deriveKey = async (
  password: string,
  salt: Bytes,
  rounds: number,
  usage: "encrypt" | "decrypt",
): Promise<CryptoKey> =>
  crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds },
    await crypto.subtle.importKey(
      "raw",
      utf8Encode(password.normalize("NFC")),
      "PBKDF2",
      false,
      ["deriveKey"],
    ),
    { name: "AES-GCM", length: 256 },
    false,
    [usage],
  );

/** Builds the AES-GCM settings of one record. */
const recordSettings = (header: Bytes, number: number, last: boolean) => {
  const iv = new Uint8Array(12);
  iv.set(header.subarray(HEADER_SIZE - 7));
  new DataView(iv.buffer).setUint32(7, number);
  iv[11] = last ? 1 : 0;
  return { name: "AES-GCM", iv, additionalData: header };
};

/** Encrypts data of any size with a password, reading it piece by piece. */
export const encryptBlob = async (
  data: Blob,
  password: string,
  kind: Kind,
  { onProgress, signal }: Options = {},
): Promise<Result<Blob>> => {
  const salt = randomBytes(16);
  const rounds = new Uint8Array(4);
  new DataView(rounds.buffer).setUint32(0, ROUNDS);
  const header = concatBytes(
    MAGIC,
    Uint8Array.of(KINDS[kind]),
    rounds,
    salt,
    randomBytes(7),
  );
  try {
    const key = await deriveKey(password, salt, ROUNDS, "encrypt");
    const parts: Blob[] = [new Blob([header])];
    const count = Math.max(1, Math.ceil(data.size / RECORD_SIZE));
    for (let number = 0; number < count; number++) {
      if (signal?.aborted) return failure(STOPPED);
      const start = number * RECORD_SIZE;
      const piece = await data.slice(start, start + RECORD_SIZE).arrayBuffer();
      // Kept as blobs, which browsers can move to disk, so large files don't fill the memory.
      parts.push(
        new Blob([
          await crypto.subtle.encrypt(
            recordSettings(header, number, number === count - 1),
            key,
            piece,
          ),
        ]),
      );
      onProgress?.(start + piece.byteLength);
    }
    return success(new Blob(parts, { type: "application/octet-stream" }));
  } catch {
    return failure("This couldn't be read. It may have been moved or changed.");
  }
};

type Header = { bytes: Bytes; kind: Kind; rounds: number; salt: Bytes };

/** Reads the start of encrypted data; gives undefined when it isn't in this format. */
export const readHeader = async (data: Blob): Promise<Header | undefined> => {
  const bytes = new Uint8Array(await data.slice(0, HEADER_SIZE).arrayBuffer());
  if (bytes.length < HEADER_SIZE || MAGIC.some((byte, i) => bytes[i] !== byte))
    return undefined;
  const kind = (["text", "file"] as const).find(
    (name) => KINDS[name] === bytes[4],
  );
  const rounds = new DataView(bytes.buffer).getUint32(5);
  if (!kind || !rounds || rounds > MOST_ROUNDS) return undefined;
  return { bytes, kind, rounds, salt: bytes.slice(9, 25) };
};

/** Decrypts what `encryptBlob` made, refusing it when any part was changed. */
export const decryptBlob = async (
  data: Blob,
  password: string,
  { onProgress, signal }: Options = {},
): Promise<Result<{ data: Blob; kind: Kind }>> => {
  try {
    const header = await readHeader(data);
    if (!header || data.size < HEADER_SIZE + TAG_SIZE)
      return failure("This wasn't encrypted with this tool, or it is cut off.");
    const key = await deriveKey(
      password,
      header.salt,
      header.rounds,
      "decrypt",
    );
    const size = RECORD_SIZE + TAG_SIZE;
    const count = Math.ceil((data.size - HEADER_SIZE) / size);
    const parts: Blob[] = [];
    for (let number = 0; number < count; number++) {
      if (signal?.aborted) return failure(STOPPED);
      const start = HEADER_SIZE + number * size;
      const piece = await data.slice(start, start + size).arrayBuffer();
      try {
        parts.push(
          new Blob([
            await crypto.subtle.decrypt(
              recordSettings(header.bytes, number, number === count - 1),
              key,
              piece,
            ),
          ]),
        );
      } catch {
        return failure(
          number
            ? "The password is right, but the encrypted data was changed or cut off, so it can't be opened. Get a fresh copy."
            : WRONG_PASSWORD,
        );
      }
      onProgress?.(start + piece.byteLength);
    }
    return success({ data: new Blob(parts), kind: header.kind });
  } catch {
    return failure("This couldn't be read. It may have been moved or changed.");
  }
};
