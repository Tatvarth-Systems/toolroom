import { describe, expect, it } from "vitest";

import { cleanText, inspectText, listCharacters } from "./logic";

const ALL = {
  invisible: true,
  spaces: true,
  punctuation: true,
  lookalikes: true,
  compose: true,
};

/** Lists findings as "code count kind". */
const find = (text: string) =>
  inspectText(text).findings.map(
    ({ code, count, kind }) => `${code} ${count} ${kind}`,
  );
/** Cleans a text with every option on. */
const clean = (text: string) => cleanText(inspectText(text).segments, ALL);

describe("inspectText", () => {
  it("finds invisible characters, odd spaces and typographic signs with their places", () => {
    expect(find("a\u200bb\u00a0c\u200b “x” – y…")).toEqual([
      "U+200B 2 invisible",
      "U+00A0 1 space",
      "U+201C 1 punctuation",
      "U+201D 1 punctuation",
      "U+2013 1 punctuation",
      "U+2026 1 punctuation",
    ]);
    expect(inspectText("ab\n👍c\u200b").findings[0].places).toEqual([
      { line: 2, column: 3 },
    ]);
    expect(find("plain text\twith\r\nlines ₹ é नमस्ते")).toEqual([]);
  });

  it("finds blank and formatting characters that are easy to miss", () => {
    expect(find("a\u2800b\ufff9c\u206ad")).toEqual([
      "U+2800 1 space",
      "U+FFF9 1 invisible",
      "U+206A 1 invisible",
    ]);
  });

  it("leaves joiners and selectors where they belong", () => {
    expect(find("👨‍👩‍👧 ❤️ 👩🏽‍💻 क्‍ष می‌خواهم 🏴󠁧󠁢󠁳󠁣󠁴󠁿")).toEqual([]);
    expect(find("a\u200db")).toEqual(["U+200D 1 invisible"]);
  });

  it("reveals text hidden in tag characters", () => {
    const secret = [..."hi there"]
      .map((char) => String.fromCodePoint(0xe0000 + char.charCodeAt(0)))
      .join("");
    const result = inspectText(`Hello${secret}!`);
    expect(result.hidden).toBe("hi there");
    expect(clean(`Hello${secret}!`)).toBe("Hello!");
  });

  it("finds look-alike letters only in mixed words", () => {
    expect(find("p\u0430ypal Москва οδός")).toEqual(["U+0430 1 lookalike"]);
    expect(clean("p\u0430ypal Москва")).toBe("paypal Москва");
  });

  it("finds direction overrides, control characters and damage", () => {
    expect(find("a\u202eb\u0007\ufffd")).toEqual([
      "U+202E 1 direction",
      "U+0007 1 control",
      "U+FFFD 1 damaged",
    ]);
    expect(clean("a\u202eb\u0007\ufffd")).toBe("ab\ufffd");
  });

  it("measures text", () => {
    expect(inspectText("é👨‍👩‍👧").sizes).toEqual({
      characters: 2,
      codePoints: 6,
      utf16: 9,
      utf8: 20,
    });
    expect(inspectText("e\u0301").decomposed).toBe(true);
    expect(clean("e\u0301")).toBe("é");
  });
});

describe("cleanText", () => {
  it("replaces signs and only what was chosen", () => {
    expect(clean("“It’s” – ok…\u2028x")).toBe('"It\'s" - ok...\nx');
    const { segments } = inspectText("“a”\u00a0b");
    expect(cleanText(segments, { ...ALL, punctuation: false })).toBe("“a” b");
  });
});

describe("listCharacters", () => {
  it("describes each character", () => {
    expect(listCharacters("a₹👍", 2)).toEqual([
      { char: "a", code: "U+0061", utf8: "61", script: "Latin letter" },
      { char: "₹", code: "U+20B9", utf8: "E2 82 B9", script: "Currency sign" },
    ]);
  });
});
