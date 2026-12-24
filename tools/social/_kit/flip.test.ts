import { describe, expect, it } from "vitest";

import { flipLetters, flipText, mirrorText } from "./flip";

describe("flipText", () => {
  it("turns letters and their order", () => {
    expect(flipText("hello")).toBe("ollǝɥ");
    expect(flipText("ab\ncd")).toBe("pɔ\nqɐ");
  });
  it("turns text back when it runs twice", () => {
    for (const text of [
      "The quick brown fox, isn't it? (69)",
      "HELLO WORLD & Co.",
      "👍🏽 ok",
    ])
      expect(flipText(flipText(text))).toBe(text);
  });
});

describe("flipLetters", () => {
  it("keeps the order", () => {
    expect(flipLetters("age")).toBe("ɐƃǝ");
  });
});

describe("mirrorText", () => {
  it("mirrors each line", () => {
    expect(mirrorText("bed\n(R)")).toBe("bɘd\n(Я)");
  });
});
