import { describe, expect, it } from "vitest";

import { readPem } from "../_kit/pem";
import {
  checkChain,
  coversHost,
  describeValidity,
  fingerprint,
  isSelfIssued,
  mainName,
  readCertificates,
} from "./logic";
import { ISSUER, LEAF, REQUEST, ROOT } from "./samples";

/** Reads certificates that must be valid. */
const read = (text: string) => {
  const result = readCertificates(text);
  if (!result.ok) throw new Error(result.error);
  return result.value.certificates;
};
/** Seconds since 1970 for a date. */
const at = (date: string) => Date.parse(date) / 1000;

// The expected values come from openssl x509.
describe("readCertificates", () => {
  it("reads a website certificate", async () => {
    const [leaf] = read(LEAF);
    expect(leaf).toMatchObject({
      kind: "certificate",
      subject: [
        ["Country", "IN"],
        ["City", "पुणे"],
        ["Organisation", "Shop, Ltd"],
        ["Common name", "shop.example"],
      ],
      serial: "31:4B:8B:A2:77:15:8B:25:BA:74:BA:EE:AE:10:56:AD:18:B6:2E:6E",
      names: [
        "shop.example",
        "*.shop.example",
        "192.0.2.7",
        "2001:db8::7",
        "a@shop.example",
      ],
      key: "RSA, 2048 bits",
      weakKey: false,
      signature: "SHA-256 with ECDSA",
      isAuthority: false,
      keyUsage: ["Digital signature", "Key encipherment"],
      purposes: ["Websites and servers", "Client login"],
    });
    expect(leaf.notAfter?.toISOString()).toBe("2026-04-01T12:00:00.000Z");
    expect(await fingerprint(leaf.bytes, "SHA-256")).toBe(
      "C9:E3:C2:55:12:F1:5F:D9:C8:D7:B2:EA:F8:03:F0:AA:8B:2C:B2:A0:E6:2D:AD:6F:05:B6:97:95:3F:56:5D:07",
    );
  });

  it("reads authorities, requests and raw files", () => {
    expect(read(ROOT)[0]).toMatchObject({
      isAuthority: true,
      key: "ECDSA, P-256",
      keyUsage: ["Sign certificates", "Sign revocation lists"],
    });
    expect(isSelfIssued(read(ROOT)[0])).toBe(true);
    expect(read(REQUEST)[0]).toMatchObject({
      kind: "request",
      key: "RSA, 2048 bits",
      signature: "SHA-256 with RSA",
      names: read(LEAF)[0].names,
    });
    const pem = readPem(LEAF);
    const raw = pem.ok && readCertificates(pem.value[0].bytes);
    expect(raw && raw.ok && mainName(raw.value.certificates[0])).toBe(
      "shop.example",
    );
  });

  it("reads a raw request, and a certificate with a private extension", () => {
    const pem = readPem(REQUEST);
    const raw = pem.ok && readCertificates(pem.value[0].bytes);
    expect(raw && raw.ok && raw.value.certificates[0].kind).toBe("request");
    // Made with openssl; it holds the extension 1.3.6.1.4.1.55555.1.
    expect(
      read(`-----BEGIN CERTIFICATE-----
MIIBYDCCAQegAwIBAgIUcR7TLsKHVEXrs+MTjv3nd8Jfl94wCgYIKoZIzj0EAwIw
FjEUMBIGA1UEAwwLZGV2LmV4YW1wbGUwHhcNMjYxMjMxMTMxNTUwWhcNMzYxMjI4
MTMxNTUwWjAWMRQwEgYDVQQDDAtkZXYuZXhhbXBsZTBZMBMGByqGSM49AgEGCCqG
SM49AwEHA0IABCKoqlM+ApdRgy3k8OBfbWJB+rh0qG2DmW9gkzeGUarlTRxiIZAB
vmYRiIPV1bv9ITR4qcF6OPEXYFk3tXQkONyjMzAxMBYGA1UdEQQPMA2CC2Rldi5l
eGFtcGxlMBcGCSsGAQQBg7IDAQQKDAhvd24gZGF0YTAKBggqhkjOPQQDAgNHADBE
AiAJjYO1Rrg5kbUSv2AWpPG2uYiwEic6Xq7jUcWmwbO7jgIgQUzhZ04CvsAiPRfx
jw5KNPI+DbwKpHSmcse3AITc/ys=
-----END CERTIFICATE-----`)[0].names,
    ).toEqual(["dev.example"]);
  });

  it("explains what it can't read", () => {
    expect(readCertificates("hello").ok).toBe(false);
    expect(readCertificates(new Uint8Array([1, 2, 3])).ok).toBe(false);
    expect(readCertificates(LEAF.replace(/MII.{40}/, "MII")).ok).toBe(false);
    const both = readCertificates(
      `${["-----BEGIN", "PRIVATE KEY-----"].join(" ")}\nAA\n${LEAF}`,
    );
    expect(both.ok && both.value.notes).toHaveLength(1);
  });
});

describe("checks", () => {
  it("checks the order of a chain", () => {
    expect(checkChain(read(LEAF))).toBeUndefined();
    expect(checkChain(read(`${LEAF}\n${ISSUER}`))).toMatchObject({ ok: true });
    expect(checkChain(read(`${LEAF}\n${ISSUER}\n${ROOT}`))?.text).toContain(
      "root",
    );
    expect(checkChain(read(`${LEAF}\n${ROOT}\n${ISSUER}`))?.text).toBe(
      "The order is wrong. After shop.example must come its issuer, Example Issuing CA.",
    );
    expect(checkChain(read(`${LEAF}\n${ROOT}`))?.text).toContain(
      "isn't followed",
    );
  });

  it("checks names, with a star for one part only", () => {
    const [leaf] = read(LEAF);
    for (const host of [
      "shop.example",
      "https://WWW.shop.example/x?y",
      "www.shop.example:443",
      "192.0.2.7",
      "[2001:db8:0::7]",
    ])
      expect(coversHost(leaf, host), host).toBe(true);
    for (const host of [
      "a.b.shop.example",
      "example",
      "myshop.example",
      "192.0.2.8",
      "",
    ])
      expect(coversHost(leaf, host), host).toBe(false);
  });

  it("counts the days", () => {
    const [leaf] = read(LEAF);
    expect(describeValidity(leaf, at("2026-02-01T12:00:00Z"))).toEqual({
      level: "good",
      text: "Expires in 59 days",
    });
    expect(describeValidity(leaf, at("2026-03-31T12:00:00Z"))).toEqual({
      level: "soon",
      text: "Expires in 1 day",
    });
    expect(describeValidity(leaf, at("2026-04-03T12:00:00Z"))).toEqual({
      level: "bad",
      text: "Expired 2 days ago",
    });
    expect(describeValidity(leaf, at("2025-12-01T00:00:00Z"))?.text).toBe(
      "Not valid yet",
    );
  });
});
