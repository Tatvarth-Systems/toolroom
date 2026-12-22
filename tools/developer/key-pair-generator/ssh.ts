import {
  concatBytes,
  fromBase64,
  toBase64,
  utf8Encode,
  type Bytes,
} from "../_kit/bytes";
import { writePem } from "../_kit/pem";

/** Writes a 32-bit number, as the SSH formats do. */
const uint32 = (value: number): Bytes => {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value);
  return bytes;
};

/** Writes data with its length in front. */
const field = (data: string | Uint8Array): Bytes => {
  const bytes = typeof data === "string" ? utf8Encode(data) : data;
  return concatBytes(uint32(bytes.length), bytes);
};

/** Reads one Base64URL number or key from a JWK. */
const part = (value: string | undefined): Bytes => {
  const bytes = fromBase64(value ?? "");
  if (!bytes.ok || !bytes.value.length)
    throw new Error("The key is missing a part");
  return bytes.value;
};

/** Writes a positive whole number the SSH way: no leading zeros, except one that keeps the sign positive. */
const mpint = (value: string | undefined): Bytes => {
  const bytes = part(value);
  let start = 0;
  while (start < bytes.length - 1 && !bytes[start]) start++;
  const trimmed = bytes.subarray(start);
  return field(
    trimmed[0] & 0x80 ? concatBytes(new Uint8Array(1), trimmed) : trimmed,
  );
};

/** Returns the SSH name of a key and its public fields. */
const describeKey = (jwk: JsonWebKey): { type: string; body: Bytes } => {
  if (jwk.kty === "RSA")
    return { type: "ssh-rsa", body: concatBytes(mpint(jwk.e), mpint(jwk.n)) };
  if (jwk.kty === "OKP")
    return { type: "ssh-ed25519", body: field(part(jwk.x)) };
  const curve = `nistp${jwk.crv?.slice(2)}`;
  const point = concatBytes(new Uint8Array([4]), part(jwk.x), part(jwk.y));
  return {
    type: `ecdsa-sha2-${curve}`,
    body: concatBytes(field(curve), field(point)),
  };
};

/** Encodes a public key the way SSH sends it, which is also what its fingerprint is made from. */
export const sshPublicBlob = (jwk: JsonWebKey): Bytes => {
  const { type, body } = describeKey(jwk);
  return concatBytes(field(type), body);
};

/** Writes a public key as one line for authorized_keys or GitHub. */
export const sshPublicKey = (jwk: JsonWebKey, comment: string): string =>
  `${describeKey(jwk).type} ${toBase64(sshPublicBlob(jwk))} ${comment}`.trim();

/** Writes a private key as an OpenSSH file without a passphrase. */
export const sshPrivateKey = (
  jwk: JsonWebKey,
  comment: string,
  check: Uint8Array,
): string => {
  const { type, body } = describeKey(jwk);
  const secret =
    jwk.kty === "RSA"
      ? [
          mpint(jwk.n),
          mpint(jwk.e),
          mpint(jwk.d),
          mpint(jwk.qi),
          mpint(jwk.p),
          mpint(jwk.q),
        ]
      : jwk.kty === "OKP"
        ? [body, field(concatBytes(part(jwk.d), part(jwk.x)))]
        : [body, mpint(jwk.d)];
  const plain = concatBytes(
    // The same four random bytes twice; ssh compares them to see that decryption worked.
    check,
    check,
    field(type),
    ...secret,
    field(comment),
  );
  const padding = Uint8Array.from(
    { length: (8 - (plain.length % 8)) % 8 },
    (_, index) => index + 1,
  );
  return writePem(
    "OPENSSH PRIVATE KEY",
    concatBytes(
      utf8Encode("openssh-key-v1\0"),
      field("none"),
      field("none"),
      field(""),
      uint32(1),
      field(sshPublicBlob(jwk)),
      field(concatBytes(plain, padding)),
    ),
  );
};
