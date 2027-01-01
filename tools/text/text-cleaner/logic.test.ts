import { describe, expect, it } from "vitest";

import {
  cleanUpText,
  DEFAULT_CLEANER_OPTIONS,
  removeAccents,
  type CleanerOptions,
} from "./logic";
import { stripMarkdown } from "./markdown";

const NONE: CleanerOptions = {
  invisible: false,
  spaces: false,
  punctuation: false,
  markdown: false,
  emoji: false,
  accents: false,
  nonAscii: false,
  tidy: false,
};

describe("cleanUpText", () => {
  it("removes whole emoji and accents typed as marks", () => {
    const options = {
      ...DEFAULT_CLEANER_OPTIONS,
      emoji: true,
      accents: true,
    };
    expect(
      cleanUpText(
        "a🏴\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}b☝🏽c⛹🏽‍♀️d👨‍👩‍👧e",
        options,
      ).text,
    ).toBe("abcde");
    expect(removeAccents("Cafe\u0301 नी")).toEqual({
      text: "Cafe नी",
      count: 1,
    });
  });

  it("removes invisible characters, fixes spaces and straightens quotes by default", () => {
    const { text, changes } = cleanUpText(
      "It\u200bs \u201cdone\u201d\u00a0\u2014 really\u2026",
      DEFAULT_CLEANER_OPTIONS,
    );
    expect(text).toBe('Its "done" - really...');
    expect(changes).toEqual([
      { step: "invisible", count: 1 },
      { step: "spaces", count: 1 },
      { step: "punctuation", count: 4 },
      { step: "markdown", count: 0 },
      { step: "tidy", count: 0 },
    ]);
  });

  it("keeps emoji joiners and Indian-script joiners intact", () => {
    const family = "👨‍👩‍👧";
    const hindi = "क्‍ष";
    expect(
      cleanUpText(`${family} ${hindi}`, DEFAULT_CLEANER_OPTIONS).text,
    ).toBe(`${family} ${hindi}`);
  });

  it("removes emoji but keeps © and digits", () => {
    expect(
      cleanUpText("Great 👍🏽 deal 🇮🇳 © 2025 1️⃣", {
        ...NONE,
        emoji: true,
        tidy: true,
      }).text,
    ).toBe("Great deal © 2025 1");
  });

  it("removes non-ASCII characters only when asked", () => {
    expect(cleanUpText("₹500 नमस्ते ok", { ...NONE, nonAscii: true }).text).toBe(
      "500  ok",
    );
  });

  it("does nothing with every step off", () => {
    expect(cleanUpText("  “a”  ", NONE)).toEqual({
      text: "  “a”  ",
      changes: [],
    });
  });
});

describe("removeAccents", () => {
  it("turns accented Latin letters into plain ones and leaves other scripts alone", () => {
    expect(removeAccents("Café Ångström straße Łódź नमस्ते")).toEqual({
      text: "Cafe Angstrom strasse Lodz नमस्ते",
      count: 7,
    });
  });
});

describe("stripMarkdown", () => {
  it("removes formatting and keeps the words", () => {
    const markdown = [
      "## Key points",
      "",
      "**Bold** and *italic* and __strong__ and _em_ and ~~old~~.",
      "* first item",
      "+ second item",
      "> A quote with [a link](https://example.com) and ![a chart](c.png).",
      "Run `npm install` first.",
      "---",
      "```js",
      "const total = 1;",
      "```",
    ].join("\n");
    expect(stripMarkdown(markdown).text).toBe(
      [
        "Key points",
        "",
        "Bold and italic and strong and em and old.",
        "- first item",
        "- second item",
        "A quote with a link and a chart.",
        "Run npm install first.",
        "const total = 1;",
        "",
      ].join("\n"),
    );
  });

  it("leaves snake_case names, maths and lone asterisks alone", () => {
    const text = "user_id and max_value_2 cost 2 * 3 = 6 *";
    expect(stripMarkdown(text)).toEqual({ text, count: 0 });
  });
});
