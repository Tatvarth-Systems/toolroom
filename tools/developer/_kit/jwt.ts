import {
  fromBase64,
  fromHex,
  toBase64,
  utf8Decode,
  utf8Encode,
  type Bytes,
} from "./bytes";
import { readJsonText, writeJsonText } from "./json-text";
import { certificatePublicKey, readPem, writeDer } from "./pem";
import { failure, success, type Result } from "./result";

export type JsonObject = Record<string, unknown>;

export type DecodedJwt = {
  header: JsonObject;
  payload: JsonObject;
  /** Header and payload laid out for reading, with every digit of long numbers. */
  texts: { header: string; payload: string };
  signature: Bytes;
  /** The exact text the signature covers: header.payload. */
  signed: string;
};

type Algorithm =
  | { kind: "hmac"; hash: string; bits: number }
  | { kind: "rsa" | "pss"; hash: string; bits: number }
  | { kind: "ec"; hash: string; bits: number; curve: string; oid: string }
  | { kind: "eddsa" };

export const JWT_ALGORITHMS = {
  HS256: { kind: "hmac", hash: "SHA-256", bits: 256 },
  HS384: { kind: "hmac", hash: "SHA-384", bits: 384 },
  HS512: { kind: "hmac", hash: "SHA-512", bits: 512 },
  RS256: { kind: "rsa", hash: "SHA-256", bits: 256 },
  RS384: { kind: "rsa", hash: "SHA-384", bits: 384 },
  RS512: { kind: "rsa", hash: "SHA-512", bits: 512 },
  PS256: { kind: "pss", hash: "SHA-256", bits: 256 },
  PS384: { kind: "pss", hash: "SHA-384", bits: 384 },
  PS512: { kind: "pss", hash: "SHA-512", bits: 512 },
  ES256: {
    kind: "ec",
    hash: "SHA-256",
    bits: 256,
    curve: "P-256",
    oid: "06082a8648ce3d030107",
  },
  ES384: {
    kind: "ec",
    hash: "SHA-384",
    bits: 384,
    curve: "P-384",
    oid: "06052b81040022",
  },
  ES512: {
    kind: "ec",
    hash: "SHA-512",
    bits: 512,
    curve: "P-521",
    oid: "06052b81040023",
  },
  EdDSA: { kind: "eddsa" },
} as const satisfies Record<string, Algorithm>;

export type JwtAlgorithm = keyof typeof JWT_ALGORITHMS;

/** Returns whether a header's alg value is one this tool can sign and verify. */
export const isJwtAlgorithm = (alg: unknown): alg is JwtAlgorithm =>
  typeof alg === "string" && Object.hasOwn(JWT_ALGORITHMS, alg);

/** Returns whether an algorithm uses one shared secret rather than a key pair. */
export const isSharedSecret = (alg: JwtAlgorithm): boolean =>
  JWT_ALGORITHMS[alg].kind === "hmac";

/** Decodes one Base64URL part of a token as a JSON object and lays out its text. */
const readPart = (
  part: string,
  name: string,
): Result<{ value: JsonObject; text: string }> => {
  const bytes = fromBase64(part);
  if (!bytes.ok)
    return failure(`The ${name} isn't valid Base64: ${bytes.error}`);
  const text = utf8Decode(bytes.value);
  try {
    const value: unknown = JSON.parse(text ?? "");
    if (value && typeof value === "object" && !Array.isArray(value))
      return success({
        value: value as JsonObject,
        text: writeJsonText(readJsonText(text ?? ""), "  "),
      });
  } catch {
    // Falls through to the message below.
  }
  return failure(
    `The ${name} isn't a JSON object. The token may be cut short or have extra characters.`,
  );
};

/** Splits a token into its parts and decodes them, without checking the signature. */
export const decodeJwt = (input: string): Result<DecodedJwt> => {
  const token = input
    .trim()
    .replace(/^["']|["'],?$/g, "")
    .replace(/^authorization["']?:\s*["']?/i, "")
    .replace(/^bearer\s+/i, "")
    .replace(/^["']|["']$/g, "")
    .replace(/\s+/g, "");
  const parts = token.split(".");
  if (parts.length === 5)
    return failure(
      "This is an encrypted token (JWE). Its contents can only be read with the private key of the service it was made for.",
    );
  if (parts.length !== 3)
    return failure(
      `A JWT has three parts separated by dots, and this has ${parts.length}. Check that you copied the whole token.`,
    );
  const header = readPart(parts[0], "header");
  if (!header.ok) return header;
  const payload = readPart(parts[1], "payload");
  if (!payload.ok) return payload;
  const signature = fromBase64(parts[2]);
  if (!signature.ok)
    return failure(`The signature isn't valid Base64: ${signature.error}`);
  return success({
    header: header.value.value,
    payload: payload.value.value,
    texts: { header: header.value.text, payload: payload.value.text },
    signature: signature.value,
    signed: `${parts[0]}.${parts[1]}`,
  });
};

/** Returns the Web Crypto parameters for importing a key. */
const importParams = (alg: JwtAlgorithm) => {
  const spec: Algorithm = JWT_ALGORITHMS[alg];
  if (spec.kind === "hmac") return { name: "HMAC", hash: spec.hash };
  if (spec.kind === "rsa")
    return { name: "RSASSA-PKCS1-v1_5", hash: spec.hash };
  if (spec.kind === "pss") return { name: "RSA-PSS", hash: spec.hash };
  if (spec.kind === "ec") return { name: "ECDSA", namedCurve: spec.curve };
  return { name: "Ed25519" };
};

/** Returns the Web Crypto parameters for signing and verifying. */
const signParams = (alg: JwtAlgorithm) => {
  const spec: Algorithm = JWT_ALGORITHMS[alg];
  if (spec.kind === "ec") return { name: "ECDSA", hash: spec.hash };
  if (spec.kind === "pss")
    return { name: "RSA-PSS", saltLength: spec.bits / 8 };
  return { name: importParams(alg).name };
};

/** Decodes a DER constant written in hex. */
const der = (hex: string): Bytes => {
  const bytes = fromHex(hex);
  if (!bytes.ok) throw new Error(bytes.error);
  return bytes.value;
};

const RSA_ID = "300d06092a864886f70d0101010500";
const EC_KEY_OID = "06072a8648ce3d0201";

/** Turns a PEM or certificate key into the form Web Crypto imports, wrapping older formats. */
const unwrapPem = (
  text: string,
  alg: JwtAlgorithm,
  usage: "sign" | "verify",
): Result<Bytes> => {
  const pem = readPem(text);
  if (!pem.ok) return pem;
  const blocks = pem.value;
  const spec: Algorithm = JWT_ALGORITHMS[alg];
  /** Finds a block by its label. */
  const find = (label: string) => blocks.find((b) => b.label === label)?.bytes;

  if (blocks.some((block) => block.label.startsWith("ENCRYPTED")))
    return failure(
      "This private key is protected by a passphrase. Remove the passphrase first, for example with openssl pkey.",
    );
  if (usage === "verify") {
    const spki = find("PUBLIC KEY");
    if (spki) return success(spki);
    const pkcs1 = find("RSA PUBLIC KEY");
    if (pkcs1)
      return success(
        writeDer(0x30, der(RSA_ID), writeDer(0x03, new Uint8Array(1), pkcs1)),
      );
    const certificate = find("CERTIFICATE");
    if (certificate) return success(certificatePublicKey(certificate));
    return failure(
      `This is a ${blocks[0].label.toLowerCase()}. Checking a signature needs the public key.`,
    );
  }
  const pkcs8 = find("PRIVATE KEY");
  if (pkcs8) return success(pkcs8);
  const pkcs1 = find("RSA PRIVATE KEY");
  const version = der("020100");
  if (pkcs1)
    return success(writeDer(0x30, version, der(RSA_ID), writeDer(0x04, pkcs1)));
  const sec1 = find("EC PRIVATE KEY");
  if (sec1 && spec.kind === "ec")
    return success(
      writeDer(
        0x30,
        version,
        writeDer(0x30, der(EC_KEY_OID), der(spec.oid)),
        writeDer(0x04, sec1),
      ),
    );
  return failure(
    `This is a ${blocks[0].label.toLowerCase()}. Signing with ${alg} needs a matching private key.`,
  );
};

/** Reads a JWK, or picks the right key from a JWKS by its kid. */
const readJwk = (text: string, kid: unknown): Result<JsonWebKey> => {
  try {
    const value = JSON.parse(text) as JsonWebKey & {
      keys?: (JsonWebKey & { kid?: string })[];
    };
    if (!Array.isArray(value.keys)) return success(value);
    const key =
      value.keys.find((candidate) => candidate.kid === kid) ??
      (value.keys.length === 1 && value.keys[0]);
    return key
      ? success(key)
      : failure(
          `None of the ${value.keys.length} keys in this key set has the token's key ID (kid).`,
        );
  } catch {
    return failure("The key looks like JSON but can't be read.");
  }
};

/** Imports a secret, PEM key, certificate, JWK or JWKS for one algorithm. */
const importKey = async (
  alg: JwtAlgorithm,
  key: string | Bytes,
  usage: "sign" | "verify",
  kid?: unknown,
): Promise<Result<CryptoKey>> => {
  const params = importParams(alg);
  if (isSharedSecret(alg)) {
    const secret = typeof key === "string" ? utf8Encode(key) : key;
    if (!secret.length) return failure("Enter the secret.");
    return success(
      await crypto.subtle.importKey("raw", secret, params, false, [usage]),
    );
  }
  if (typeof key !== "string") return failure("Enter a key as text.");
  try {
    if (key.trim().startsWith("{")) {
      const jwk = readJwk(key, kid);
      if (!jwk.ok) return jwk;
      const { kty, n, e, crv, x, y } = jwk.value;
      if (usage === "sign" && !jwk.value.d)
        return failure(
          "This JWK is a public key. Signing needs the private key, which has a d value.",
        );
      return success(
        await crypto.subtle.importKey(
          "jwk",
          // Only the public numbers matter for checking; other fields can make browsers refuse the key.
          usage === "verify"
            ? { kty, n, e, crv, x, y }
            : {
                ...jwk.value,
                alg: undefined,
                key_ops: undefined,
                use: undefined,
              },
          params,
          false,
          [usage],
        ),
      );
    }
    const bytes = unwrapPem(key, alg, usage);
    if (!bytes.ok) return bytes;
    return success(
      await crypto.subtle.importKey(
        usage === "verify" ? "spki" : "pkcs8",
        bytes.value,
        params,
        false,
        [usage],
      ),
    );
  } catch {
    return failure(
      `This key can't be used with ${alg}. Check that it is the right type of key${alg === "EdDSA" ? " and that your browser supports Ed25519" : ""}.`,
    );
  }
};

/** Checks a decoded token's signature; the value says whether it matches. */
export const verifyJwt = async (
  token: DecodedJwt,
  key: string | Bytes,
): Promise<Result<boolean>> => {
  const { alg, kid } = token.header;
  if (!isJwtAlgorithm(alg))
    return failure(`The algorithm ${String(alg)} can't be checked here.`);
  const imported = await importKey(alg, key, "verify", kid);
  if (!imported.ok) return imported;
  return success(
    await crypto.subtle.verify(
      signParams(alg),
      imported.value,
      token.signature,
      utf8Encode(token.signed),
    ),
  );
};

/** Encodes a value, or JSON that is already written, as the Base64URL text used in tokens. */
const encodePart = (value: JsonObject | string): string =>
  toBase64(
    utf8Encode(typeof value === "string" ? value : JSON.stringify(value)),
    {
      urlSafe: true,
      padding: false,
    },
  );

/** Builds and signs a token from a payload or its JSON text; the algorithm comes from the header's alg. */
export const signJwt = async (
  header: JsonObject & { alg: JwtAlgorithm },
  payload: JsonObject | string,
  key: string | Bytes,
): Promise<Result<string>> => {
  const imported = await importKey(header.alg, key, "sign");
  if (!imported.ok) return imported;
  const signed = `${encodePart(header)}.${encodePart(payload)}`;
  const signature = await crypto.subtle.sign(
    signParams(header.alg),
    imported.value,
    utf8Encode(signed),
  );
  return success(
    `${signed}.${toBase64(new Uint8Array(signature), { urlSafe: true, padding: false })}`,
  );
};
