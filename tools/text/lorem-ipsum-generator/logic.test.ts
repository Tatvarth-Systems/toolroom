import { describe, expect, it } from "vitest";

import {
  DEFAULT_LOREM_OPTIONS,
  generateLorem,
  MAX_COUNT,
  type LoremOptions,
} from "./logic";

/** A repeatable stand-in for random picks. */
const seeded = (seed = 1) => {
  let state = seed;
  return (max: number) => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state % max;
  };
};

/** Generates with the defaults plus the given changes. */
const lorem = (change: Partial<LoremOptions> = {}) =>
  generateLorem({ ...DEFAULT_LOREM_OPTIONS, ...change }, seeded());

describe("generateLorem", () => {
  it("makes paragraphs separated by blank lines, starting with the classic sentence", () => {
    const text = lorem();
    const paragraphs = text.split("\n\n");
    expect(paragraphs).toHaveLength(3);
    expect(
      text.startsWith(
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. ",
      ),
    ).toBe(true);
    for (const paragraph of paragraphs)
      expect(paragraph).toMatch(/^[A-Z].*\.$/);
  });

  it("can start without the classic sentence", () => {
    expect(
      lorem({ classicStart: false }).startsWith(
        "Lorem ipsum dolor sit amet, consectetur",
      ),
    ).toBe(false);
  });

  it("makes an exact number of words or sentences", () => {
    expect(lorem({ unit: "words", count: 25 }).split(" ")).toHaveLength(25);
    expect(lorem({ unit: "words", count: 3 })).toBe("Lorem ipsum dolor");
    expect(lorem({ unit: "sentences", count: 4 }).match(/\./g)).toHaveLength(4);
  });

  it("writes HTML paragraphs and lists, and Markdown lists", () => {
    expect(lorem({ format: "html", count: 2 })).toMatch(
      /^<p>Lorem.*<\/p>\n<p>.*<\/p>$/,
    );
    const list = lorem({ unit: "items", count: 3, format: "html" });
    expect(list.match(/<li>/g)).toHaveLength(3);
    expect(list.startsWith("<ul>\n  <li>Lorem ipsum dolor sit amet</li>")).toBe(
      true,
    );
    expect(lorem({ unit: "items", count: 2, format: "markdown" })).toMatch(
      /^- .+\n- .+$/,
    );
  });

  it("makes Hindi placeholder text ending sentences with a danda", () => {
    const text = lorem({ language: "hindi", unit: "sentences", count: 2 });
    expect(text.match(/।/g)).toHaveLength(2);
    expect(text).not.toMatch(/[a-z]/i);
  });

  it("caps very large counts", () => {
    expect(lorem({ unit: "words", count: 10 ** 9 }).split(" ")).toHaveLength(
      MAX_COUNT.words,
    );
  });
});
