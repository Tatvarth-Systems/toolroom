import { describe, expect, it } from "vitest";

import { frequencyCsv, wordFrequency, type FrequencyOptions } from "./logic";

const WORDS: FrequencyOptions = {
  phraseLength: 1,
  skipStopWords: true,
  skipNumbers: true,
  matchCase: false,
};

describe("wordFrequency", () => {
  it("returns nothing for empty text", () => {
    expect(wordFrequency("", WORDS)).toEqual({
      totalWords: 0,
      distinct: 0,
      rows: [],
    });
  });

  it("counts words regardless of case and skips filler and numbers", () => {
    const result = wordFrequency(
      "Tea is good. The tea in 2024 was GOOD tea.",
      WORDS,
    );
    expect(result.totalWords).toBe(10);
    expect(result.rows).toEqual([
      { phrase: "tea", count: 3, density: 30 },
      { phrase: "good", count: 2, density: 20 },
    ]);
  });

  it("keeps capitals apart when matching case", () => {
    const rows = wordFrequency("Apple apple", {
      ...WORDS,
      matchCase: true,
    }).rows;
    expect(rows.map((row) => row.phrase).sort()).toEqual(
      ["Apple", "apple"].sort(),
    );
  });

  it("counts phrases without crossing punctuation or line breaks", () => {
    const result = wordFrequency(
      "green tea leaves. Green tea, black tea\ngreen tea",
      { ...WORDS, phraseLength: 2 },
    );
    expect(result.rows[0]).toMatchObject({ phrase: "green tea", count: 3 });
    expect(result.rows[0].density).toBeCloseTo((3 * 2 * 100) / 9);
    expect(result.rows.map((row) => row.phrase)).not.toContain("leaves green");
    expect(result.rows.map((row) => row.phrase)).not.toContain("tea green");
  });

  it("drops phrases that start or end with a filler word", () => {
    const phrases = wordFrequency("state of the art design", {
      ...WORDS,
      phraseLength: 3,
    }).rows.map((row) => row.phrase);
    expect(phrases).toEqual([]);
    const pairs = wordFrequency("price of tea", {
      ...WORDS,
      phraseLength: 3,
    }).rows.map((row) => row.phrase);
    expect(pairs).toEqual(["price of tea"]);
  });

  it("joins hyphenated words into a phrase", () => {
    const phrases = wordFrequency("well-known fact", {
      ...WORDS,
      phraseLength: 2,
    }).rows.map((row) => row.phrase);
    expect(phrases).toContain("well known");
  });
});

describe("frequencyCsv", () => {
  it("writes a header and rows", () => {
    expect(frequencyCsv([{ phrase: "tea", count: 3, density: 30 }])).toBe(
      '"Word or phrase","Count","Density %"\r\n"tea","3","30.00"',
    );
  });
});
