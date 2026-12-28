import { describe, expect, it } from "vitest";

import { readPage } from "./page";

describe("readPage", () => {
  it("reads the tags in the head", () => {
    const facts = readPage(`<!doctype html><html lang="en-IN"><head>
      <title> Masala
        chai </title><meta name="Description" content="Ten minutes">
      <link rel="canonical" href="https://example.com/chai">
      <meta name="robots" content="NOINDEX"><meta name="viewport" content="width=device-width">
      <meta property="og:title" content="Chai"><meta property="og:image" content="">
      </head><body></body></html>`);
    expect(facts).toMatchObject({
      titles: ["Masala chai"],
      descriptions: ["Ten minutes"],
      canonicals: ["https://example.com/chai"],
      robots: ["noindex"],
      lang: "en-IN",
      viewport: true,
      shareTags: ["og:title"],
    });
  });

  it("keeps blocks apart, words whole and code out of the text", () => {
    const { text } = readPage(
      "<h1>One</h1><p>T<b>w</b>o</p><script>var three</script><style>.four{}</style><ul><li>Five</li><li>Six</li></ul>",
    );
    expect(text).toBe("One\nTwo\nFive\nSix");
  });

  it("tells a missing alt text from a blank one", () => {
    expect(
      readPage(
        '<img src="a.jpg"><img src="b.jpg" alt=""><img src="c.jpg" alt="Tea">',
      ).images.map(({ alt }) => alt),
    ).toEqual([undefined, "", "Tea"]);
  });

  it("names links by label, words or picture, and ignores titles inside an SVG", () => {
    const facts = readPage(
      '<title>Page</title><a href="/a"><img src="x" alt="Home"></a><a href="/b" aria-label="Cart"><svg><title>Icon</title></svg></a><a href="/c" rel="nofollow"></a>',
    );
    expect(facts.links).toEqual([
      { href: "/a", text: "Home", nofollow: false },
      { href: "/b", text: "Cart", nofollow: false },
      { href: "/c", text: "", nofollow: true },
    ]);
    expect(facts.titles).toEqual(["Page"]);
  });

  it("lists types of structured data, also nested ones, and spots broken JSON", () => {
    const facts = readPage(
      '<script type="application/ld+json">{"@graph":[{"@type":"Article","author":{"@type":"Person"}}]}</script><script type="application/ld+json">{oops}</script>',
    );
    expect(facts.schemas).toEqual([
      { types: ["Article", "Person"], error: false },
      { types: [], error: true },
    ]);
  });
});
