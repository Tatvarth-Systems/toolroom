import { describe, expect, it } from "vitest";

import { countGraphemes } from "../_kit/segment";
import {
  DEFAULT_REPEAT_OPTIONS,
  MAX_RESULT,
  repeatText,
  type RepeatOptions,
} from "./logic";

/** Repeats with the defaults plus the given changes. */
const repeat = (text: string, change: Partial<RepeatOptions> = {}) =>
  repeatText(text, { ...DEFAULT_REPEAT_OPTIONS, ...change });

describe("repeatText", () => {
  it("repeats a number of times with a separator", () => {
    expect(repeat("ab", { times: 3, separator: ", " })).toEqual({
      text: "ab, ab, ab",
      copies: 3,
      characters: 10,
      capped: false,
    });
    expect(repeat("x", { times: 4, separator: "" }).text).toBe("xxxx");
  });

  it("numbers each copy when asked", () => {
    expect(repeat("Test", { times: 3, numbered: true }).text).toBe(
      "1. Test\n2. Test\n3. Test",
    );
  });

  it("fills an exact length, cutting the last copy at a whole character", () => {
    const result = repeat("Hello", {
      by: "length",
      length: 13,
      separator: " ",
    });
    expect(result).toEqual({
      text: "Hello Hello H",
      copies: 3,
      characters: 13,
      capped: false,
    });
    expect(repeat("Hello", { by: "length", length: 3 }).text).toBe("Hel");
    expect(
      repeat("Hello", { by: "length", length: 11, separator: " " }).copies,
    ).toBe(2);
  });

  it("counts characters as people do, numbers included", () => {
    const result = repeat("👍🏽नमस्ते", {
      times: 12,
      numbered: true,
      separator: "\n",
    });
    expect(result.characters).toBe(countGraphemes(result.text));
  });

  it("counts an emoji or a Hindi letter as one character", () => {
    const text = repeat("👍🏽नमस्ते", {
      by: "length",
      length: 7,
      separator: "",
    }).text;
    expect(countGraphemes(text)).toBe(7);
    expect(text.startsWith("👍🏽नमस्ते👍🏽")).toBe(true);
  });

  it("fills a length with numbered copies too", () => {
    expect(
      repeat("ab", { by: "length", length: 12, numbered: true, separator: " " })
        .text,
    ).toBe("1. ab 2. ab ");
  });

  it("fills a long length with numbered copies quickly and exactly", () => {
    const result = repeat("👍🏽", {
      by: "length",
      length: 50_000,
      numbered: true,
    });
    expect(countGraphemes(result.text)).toBe(50_000);
    expect(result.characters).toBe(50_000);
  });

  it("stops at the size limit and says so", () => {
    const times = repeat("x".repeat(1000), { times: 5000 });
    expect(times.capped).toBe(true);
    expect(times.text.length).toBeLessThanOrEqual(MAX_RESULT);
    const long = repeat("x", {
      by: "length",
      length: MAX_RESULT * 2,
      separator: "",
    });
    expect(long).toMatchObject({ capped: true });
    expect(long.text.length).toBe(MAX_RESULT);
  });

  it("makes nothing from empty text", () => {
    expect(repeat("", { times: 5 })).toEqual({
      text: "",
      copies: 0,
      characters: 0,
      capped: false,
    });
  });
});
