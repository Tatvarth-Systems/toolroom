import { describe, expect, it } from "vitest";

import { identify, identifyAll, SAMPLE } from "./logic";

/** Returns the first guess for a text. */
const first = (text: string) => identify(text).candidates[0];

describe("identify", () => {
  // Published example hashes.
  it.each([
    ["8743b52063cd84097a65d1633f5c74f5", "MD5", "likely"],
    ["b89eaac7e61417341b710b727768294d0e6a277b", "SHA-1", "likely"],
    ["$P$946647711V1klyitUYhtB8Yw5DMA/w.", "phpass", "certain"],
    ["$1$38652870$DUjsu4TTlTsOe/xxZ05uf/", "MD5 crypt", "certain"],
    ["$apr1$62722340$zGjeAwVP2KwY6MtumUI1N/", "Apache MD5 (apr1)", "certain"],
    [
      "$2a$05$MBCzKhG1KhezLh.0LRa0Kuw12nLJtpHy6DIaU.JAnqJUDYspHC.Ou",
      "bcrypt",
      "certain",
    ],
    [
      "$5$7777657035274252$XftMj84MW.New1/ViLY5V4CM4Y7EBvfETaZsCW9vcJ8",
      "SHA-256 crypt",
      "certain",
    ],
    ["24leDr0hHfb3A", "DES crypt", "possible"],
    ["*FCF7C1B8749CF99D88E5F34271D636178FB5D130", "MySQL 4.1+", "certain"],
    [
      "SCRYPT:16384:8:1:OTEyNzU0ODg=:Cc8SPjRH1hFQhuIPCdF51uNGtJ2aOY/isuoMlMUsJ8c=",
      "scrypt",
      "certain",
    ],
    [
      "$argon2id$v=19$m=65536,t=3,p=1$FBMjI4RJBhIykCgol1KEJA$2ky5GAdhT1kH4kIgPN/oERE3Taiy43vNN70a3HpiKQU",
      "Argon2",
      "certain",
    ],
    ["a".repeat(64), "SHA-256", "likely"],
    ["A1".repeat(64), "SHA-512", "likely"],
    [`sha256:${"ab".repeat(32)}`, "Content digest", "certain"],
    ["W6ph5Mm5Pz8GgiULbPgzG37mj9g=", "SHA-1, written in Base64", "possible"],
    ["cbf43926", "CRC-32", "likely"],
  ])("recognises %s", (text, name, likelihood) => {
    expect(first(text)).toMatchObject({ name, likelihood });
  });

  it("looks past user names and file names", () => {
    expect(first("asha:$apr1$62722340$zGjeAwVP2KwY6MtumUI1N/").name).toBe(
      "Apache MD5 (apr1)",
    );
    expect(first("root:$6$72820166$U4DV:19000:0:99999:7:::").name).toBe(
      "SHA-512 crypt",
    );
    expect(first(`${"ab".repeat(32)}  ubuntu.iso`).name).toBe("SHA-256");
  });

  it.each([
    ["eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc", "JSON Web Token"],
    ["123e4567-e89b-42d3-a456-426614174000", "UUID"],
    ["hello world", "doesn't look like"],
    ["abc123", "6 hexadecimal digits"],
    ["12345678", "plain number"],
  ])("says that %s isn't a hash", (text, message) => {
    const result = identify(text);
    expect(result.candidates).toEqual([]);
    expect(result.notHash).toContain(message);
  });

  it.each([
    ["admin:5f4dcc3b5aa765d61d8327deb882cf99", "MD5"],
    ["asha@shop.example:5baa61e4c9b93f3f0682250b6cf8331b7ee68fd8", "SHA-1"],
  ])("leaves out the user name in %s", (text, name) => {
    expect(identify(text).candidates[0].name).toBe(name);
  });

  it("stays quick on long junk", () => {
    const started = performance.now();
    identify("a".repeat(200_000));
    identify("$".repeat(200_000));
    identify(`${"a.".repeat(100_000)}!`);
    expect(performance.now() - started).toBeLessThan(500);
  });
});

it("reads one hash per line", () => {
  expect(identifyAll(SAMPLE).map((item) => item.candidates[0].name)).toEqual([
    "MD5",
    "bcrypt",
    "SHA-512 crypt",
    "SHA-1",
  ]);
  expect(identifyAll("\n \n")).toEqual([]);
});
