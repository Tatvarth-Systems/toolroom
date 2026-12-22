import { fromBase64, toBase64 } from "@/tools/developer/_kit/bytes";
import { failure, success, type Result } from "@/tools/developer/_kit/result";

import { decryptBlob, encryptBlob } from "../_kit/encryption";

/** Encrypts a message and writes it as text that can be pasted anywhere. */
export const encryptText = async (
  message: string,
  password: string,
): Promise<Result<string>> => {
  const result = await encryptBlob(new Blob([message]), password, "text");
  if (!result.ok) return result;
  return success(toBase64(new Uint8Array(await result.value.arrayBuffer())));
};

/** Finds the encrypted text in what was pasted, which may be a whole chat message or a saved page. */
export const findEncrypted = (input: string): string | undefined => {
  // "TRE1" always begins like this in Base64.
  const start = input.indexOf("VFJFM");
  return start < 0
    ? undefined
    : /^[A-Za-z\d+/\s]+={0,2}/.exec(input.slice(start))?.[0];
};

/** Decrypts a pasted message. */
export const decryptText = async (
  input: string,
  password: string,
): Promise<Result<string>> => {
  const found = findEncrypted(input);
  if (!found)
    return failure(
      input.includes("U2FsdGVkX1")
        ? "This was encrypted with OpenSSL or CryptoJS, which this page can't open."
        : "There is no text here that was encrypted with this tool. It starts with VFJFM.",
    );
  const bytes = fromBase64(found);
  if (!bytes.ok)
    return failure(
      "Part of the encrypted text is missing. Copy all of it, up to the last character.",
    );
  const result = await decryptBlob(new Blob([bytes.value]), password);
  if (!result.ok) return result;
  if (result.value.kind === "file")
    return failure("This is an encrypted file. Open it with File Encryption.");
  return success(await result.value.data.text());
};
