import { describe, expect, it } from "vitest";

import {
  buildAlphabet,
  describeStrength,
  entropyBits,
  generateKeys,
  generateStrings,
} from "./logic";

describe("buildAlphabet", () => {
  it("combines sets and extra characters without repeats", () => {
    expect(buildAlphabet(["digits"], "9 a₹a", false).join("")).toBe(
      "0123456789a₹",
    );
  });

  it("drops look-alikes", () => {
    const text = buildAlphabet(["upper", "lower", "digits"], "", true).join("");
    expect(text).not.toMatch(/[0Oo1lI]/);
    expect(text).toHaveLength(56);
  });
});

it("makes strings and keys of the right size", () => {
  const strings = generateStrings(["a", "b"], 40, 3);
  expect(strings).toHaveLength(3);
  for (const text of strings) expect(text).toMatch(/^[ab]{40}$/);
  expect(generateKeys(32, "hex", 1)[0]).toMatch(/^[0-9a-f]{64}$/);
  expect(generateKeys(32, "base64", 1)[0]).toMatch(/^[\w+/]{43}=$/);
  expect(generateKeys(32, "base64url", 1)[0]).toMatch(/^[\w-]{43}$/);
  expect(generateStrings([], 5, 2)).toEqual(["", ""]);
});

it("matches the strength figures on the page", () => {
  expect(entropyBits(62, 16)).toBe(95);
  expect(entropyBits(62, 22)).toBe(130);
  expect(entropyBits(62, 32)).toBe(190);
  expect(entropyBits(10, 6)).toBe(19);
  expect(entropyBits(16, 32)).toBe(128);
  expect(entropyBits(1, 50)).toBe(0);
  expect(describeStrength(19)).toContain("not for secrets");
  expect(describeStrength(128)).toContain("strong enough");
});
