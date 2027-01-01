import { describe, expect, it } from "vitest";

import { checkHash, createHash, runHashJob } from "./password-hash";
import { isCutByBcrypt, type HashSettings } from "./password-hash-types";

/** Returns whether a password fits a hash. */
const fits = (password: string, hash: string) =>
  checkHash(password, hash).match;

describe("checkHash", () => {
  // Example hashes published by hashcat, all for the password "hashcat".
  it.each([
    ["bcrypt", "$2a$05$MBCzKhG1KhezLh.0LRa0Kuw12nLJtpHy6DIaU.JAnqJUDYspHC.Ou"],
    ["MD5 crypt", "$1$38652870$DUjsu4TTlTsOe/xxZ05uf/"],
    ["Apache MD5 (apr1)", "$apr1$62722340$zGjeAwVP2KwY6MtumUI1N/"],
    [
      "SHA-256 crypt",
      "$5$7777657035274252$XftMj84MW.New1/ViLY5V4CM4Y7EBvfETaZsCW9vcJ8",
    ],
    [
      "SHA-512 crypt",
      "$6$72820166$U4DVzpcYxgw7MVVDGGvB2/H5lRistD5.Ah4upwENR5UtffLR4X4SxSzfREv8z6wVl0jRFX40/KnYVvK4829kD1",
    ],
    [
      "Argon2id",
      "$argon2id$v=19$m=65536,t=3,p=1$FBMjI4RJBhIykCgol1KEJA$2ky5GAdhT1kH4kIgPN/oERE3Taiy43vNN70a3HpiKQU",
    ],
  ])("checks a published %s hash", (method, hash) => {
    expect(checkHash("hashcat", hash)).toMatchObject({ match: true, method });
    expect(fits("Hashcat", hash)).toBe(false);
  });

  it("checks SHA-1 entries made with openssl", () => {
    expect(fits("password", "{SHA}W6ph5Mm5Pz8GgiULbPgzG37mj9g=")).toBe(true);
    expect(fits("other", "{SHA}W6ph5Mm5Pz8GgiULbPgzG37mj9g=")).toBe(false);
  });

  it("accepts a line from an htpasswd file", () => {
    expect(
      fits("hashcat", "asha:$apr1$62722340$zGjeAwVP2KwY6MtumUI1N/\n"),
    ).toBe(true);
  });

  it.each([
    "",
    "hello",
    "5f4dcc3b5aa765d61d8327deb882cf99",
    "$2b$10$tooshort",
    "$2x$10$MBCzKhG1KhezLh.0LRa0Kuw12nLJtpHy6DIaU.JAnqJUDYspHC.Ou",
    "$2b$31$MBCzKhG1KhezLh.0LRa0Kuw12nLJtpHy6DIaU.JAnqJUDYspHC.Ou",
    "$argon2id$v=19$m=99999999,t=3,p=1$FBMjI4RJBhIykCgol1KEJA$2ky5GAdhT1kH4kIgPN",
    "$scrypt$ln=40,r=8,p=1$c2FsdHNhbHQ$aGFzaGhhc2g",
    "$6$rounds=999999999$salt$U4DVzpcYxgw7MVVDGGvB2/H5lRistD5.Ah4upwENR5UtffLR4X4SxSzfREv8z6wVl0jRFX40/KnYVvK4829kD1",
    "{SHA}xyz",
  ])("explains why it can't check %j", (hash) => {
    const verdict = checkHash("x", hash);
    expect(verdict.match).toBeUndefined();
    expect(verdict.error).toBeTruthy();
  });
});

describe("createHash", () => {
  it.each([
    [{ method: "bcrypt", cost: 4 }, /^\$2b\$04\$.{53}$/],
    [{ method: "bcrypt", cost: 4, version: "2y" }, /^\$2y\$04\$.{53}$/],
    [
      { method: "argon2id", memory: 256, passes: 1, lanes: 2 },
      /^\$argon2id\$v=19\$m=256,t=1,p=2\$[\w+/]{22}\$[\w+/]{43}$/,
    ],
    [
      { method: "scrypt", power: 8, lanes: 1 },
      /^\$scrypt\$ln=8,r=8,p=1\$[\w+/]{22}\$[\w+/]{43}$/,
    ],
    [{ method: "sha512crypt" }, /^\$6\$[./\w]{16}\$[./\w]{86}$/],
    [{ method: "apr1" }, /^\$apr1\$[./\w]{8}\$[./\w]{22}$/],
  ] satisfies [HashSettings, RegExp][])(
    "makes a %j hash that fits only its password",
    (settings, form) => {
      const hash = createHash("pässwörd 1", settings);
      expect(hash).toMatch(form);
      expect(fits("pässwörd 1", hash)).toBe(true);
      expect(fits("pässwörd 2", hash)).toBe(false);
      expect(createHash("pässwörd 1", settings)).not.toBe(hash);
    },
  );
});

it("hashes several passwords in order", () => {
  const report = runHashJob({
    kind: "create",
    passwords: ["one", "two"],
    settings: { method: "bcrypt", cost: 4 },
  });
  if (report.kind !== "created") throw new Error("wrong kind of report");
  expect(fits("one", report.hashes[0])).toBe(true);
  expect(fits("two", report.hashes[1])).toBe(true);
});

it("warns when bcrypt would cut a password", () => {
  expect(isCutByBcrypt("a".repeat(72))).toBe(false);
  expect(isCutByBcrypt("é".repeat(37))).toBe(true);
});
