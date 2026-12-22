import { describe, expect, it } from "vitest";

import {
  DEFAULT_REVERSE_OPTIONS,
  isPalindrome,
  reverseText,
  type ReverseOptions,
} from "./logic";

/** Reverses with the defaults plus the given changes. */
const reverse = (text: string, change: Partial<ReverseOptions> = {}) =>
  reverseText(text, { ...DEFAULT_REVERSE_OPTIONS, ...change });

describe("reverseText", () => {
  it("reverses characters on each line, keeping emoji whole", () => {
    expect(reverse("abc 👍🏽🇮🇳\nxyz")).toBe("🇮🇳👍🏽 cba\nzyx");
  });

  it("can reverse the whole text including line order", () => {
    expect(reverse("ab\ncd", { perLine: false })).toBe("dc\nba");
  });

  it("reverses word order on each line", () => {
    expect(reverse("one two  three\nfour five", { mode: "words" })).toBe(
      "three  two one\nfive four",
    );
  });

  it("reverses line order, keeping the final line break", () => {
    expect(reverse("1\n2\n3\n", { mode: "lines" })).toBe("3\n2\n1\n");
  });

  it("reverses letters inside each word, leaving punctuation in place", () => {
    expect(reverse("Hello, world!", { mode: "letters" })).toBe("olleH, dlrow!");
  });

  it("keeps Devanagari vowel signs with their letters", () => {
    const reversed = reverse("नमस्ते");
    expect(reversed.normalize("NFC")).not.toMatch(/^[\u093e-\u094d]/);
  });
});

describe("isPalindrome", () => {
  it("ignores case, spaces and punctuation", () => {
    expect(isPalindrome("A man, a plan, a canal: Panama!")).toBe(true);
    expect(isPalindrome("Malayalam")).toBe(true);
    expect(isPalindrome("hello")).toBe(false);
    expect(isPalindrome("aa")).toBeUndefined();
  });
});
