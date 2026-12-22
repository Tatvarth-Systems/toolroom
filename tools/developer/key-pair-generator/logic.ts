import { toBase64, type Bytes } from "../_kit/bytes";
import { writePem } from "../_kit/pem";
import { randomBytes } from "../_kit/random";
import { sshPrivateKey, sshPublicBlob, sshPublicKey } from "./ssh";

export type KeyKind =
  | "ed25519"
  | "rsa-2048"
  | "rsa-3072"
  | "rsa-4096"
  | "p-256"
  | "p-384"
  | "p-521";

export type KeyFormat = "openssh" | "pem" | "jwk";

/** A new key pair in the two forms every output format is made from. */
export type KeyPair = {
  kind: KeyKind;
  pkcs8: Bytes;
  spki: Bytes;
  jwk: JsonWebKey;
};

export type KeyFile = { name: string; text: string };

/** Returns the Web Crypto parameters for a kind of key. */
const keyParams = (kind: KeyKind) => {
  if (kind === "ed25519") return { name: "Ed25519" };
  if (kind.startsWith("p-"))
    return { name: "ECDSA", namedCurve: kind.toUpperCase() };
  return {
    name: "RSASSA-PKCS1-v1_5",
    hash: "SHA-256",
    modulusLength: Number(kind.slice(4)),
    publicExponent: new Uint8Array([1, 0, 1]),
  };
};

/** Creates a key pair with the browser's own cryptography. */
export const createKeyPair = async (kind: KeyKind): Promise<KeyPair> => {
  const pair = (await crypto.subtle.generateKey(keyParams(kind), true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const [pkcs8, spki, jwk] = await Promise.all([
    crypto.subtle.exportKey("pkcs8", pair.privateKey),
    crypto.subtle.exportKey("spki", pair.publicKey),
    crypto.subtle.exportKey("jwk", pair.privateKey),
  ]);
  return {
    kind,
    pkcs8: new Uint8Array(pkcs8),
    spki: new Uint8Array(spki),
    jwk,
  };
};

/** Keeps only the numbers of a JWK, in a steady order, without the private ones for a public key. */
const cleanJwk = (jwk: JsonWebKey, isPrivate: boolean): string => {
  const { kty, crv, n, e, x, y, d, p, q, dp, dq, qi } = jwk;
  return `${JSON.stringify(
    {
      kty,
      crv,
      n,
      e,
      x,
      y,
      ...(isPrivate && { d, p, q, dp, dq, qi }),
    },
    undefined,
    2,
  )}\n`;
};

/** Returns the default file name ssh-keygen would use. */
const sshFileName = (kind: KeyKind): string => {
  if (kind === "ed25519") return "id_ed25519";
  return kind.startsWith("rsa") ? "id_rsa" : "id_ecdsa";
};

/** Writes the private and public halves of a key pair as files in the chosen format. */
export const writeKeyFiles = (
  pair: KeyPair,
  format: KeyFormat,
  comment: string,
): { privateKey: KeyFile; publicKey: KeyFile } => {
  if (format === "openssh") {
    const name = sshFileName(pair.kind);
    return {
      privateKey: {
        name,
        text: sshPrivateKey(pair.jwk, comment, randomBytes(4)),
      },
      publicKey: {
        name: `${name}.pub`,
        text: `${sshPublicKey(pair.jwk, comment)}\n`,
      },
    };
  }
  if (format === "jwk")
    return {
      privateKey: { name: "private.jwk", text: cleanJwk(pair.jwk, true) },
      publicKey: { name: "public.jwk", text: cleanJwk(pair.jwk, false) },
    };
  return {
    privateKey: {
      name: "private.pem",
      text: writePem("PRIVATE KEY", pair.pkcs8),
    },
    publicKey: { name: "public.pem", text: writePem("PUBLIC KEY", pair.spki) },
  };
};

/** Returns the SHA-256 fingerprint that ssh and GitHub show for a key. */
export const sshFingerprint = async (pair: KeyPair): Promise<string> => {
  const digest = await crypto.subtle.digest("SHA-256", sshPublicBlob(pair.jwk));
  return `SHA256:${toBase64(new Uint8Array(digest), { padding: false })}`;
};
