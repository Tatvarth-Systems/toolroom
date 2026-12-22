import {
  concatBytes,
  utf8Decode,
  utf8Encode,
} from "@/tools/developer/_kit/bytes";
import { failure, success, type Result } from "@/tools/developer/_kit/result";

import { decryptBlob, encryptBlob, type Options } from "../_kit/encryption";

export const EXTENSION = ".encrypted";

export type NamedBlob = { name: string; data: Blob };

/** Keeps the last part of a name and drops characters that file systems refuse. */
const safeName = (name: string): string =>
  (name.split(/[\\/]/).pop() ?? "")
    .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069<>:"|?*]/g, "")
    .trim() || "file";

/**
 * Encrypts a file together with its name. What is encrypted starts with the length of the name
 * (2 bytes, big-endian) and the name in UTF-8; the file follows.
 */
export const encryptFile = async (
  { name, data }: NamedBlob,
  password: string,
  hiddenName: string | undefined,
  options: Options = {},
): Promise<Result<NamedBlob>> => {
  const nameBytes = utf8Encode(name);
  const length = new Uint8Array(2);
  new DataView(length.buffer).setUint16(0, nameBytes.length);
  const result = await encryptBlob(
    new Blob([concatBytes(length, nameBytes), data]),
    password,
    "file",
    options,
  );
  if (!result.ok) return result;
  return success({
    name: (hiddenName ?? name) + EXTENSION,
    data: result.value,
  });
};

/** Decrypts a file and brings its name back. */
export const decryptFile = async (
  data: Blob,
  password: string,
  options: Options = {},
): Promise<Result<NamedBlob>> => {
  const result = await decryptBlob(data, password, options);
  if (!result.ok) return result;
  if (result.value.kind === "text")
    return failure(
      "This is an encrypted message. Open it with Text Encryption.",
    );
  const content = result.value.data;
  const start = await content.slice(0, 2).arrayBuffer();
  const end = 2 + new DataView(start).getUint16(0);
  const name = utf8Decode(
    new Uint8Array(await content.slice(2, end).arrayBuffer()),
  );
  return success({
    name: safeName(name ?? ""),
    data: content.slice(end, content.size, "application/octet-stream"),
  });
};
