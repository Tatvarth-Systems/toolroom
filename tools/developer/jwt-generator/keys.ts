import { toBase64 } from "../_kit/bytes";
import { JWT_ALGORITHMS, type JwtAlgorithm } from "../_kit/jwt";
import { writePem } from "../_kit/pem";

export type TestKeys = { signing: string; checking: string };

/** Makes a random secret, or a key pair as PEM, that fits an algorithm; for testing. */
export const createTestKeys = async (alg: JwtAlgorithm): Promise<TestKeys> => {
  const spec = JWT_ALGORITHMS[alg];
  if (spec.kind === "hmac") {
    const secret = toBase64(
      crypto.getRandomValues(new Uint8Array(spec.bits / 8)),
      { urlSafe: true, padding: false },
    );
    return { signing: secret, checking: secret };
  }
  const params =
    spec.kind === "ec"
      ? { name: "ECDSA", namedCurve: spec.curve }
      : spec.kind === "eddsa"
        ? { name: "Ed25519" }
        : {
            name: spec.kind === "rsa" ? "RSASSA-PKCS1-v1_5" : "RSA-PSS",
            hash: spec.hash,
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
          };
  const pair = (await crypto.subtle.generateKey(params, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const [pkcs8, spki] = await Promise.all([
    crypto.subtle.exportKey("pkcs8", pair.privateKey),
    crypto.subtle.exportKey("spki", pair.publicKey),
  ]);
  return {
    signing: writePem("PRIVATE KEY", new Uint8Array(pkcs8)),
    checking: writePem("PUBLIC KEY", new Uint8Array(spki)),
  };
};
