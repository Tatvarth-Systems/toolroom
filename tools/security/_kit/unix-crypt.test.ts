import { describe, expect, it } from "vitest";

import { md5Crypt, shaCrypt } from "./unix-crypt";

// The first of each pair is an example hash published by hashcat, for the password "hashcat".
describe("md5Crypt", () => {
  it("matches published hashes", () => {
    expect(md5Crypt("hashcat", "38652870", "$1$")).toBe(
      "$1$38652870$DUjsu4TTlTsOe/xxZ05uf/",
    );
    expect(md5Crypt("hashcat", "62722340", "$apr1$")).toBe(
      "$apr1$62722340$zGjeAwVP2KwY6MtumUI1N/",
    );
  });
});

describe("shaCrypt", () => {
  it("matches published hashes", () => {
    expect(shaCrypt("hashcat", "7777657035274252", "$5$")).toBe(
      "$5$7777657035274252$XftMj84MW.New1/ViLY5V4CM4Y7EBvfETaZsCW9vcJ8",
    );
    expect(shaCrypt("hashcat", "72820166", "$6$")).toBe(
      "$6$72820166$U4DVzpcYxgw7MVVDGGvB2/H5lRistD5.Ah4upwENR5UtffLR4X4SxSzfREv8z6wVl0jRFX40/KnYVvK4829kD1",
    );
  });

  it("matches the specification's example with its own number of rounds", () => {
    expect(
      shaCrypt("Hello world!", "saltstringsaltstring", "$6$", 10_000),
    ).toBe(
      "$6$rounds=10000$saltstringsaltst$OW1/O6BYHV6BcXZu8QVeXbDWra3Oeqh0sbHbbMCVNSnCM/UrjmM0Dp8vOuZeHBy/YTBmSK6H9qs/y3RnOaw5v.",
    );
  });
});

it("agrees with openssl passwd on short, long and accented passwords", () => {
  const long =
    "pässwörd with a long tail that goes past sixty-four bytes, to test every branch of it";
  const salt = "abcDEF12";
  expect([
    md5Crypt("x", salt, "$1$"),
    md5Crypt("x", salt, "$apr1$"),
    shaCrypt("x", salt, "$5$"),
    shaCrypt("x", salt, "$6$"),
    md5Crypt(long, salt, "$1$"),
    md5Crypt(long, salt, "$apr1$"),
    shaCrypt(long, salt, "$5$"),
    shaCrypt(long, salt, "$6$"),
  ]).toEqual([
    "$1$abcDEF12$6Jgp7Xyjv02GJHfsra0R..",
    "$apr1$abcDEF12$Ftu4lHVpormNKlKgIKOpb.",
    "$5$abcDEF12$bOAU3jqqAERCbd0MdIY8PBRBERJXroIPl43JDvIV2m/",
    "$6$abcDEF12$rafIFKiZsCDHIy2XSlTaL8rj4Vw/nkX1GiB4l2asTTSyGHMiEMEZtUzG/axcCjVE9a.s8qDQiFTYF7hZlU6J30",
    "$1$abcDEF12$PwqzdQL33v77c6MXGivBJ.",
    "$apr1$abcDEF12$MeUdq16MTYC3kCmqlMzEv/",
    "$5$abcDEF12$1wxEadw57WSGLIkIJAjTAQ1F1U55bFNzVx1EjxP1cl6",
    "$6$abcDEF12$Y29urTLDGbTdyAhHYyPXU1bUG5weFK/m2HWv41P6/mN9tSkC1p7kx.01ZNmZBPOeJEBLQ9n49UiY5LSahizKZ/",
  ]);
});
