import { describe, expect, it } from "vitest";

import { readPage } from "../_kit/page";
import { checkPhrase, countTopWords, reviewPage, sumLinks } from "./logic";

const GOOD = `<!doctype html><html lang="en"><head><title>Masala chai recipe</title>
<meta name="description" content="A masala chai recipe with ginger."><meta name="viewport" content="width=device-width">
<link rel="canonical" href="https://example.com/masala-chai-recipe">
<meta property="og:title" content="a"><meta property="og:description" content="b"><meta property="og:image" content="c">
<script type="application/ld+json">{"@type":"Recipe"}</script></head>
<body><h1>Masala chai recipe</h1><p>${"Boil the milk slowly. ".repeat(20)}</p><h2>Steps</h2>
<img src="/a.jpg" alt="Tea"><a href="/more">All recipes</a><a href="https://other.example/">Tea board</a></body></html>`;

/** Lists the problems and advice for a page. */
const faults = (html: string, options = {}) =>
  reviewPage(readPage(html), options)
    .sections.flatMap(({ checks }) => checks)
    .filter(({ level }) => level !== "good")
    .map(({ text }) => text);

describe("reviewPage", () => {
  it("finds nothing wrong with a good page", () => {
    expect(
      faults(GOOD, {
        phrase: "masala chai recipe",
        address: "https://www.example.com/masala-chai-recipe",
      }),
    ).toEqual([]);
  });

  it("puts a noindex first", () => {
    const [first] = faults(
      GOOD.replace(
        "</head>",
        '<meta name="robots" content="noindex, follow"></head>',
      ),
    );
    expect(first).toMatch(/noindex/);
  });

  it("doesn't take the value of another rule for none", () => {
    const page = GOOD.replace(
      "</head>",
      '<meta name="robots" content="index, max-image-preview:none"></head>',
    );
    expect(faults(page).join("\n")).not.toMatch(/leave this page out/);
  });

  it("finds what a bare page lacks", () => {
    const found = faults(
      '<h3>Hi</h3><h5></h5><img src="x.png"><a href="http://example.com"></a><a href="/a">Read more</a>',
    ).join("\n");
    for (const part of [
      "no title",
      "no meta description",
      "no canonical",
      "language",
      "viewport",
      "previews",
      "h1",
      "skipped",
      "no words",
      "alt text",
      "Read more",
      "http instead",
    ])
      expect(found).toContain(part);
  });

  it("notices a page that scripts fill in, and broken structured data", () => {
    const found = faults(
      '<div id="root"></div><script src="/app.js"></script><script type="application/ld+json">{a}</script>',
    ).join("\n");
    expect(found).toMatch(/Scripts probably add/);
    expect(found).toMatch(/JSON has a mistake/);
  });
});

describe("sumLinks", () => {
  /** Makes a link with some words. */
  const link = (href: string) => ({ href, text: "x", nofollow: false });

  it("tells inside from outside, ignoring www and links that aren't pages", () => {
    expect(
      sumLinks(
        [
          "/a",
          "b.html",
          "https://www.example.com/c",
          "//cdn.example.net/d",
          "https://other.example",
          "#top",
          "mailto:a@example.com",
          "tel:1",
        ].map(link),
        "example.com",
      ),
    ).toMatchObject({ inside: 3, outside: 2 });
  });
});

describe("checkPhrase", () => {
  it("counts whole words only", () => {
    const page = readPage("<p>Tea, teapot and tea. Steam tea</p>");
    expect(checkPhrase(page, " TEA ", "").at(-1)?.text).toBe(
      "It stands 3 times in the text.",
    );
  });

  it("looks for the phrase in the address with dashes", () => {
    const page = readPage("<p>x</p>");
    expect(
      checkPhrase(page, "masala chai", "https://example.com/masala-chai")[0]
        .text,
    ).toBe("Found in: address.");
  });

  it("says nothing without a phrase", () => {
    expect(checkPhrase(readPage(""), "  ", "")).toEqual([]);
  });
});

describe("countTopWords", () => {
  it("skips fillers, numbers and words used once", () => {
    expect(
      countTopWords(["The", "the", "Tea", "tea", "2027", "2027", "milk"]),
    ).toEqual([{ word: "tea", count: 2 }]);
  });
});
