import { describe, expect, it } from "vitest";

import { toBase32, toBase64, utf8Encode } from "@/tools/developer/_kit/bytes";
import { hmacBytes } from "@/tools/developer/_kit/hashing";

import {
  codeFor,
  hotp,
  readSetup,
  spaceCode,
  spaceKey,
  writeLink,
  type Account,
  type Algorithm,
} from "./logic";

/** Reads a setup that must be valid. */
const read = (text: string): Account[] => {
  const result = readSetup(text);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

describe("codes", () => {
  it("match the examples in RFC 4226", () => {
    const key = utf8Encode("12345678901234567890");
    expect(
      [0, 1, 2, 9].map((counter) => hotp(hmacBytes, key, counter, 6, "SHA-1")),
    ).toEqual(["755224", "287082", "359152", "520489"]);
  });

  // RFC 6238, appendix B. The keys are longer for the longer hashes.
  it.each([
    [59, "94287082", "46119246", "90693936"],
    [1111111109, "07081804", "68084774", "25091201"],
    [1111111111, "14050471", "67062674", "99943326"],
    [1234567890, "89005924", "91819424", "93441116"],
    [2000000000, "69279037", "90698825", "38618901"],
    [20000000000, "65353130", "77737706", "47863826"],
  ])("match RFC 6238 at %i seconds", (time, ...expected) => {
    const algorithms: Algorithm[] = ["SHA-1", "SHA-256", "SHA-512"];
    const codes = algorithms.map((algorithm, index) =>
      codeFor(
        hmacBytes,
        {
          key: toBase32(
            utf8Encode("1234567890".repeat(7).slice(0, [20, 32, 64][index])),
          ),
          issuer: "",
          name: "",
          algorithm,
          digits: 8,
          period: 30,
          counter: 0,
        },
        time,
      ),
    );
    expect(codes).toEqual(expected);
  });

  it("can look one code ahead", () => {
    const [account] = read("JBSWY3DPEHPK3PXP");
    expect(codeFor(hmacBytes, account, 1000, 1)).toBe(
      codeFor(hmacBytes, account, 1030),
    );
  });
});

describe("readSetup", () => {
  it("reads keys with spaces and small letters", () => {
    expect(read(" jbsw y3dp ehpk 3pxp ")[0]).toMatchObject({
      key: "JBSWY3DPEHPK3PXP",
      digits: 6,
      period: 30,
    });
  });

  it("reads setup links and writes them back", () => {
    const link =
      "otpauth://totp/Example%20Ltd:asha%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example%20Ltd&algorithm=SHA256&digits=8&period=60";
    const [account] = read(link);
    expect(account).toEqual({
      key: "JBSWY3DPEHPK3PXP",
      issuer: "Example Ltd",
      name: "asha@example.com",
      algorithm: "SHA-256",
      digits: 8,
      period: 60,
      counter: 0,
    });
    expect(writeLink(account)).toBe(link);
  });

  it("reads counting accounts and several links", () => {
    const accounts = read(
      "otpauth://hotp/A?secret=JBSWY3DPEHPK3PXP&counter=5\notpauth://totp/B?secret=JBSWY3DPEHPK3PXP",
    );
    expect(accounts[0]).toMatchObject({ period: null, counter: 5, name: "A" });
    expect(accounts[1]).toMatchObject({ period: 30, name: "B" });
    expect(read(writeLink(accounts[0]))[0]).toEqual(accounts[0]);
  });

  it("reads a Google Authenticator export", () => {
    /** Writes a text or bytes field of a protocol buffer. */
    const field = (number: number, bytes: Uint8Array) => [
      number * 8 + 2,
      bytes.length,
      ...bytes,
    ];
    const account = [
      ...field(1, utf8Encode("12345678901234567890")),
      ...field(2, utf8Encode("Example:asha")),
      ...field(3, utf8Encode("Example")),
      ...[4 * 8, 1, 5 * 8, 1, 6 * 8, 2],
    ];
    const payload = Uint8Array.from([
      ...field(1, Uint8Array.from(account)),
      ...field(
        1,
        Uint8Array.from([...account.slice(0, -4), 40, 2, 48, 1, 56, 9]),
      ),
      ...[16, 1, 24, 1],
    ]);
    const link = `otpauth-migration://offline?data=${encodeURIComponent(toBase64(payload))}`;
    expect(read(link)).toEqual([
      {
        key: toBase32(utf8Encode("12345678901234567890")),
        issuer: "Example",
        name: "asha",
        algorithm: "SHA-1",
        digits: 6,
        period: 30,
        counter: 0,
      },
      expect.objectContaining({ digits: 8, period: null, counter: 9 }),
    ]);
    expect(readSetup(link.slice(0, 60)).ok).toBe(false);
  });

  it.each([
    ["123456", "looks like a code"],
    ["JBSWY3DPEHPK3PX0", "isn't a Base32 character"],
    ["otpauth://totp/A?issuer=B", "key can't be read"],
    ["otpauth://totp/A?secret=JBSWY3DPEHPK3PXP&algorithm=MD5", "MD5"],
    ["otpauth://totp/A?secret=JBSWY3DPEHPK3PXP&digits=99", "digits"],
    ["otpauth://totp/A?secret=JBSWY3DPEHPK3PXP&period=0", "time per code"],
    ["otpauth://nonsense", "isn't complete"],
    ["otpauth-migration://offline?data=%%%", "can't be read"],
  ])("explains what is wrong with %s", (text, message) => {
    const result = readSetup(text);
    expect(result.ok ? "" : result.error).toContain(message);
  });
});

it("spaces codes and keys for reading", () => {
  expect(spaceCode("123456")).toBe("123 456");
  expect(spaceCode("12345678")).toBe("1234 5678");
  expect(spaceKey("JBSWY3DPEHPK3PXP")).toBe("JBSW Y3DP EHPK 3PXP");
});
