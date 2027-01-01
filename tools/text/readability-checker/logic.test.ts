import { describe, expect, it } from "vitest";

import { countText, easeBand, readabilityScores } from "./logic";
import { checkSentences, looksPassive, sentenceParts } from "./style";
import { countSyllables } from "./syllables";

describe("countSyllables", () => {
  it.each([
    ["cat", 1],
    ["make", 1],
    ["jumped", 1],
    ["wanted", 2],
    ["boxes", 2],
    ["makes", 1],
    ["simple", 2],
    ["people", 2],
    ["family", 3],
    ["different", 3],
    ["readability", 5],
    ["India", 3],
    ["services", 3],
    ["pages", 2],
    ["file", 1],
    ["rules", 1],
    ["whole", 1],
    ["called", 1],
    ["table", 2],
    ["handled", 2],
    ["any", 2],
    ["", 0],
    ["2024", 0],
  ])("counts %s as %i", (word, expected) => {
    expect(countSyllables(word)).toBe(expected);
  });
});

describe("countText", () => {
  it("returns zeros for empty text", () => {
    expect(countText("")).toEqual({
      words: 0,
      sentences: 0,
      syllables: 0,
      letters: 0,
      polysyllables: 0,
      complex: 0,
    });
  });

  it("counts words, sentences, syllables and letters", () => {
    expect(countText("The cat sat. It was happy.")).toEqual({
      words: 6,
      sentences: 2,
      syllables: 7,
      letters: 19,
      polysyllables: 0,
      complex: 0,
    });
  });

  it("does not treat a word as complex because of an -ing ending", () => {
    const counts = countText("Recording happens. Organisation matters.");
    // "recording" is three syllables but only through -ing; "organisation" is complex.
    expect(counts.polysyllables).toBe(2);
    expect(counts.complex).toBe(1);
  });
});

describe("readabilityScores", () => {
  it("returns null without words", () => {
    expect(readabilityScores(countText(""))).toBeNull();
  });

  it("applies the published formulas", () => {
    const scores = readabilityScores({
      words: 100,
      sentences: 5,
      syllables: 150,
      letters: 450,
      polysyllables: 10,
      complex: 8,
    });
    expect(scores).toEqual({
      readingEase: 59.6,
      fleschKincaid: 9.9,
      gunningFog: 11.2,
      smog: 11.2,
      colemanLiau: 9.2,
      automated: 9.8,
      averageGrade: 10.3,
    });
  });

  it("scores short, plain sentences as easy", () => {
    const scores = readabilityScores(
      countText("The dog ran. The cat sat. We had fun."),
    );
    expect(scores?.readingEase).toBeGreaterThan(90);
  });
});

describe("easeBand", () => {
  it("finds the Flesch band for a score", () => {
    expect(easeBand(95).label).toBe("Very easy");
    expect(easeBand(65).label).toBe("Plain English");
    expect(easeBand(-20).label).toBe("Very difficult");
  });
});

describe("looksPassive", () => {
  it.each([
    ["The form was signed by the manager.", true],
    ["The report is being written.", true],
    ["Mistakes were quickly made.", true],
    ["The manager signed the form.", false],
    ["She is happy.", false],
  ])("%s → %s", (sentence, expected) => {
    expect(looksPassive(sentence)).toBe(expected);
  });
});

describe("checkSentences", () => {
  it("marks long and very long sentences", () => {
    const long = `Long ${"word ".repeat(29).trim()}.`;
    const veryLong = `Longer ${"word ".repeat(39).trim()}.`;
    const checks = checkSentences(`Short one. ${long} ${veryLong}`);
    expect(checks.map((check) => check.length)).toEqual([
      "ok",
      "long",
      "very-long",
    ]);
  });
});

describe("sentenceParts", () => {
  it("keeps every character of the text and marks passive sentences", () => {
    const text = "  The cake was eaten. I ate it.\n";
    const parts = sentenceParts(text, checkSentences(text));
    expect(parts.map((part) => part.text).join("")).toBe(text);
    expect(parts.find((part) => part.tone)).toEqual({
      text: "The cake was eaten.",
      tone: "accent",
      title: "Possible passive voice",
    });
  });
});
