import {
  generateKeyPairSync,
  X509Certificate,
  type KeyObject,
} from "node:crypto";
import { describe, expect, it } from "vitest";

import { fromBase64 } from "./bytes";
import {
  decodeJwt,
  signJwt,
  verifyJwt,
  type DecodedJwt,
  type JwtAlgorithm,
} from "./jwt";
import { certificatePublicKey, readPem } from "./pem";

// RFC 7515, appendix A.1.
const RFC_TOKEN =
  "eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLA0KICJleHAiOjEzMDA4MTkzODAsDQogImh0dHA6Ly9leGFtcGxlLmNvbS9pc19yb290Ijp0cnVlfQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const RFC_KEY =
  "AyM1SysPpbyDfgZld3umj1qzKObwVMkoqQ-EstJQLr_T-1qS0gZH75aKtMN3Yj0iPS4hcgUuTwjAzZr1Z9CAow";

// A self-signed certificate made with openssl for this test; its key was thrown away.
const CERT = `-----BEGIN CERTIFICATE-----
MIIC7jCCAdagAwIBAgIUT1V3LrG74sLaawGcsA2ZPz3uZ1kwDQYJKoZIhvcNAQEL
BQAwFzEVMBMGA1UEAwwMZXhhbXBsZS50ZXN0MB4XDTI2MTIyMjA1MTUyOFoXDTM2
MTIxOTA1MTUyOFowFzEVMBMGA1UEAwwMZXhhbXBsZS50ZXN0MIIBIjANBgkqhkiG
9w0BAQEFAAOCAQ8AMIIBCgKCAQEA7HfzbV8ivf2cYqrsauhkvTPagJ1BeEqc+GYd
DD/mWvgPBWtbcZvp39yJdPYFAz9PJM93GOVfh9/cJGeBFrO2MjKBAWbcPfwagxyM
/W1lsZHkUvrjaogg6CfkaAL79cZEGCqMBgNawoZq5RCKZB9N/+tIrV1gan+/MM/X
xy7EIZ1aWUvvpb/ED8gghhUGA1UeM2kqFosdwixqr9SPKKOog7BWC/cV7j+e9VTm
hLFjOPYq+LUzmDSjWLdKLlpCDVK8vUALVsY22OjINXT2Iwapso7V9pG+AYQkAoDK
Amjc92WFw8Hkc+ff/fCIOp68oMiYNFnXiDv9m8thjlrQ3YXbswIDAQABozIwMDAd
BgNVHQ4EFgQUh1+NM+wZkyCbQNKD11EWOengup4wDwYDVR0TAQH/BAUwAwEB/zAN
BgkqhkiG9w0BAQsFAAOCAQEA2RygHaPW81lMKZXa7/NgcvVzNTqTNhArUePQLGxu
JJOi8Mf+zy/4JKjTemRVnN6kS2Iz4wry5Jh4lEzfmQlYpHPSaAE1SMkuTDukD3KT
mZUaaBN2Gno573R8xRG8UfN54OqfTvdxQ3n3lytoHSChfGDOaz7LBwco7a8B8sPy
7mRdaiy+JjEYzBcOHg3qnZdyhE77hTVjxEtqkJSobu51HSB5oDBw5RGFhCO2jhp4
bcA1AQLCIc0Gqj/a5OHqIviitQTWRYml7pLDr5zcfL0lvlJrOLe7cBT/IAk3PZxp
/en17szi3wZxTWhycb3SwOa4X4aPfvSN7wGWOivXNp7/Sw==
-----END CERTIFICATE-----`;

/** Decodes a token that must be valid. */
const decode = (token: string): DecodedJwt => {
  const decoded = decodeJwt(token);
  if (!decoded.ok) throw new Error(decoded.error);
  return decoded.value;
};

/** Signs a small token that must succeed, and decodes it. */
const sign = async (alg: JwtAlgorithm, key: string): Promise<DecodedJwt> => {
  const signed = await signJwt({ alg, typ: "JWT" }, { sub: "नमस्ते" }, key);
  if (!signed.ok) throw new Error(signed.error);
  return decode(signed.value);
};

/** Exports a key as PEM text. */
const pem = (key: KeyObject, type: "pkcs1" | "pkcs8" | "sec1" | "spki") =>
  key.export({ type, format: "pem" } as never) as unknown as string;

describe("decodeJwt", () => {
  it("reads the RFC 7515 example, with or without a Bearer prefix", () => {
    expect(decode(RFC_TOKEN).payload.iss).toBe("joe");
    expect(decode(`Authorization: Bearer ${RFC_TOKEN}\n`).header.alg).toBe(
      "HS256",
    );
  });

  it("explains encrypted, cut and garbled tokens", () => {
    const token = "eyJhbGciOiJub25lIn0.eyJzdWIiOjEyMzQ1Njc4OTAxMjM0NTY3ODkwfQ.";
    for (const text of [
      `"Bearer ${token}"`,
      `'Authorization: Bearer ${token}'`,
      `"Authorization": "Bearer ${token}",`,
      `Bearer "${token}"`,
    ]) {
      const decoded = decodeJwt(text);
      expect(decoded.ok && decoded.value.texts.payload).toContain(
        "12345678901234567890",
      );
    }
    expect(decodeJwt("a.b.c.d.e")).toMatchObject({ ok: false });
    expect(decodeJwt("abc")).toMatchObject({
      error: expect.stringContaining("three parts"),
    });
    expect(decodeJwt("abcd.abcd.abcd")).toMatchObject({
      error: expect.stringContaining("header"),
    });
  });
});

describe("verifyJwt", () => {
  it("accepts the RFC key and rejects another", async () => {
    const key = fromBase64(RFC_KEY);
    if (!key.ok) throw new Error(key.error);
    expect(await verifyJwt(decode(RFC_TOKEN), key.value)).toEqual({
      ok: true,
      value: true,
    });
    expect(await verifyJwt(decode(RFC_TOKEN), "wrong")).toEqual({
      ok: true,
      value: false,
    });
  });

  it("works with every RSA key format", async () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", {
      modulusLength: 2048,
    });
    for (const alg of ["RS256", "RS512", "PS256"] as const) {
      for (const type of ["pkcs1", "pkcs8"] as const) {
        const token = await sign(alg, pem(privateKey, type));
        for (const pub of ["pkcs1", "spki"] as const)
          expect(await verifyJwt(token, pem(publicKey, pub))).toEqual({
            ok: true,
            value: true,
          });
      }
    }
  });

  it.each([
    ["ES256", "P-256"],
    ["ES384", "P-384"],
    ["ES512", "P-521"],
  ] as const)("works with %s keys as PEM and JWK", async (alg, namedCurve) => {
    const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve });
    const jwk = publicKey.export({ format: "jwk" });
    for (const type of ["sec1", "pkcs8"] as const) {
      const token = await sign(alg, pem(privateKey, type));
      for (const key of [
        pem(publicKey, "spki"),
        JSON.stringify(jwk),
        JSON.stringify({ keys: [jwk] }),
      ])
        expect(await verifyJwt(token, key)).toEqual({ ok: true, value: true });
    }
  });

  it("works with Ed25519", async () => {
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const token = await sign("EdDSA", pem(privateKey, "pkcs8"));
    expect(await verifyJwt(token, pem(publicKey, "spki"))).toEqual({
      ok: true,
      value: true,
    });
  });

  it("reads the public key from a certificate", () => {
    const blocks = readPem(CERT);
    if (!blocks.ok) throw new Error(blocks.error);
    expect(
      Buffer.from(certificatePublicKey(blocks.value[0].bytes)).equals(
        new X509Certificate(CERT).publicKey.export({
          type: "spki",
          format: "der",
        }),
      ),
    ).toBe(true);
  });

  it("explains a private key, a wrong key type and an unknown algorithm", async () => {
    const rsa = pem(
      generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey,
      "pkcs8",
    );
    const token = await sign("RS256", rsa);
    expect(await verifyJwt(token, rsa)).toMatchObject({
      error: expect.stringContaining("public key"),
    });
    const { publicKey } = generateKeyPairSync("ed25519");
    expect(await verifyJwt(token, pem(publicKey, "spki"))).toMatchObject({
      error: expect.stringContaining("can't be used with RS256"),
    });
    expect(
      await verifyJwt({ ...token, header: { alg: "none" } }, "x"),
    ).toMatchObject({ ok: false });
  });
});
