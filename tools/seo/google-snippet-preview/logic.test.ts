import { describe, expect, it } from "vitest";

import {
  checkPages,
  checkSnippet,
  cutToWidth,
  markWords,
  trailOf,
  writeHead,
} from "./logic";

/** Counts half the font size for each character, so widths are easy to predict. */
const measure = (text: string, size: number) => (text.length * size) / 2;
/** Counts one pixel for each character. */
const plain = (text: string) => text.length;

describe("cutToWidth", () => {
  it("leaves a text that fits, with its spaces tidied", () => {
    expect(cutToWidth("  Masala \n chai ", 11, plain)).toBe("Masala chai");
  });

  it("cuts at a word and never leaves a separator before the dots", () => {
    expect(cutToWidth("Masala chai | Example Kitchen", 19, plain)).toBe(
      "Masala chai ...",
    );
  });

  it("cuts inside a word when the first one is too long", () => {
    expect(cutToWidth("Donaudampfschiff", 10, plain)).toBe("Donaud ...");
  });

  it("copes with nothing", () => {
    expect(cutToWidth("", 10, plain)).toBe("");
  });
});

describe("trailOf", () => {
  it("turns the path into steps and shows other scripts readably", () => {
    expect(
      trailOf("www.example.com/recipes/%E0%A4%9A%E0%A4%BE%E0%A4%AF/"),
    ).toEqual({
      host: "example.com",
      trail: "https://www.example.com › recipes › चाय",
    });
  });

  it("falls back to an example for something that isn't an address", () => {
    expect(trailOf("").host).toBe("example.com");
    expect(trailOf("https://example.com/%zz").trail).toBe(
      "https://example.com › %zz",
    );
  });
});

describe("markWords", () => {
  it("marks whole words only, whatever their case", () => {
    expect(markWords("Tea and teapots", "tea")).toEqual([
      { text: "Tea", match: true },
      { text: " and teapots", match: false },
    ]);
  });

  it("works for Hindi and for words with symbols", () => {
    expect(markWords("अच्छी चाय", "चाय").at(-1)).toEqual({
      text: "चाय",
      match: true,
    });
    expect(markWords("Learn C++ now", "c++")[1]).toEqual({
      text: "C++",
      match: true,
    });
  });
});

describe("writeHead", () => {
  it("escapes markup and leaves out what is blank", () => {
    expect(
      writeHead({
        title: 'Tea & "toast"',
        description: "",
        url: "example.com",
      }),
    ).toBe("<title>Tea &amp; &quot;toast&quot;</title>");
  });
});

describe("checkSnippet", () => {
  /** Lists the levels found for a snippet. */
  const levels = (title: string, description: string, search = "") =>
    checkSnippet({ title, description, url: "" }, search, measure).map(
      ({ level }) => level,
    );

  it("wants a title and suggests a description", () => {
    expect(levels("", "")).toEqual(["missing", "advice"]);
  });

  it("flags a long title and a repeated part", () => {
    expect(levels("a".repeat(59), "Fine")).toEqual(["advice", "good"]);
    expect(levels("Example Shop | Example Shop", "Fine")).toContain("advice");
  });

  it("looks for the search words in both", () => {
    expect(levels("Masala chai recipe", "With ginger", "chai ginger")).toEqual([
      "good",
      "good",
      "good",
    ]);
    expect(levels("Masala chai recipe", "With ginger", "coffee").at(-1)).toBe(
      "advice",
    );
  });
});

describe("checkPages", () => {
  it("reads the columns of a crawler export and finds repeats", () => {
    const pages = checkPages(
      ["Address", "Title 1", "Meta Description 1"],
      [
        ["https://example.com/a", "Tea", "One"],
        ["https://example.com/b", "tea", ""],
        ["https://example.com/c", "x".repeat(60), "Two"],
      ],
      measure,
    );
    expect(pages?.map(({ notes }) => notes)).toEqual([
      ["Title used twice"],
      ["Title used twice", "No description"],
      ["Title may be cut"],
    ]);
  });

  it("gives nothing without a title or description column", () => {
    expect(checkPages(["a", "b"], [["1", "2"]], measure)).toBeUndefined();
  });
});
