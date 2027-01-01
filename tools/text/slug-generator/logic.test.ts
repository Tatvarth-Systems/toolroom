import { describe, expect, it } from "vitest";

import {
  DEFAULT_SLUG_OPTIONS,
  makeSlugs,
  slugify,
  type SlugOptions,
} from "./logic";

/** Slugifies with the defaults plus the given changes. */
const slug = (title: string, change: Partial<SlugOptions> = {}) =>
  slugify(title, { ...DEFAULT_SLUG_OPTIONS, ...change });

describe("slugify", () => {
  it("makes a clean slug from a title", () => {
    expect(slug("Café & Bar: Top 10 Tips!")).toBe("cafe-and-bar-top-10-tips");
    expect(slug("  Don't   miss — the  “Big” sale ")).toBe(
      "dont-miss-the-big-sale",
    );
    expect(slug("Straße in Łódź")).toBe("strasse-in-lodz");
  });

  it("matches the examples on the page", () => {
    expect(slug("10 Easy Monsoon Recipes You'll Love")).toBe(
      "10-easy-monsoon-recipes-youll-love",
    );
    expect(slug("Café & Bakery Guide: Pune Edition")).toBe(
      "cafe-and-bakery-guide-pune-edition",
    );
    expect(slug("मुंबई में बारिश का मौसम")).toBe("mumbai-men-barish-ka-mausam");
  });

  it("writes Hindi titles in English letters, or keeps them", () => {
    expect(slug("मुंबई में बारिश")).toBe("mumbai-men-barish");
    expect(slug("मुंबई में बारिश", { letters: "original" })).toBe("मुंबई-में-बारिश");
  });

  it("keeps scripts it can't convert", () => {
    expect(slug("சென்னை news")).toBe("சென்னை-news");
  });

  it("uses other separators and keeps capitals when asked", () => {
    expect(slug("Hello World", { separator: "_", lowercase: false })).toBe(
      "Hello_World",
    );
  });

  it("leaves out stop words, but never every word", () => {
    expect(slug("The Best of the Year", { stopWords: true })).toBe("best-year");
    expect(slug("The And", { stopWords: true })).toBe("the-and");
  });

  it("cuts long slugs between words", () => {
    expect(
      slug("How to file your income tax return online", { maxLength: 20 }),
    ).toBe("how-to-file-your");
    expect(slug("Supercalifragilistic", { maxLength: 5 })).toBe("super");
  });
});

describe("makeSlugs", () => {
  it("never repeats a slug and keeps numbers inside the limit", () => {
    expect(
      makeSlugs("foo\nfoo\nfoo 2\nfoo-2", DEFAULT_SLUG_OPTIONS).slugs,
    ).toEqual(["foo", "foo-2", "foo-2-2", "foo-2-3"]);
    expect(
      makeSlugs("aaaa bbbb\naaaa bbbb", {
        ...DEFAULT_SLUG_OPTIONS,
        maxLength: 9,
      }).slugs,
    ).toEqual(["aaaa-bbbb", "aaaa-bb-2"]);
  });

  it.each([
    ["स्वर", "svar"],
    ["नम्बर", "nambar"],
    ["सितम्बर", "sitambar"],
    ["क्रम", "kram"],
    ["पत्थर", "patthar"],
    ["दोस्त", "dost"],
    ["अगस्त", "agast"],
    ["शब्द", "shabd"],
    ["महाराष्ट्र", "maharashtra"],
    ["सत्य", "satya"],
    ["बुद्ध", "buddha"],
  ])("writes %s as %s", (hindi, english) =>
    expect(makeSlugs(hindi, DEFAULT_SLUG_OPTIONS).slugs).toEqual([english]),
  );

  it("makes one slug per line, keeping blank lines and numbering repeats", () => {
    expect(
      makeSlugs(
        "Hello World\n\nhello world!\nHello, World",
        DEFAULT_SLUG_OPTIONS,
      ),
    ).toEqual({
      slugs: ["hello-world", "", "hello-world-2", "hello-world-3"],
      repeats: 2,
    });
    expect(
      makeSlugs("a\na", { ...DEFAULT_SLUG_OPTIONS, unique: false }).slugs,
    ).toEqual(["a", "a"]);
  });
});
