import { describe, expect, it } from "vitest";

import { isMinorWord, lowercasedWords, toTitleCase } from "./logic";

describe("toTitleCase", () => {
  it("follows Chicago's 18th edition and APA's own list", () => {
    expect(toTitleCase("learning through play with friends", "chicago")).toBe(
      "Learning Through Play with Friends",
    );
    expect(toTitleCase("learning through play", "mla")).toBe(
      "Learning through Play",
    );
    expect(toTitleCase("ask if it works: a life to live for", "apa")).toBe(
      "Ask if It Works: A Life to Live for",
    );
    expect(toTitleCase("a life to live for", "ap")).toBe("A Life to Live For");
  });

  it("lowercases short words in the middle and capitalises the first and last", () => {
    expect(toTitleCase("the lord of the rings", "chicago")).toBe(
      "The Lord of the Rings",
    );
    expect(toTitleCase("what are you looking for", "chicago")).toBe(
      "What Are You Looking For",
    );
  });

  it("follows each style's rule for long prepositions", () => {
    const title = "a walk through the forest without a map";
    expect(toTitleCase(title, "chicago")).toBe(
      "A Walk Through the Forest Without a Map",
    );
    expect(toTitleCase(title, "mla")).toBe(
      "A Walk through the Forest without a Map",
    );
    expect(toTitleCase(title, "apa")).toBe(
      "A Walk Through the Forest Without a Map",
    );
    expect(toTitleCase(title, "ap")).toBe(
      "A Walk Through the Forest Without a Map",
    );
  });

  it("treats so and yet differently in Chicago and MLA", () => {
    expect(toTitleCase("simple yet effective", "chicago")).toBe(
      "Simple Yet Effective",
    );
    expect(toTitleCase("simple yet effective", "mla")).toBe(
      "Simple yet Effective",
    );
  });

  it("capitalises the first word of a subtitle", () => {
    expect(toTitleCase("rust in action: a guide to systems", "chicago")).toBe(
      "Rust in Action: A Guide to Systems",
    );
  });

  it("capitalises each part of a hyphenated word unless it is minor", () => {
    expect(
      toTitleCase("a step-by-step guide to self-driving cars", "apa"),
    ).toBe("A Step-by-Step Guide to Self-Driving Cars");
  });

  it("keeps deliberate capitals unless the line is all capitals", () => {
    expect(toTitleCase("how GST works on an iPhone", "ap")).toBe(
      "How GST Works on an iPhone",
    );
    expect(toTitleCase("HOW GST WORKS", "ap")).toBe("How Gst Works");
    expect(toTitleCase("how GST works", "ap", false)).toBe("How Gst Works");
  });

  it("keeps apostrophes inside words and treats each line as a title", () => {
    expect(toTitleCase("don't stop\r\nthe end of an era\n", "chicago")).toBe(
      "Don't Stop\r\nThe End of an Era\n",
    );
  });

  it("returns empty text unchanged", () => {
    expect(toTitleCase("", "chicago")).toBe("");
  });
});

describe("isMinorWord", () => {
  it("always lowercases articles", () => {
    for (const style of ["chicago", "apa", "ap", "mla"] as const)
      expect(isMinorWord("The", style)).toBe(true);
  });
});

describe("lowercasedWords", () => {
  it("lists the minor words found", () => {
    expect(lowercasedWords("War and Peace in the Time of", "apa")).toEqual([
      "and",
      "in",
      "the",
      "of",
    ]);
  });
});
