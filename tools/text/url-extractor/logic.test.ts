import { describe, expect, it } from "vitest";

import {
  DEFAULT_LINK_OPTIONS,
  extractLinks,
  linksCsv,
  trimLink,
  type LinkOptions,
} from "./logic";

/** Extracts with the defaults plus the given changes and lists the links. */
const links = (text: string, change: Partial<LinkOptions> = {}) =>
  extractLinks(text, { ...DEFAULT_LINK_OPTIONS, ...change }).links.map(
    (link) => link.url,
  );

describe("extractLinks", () => {
  it("separates joined links and trims closing marks", () => {
    const urls = (text: string, stripTracking = false) =>
      extractLinks(text, { ...DEFAULT_LINK_OPTIONS, stripTracking }).links.map(
        ({ url }) => url,
      );
    expect(
      urls(
        "https://x.example/a,https://y.example/b “https://z.example/c” https://w.example/d।",
      ),
    ).toEqual([
      "https://x.example/a",
      "https://y.example/b",
      "https://z.example/c",
      "https://w.example/d",
    ]);
    expect(urls("https://x.example/it's 'https://x.example/b'")).toEqual([
      "https://x.example/it's",
      "https://x.example/b",
    ]);
    expect(urls("https://web.example/2020/https://x.example/")).toHaveLength(1);
    expect(
      urls(
        "https://x.example/?q=a%20b&arr[]=1&utm_source=m&flag&igsh=1#top",
        true,
      ),
    ).toEqual(["https://x.example/?q=a%20b&arr[]=1&flag#top"]);
  });

  it("finds links in running text without the punctuation around them", () => {
    expect(
      links(
        "See https://example.com/a?b=1. Also (https://shop.example/sale), and www.blog.example!",
      ),
    ).toEqual([
      "https://example.com/a?b=1",
      "https://shop.example/sale",
      "https://www.blog.example",
    ]);
  });

  it("keeps brackets that belong to the link", () => {
    expect(
      links("Read https://en.wikipedia.org/wiki/Pune_(disambiguation)."),
    ).toEqual(["https://en.wikipedia.org/wiki/Pune_(disambiguation)"]);
  });

  it("finds links in HTML and decodes &amp;", () => {
    expect(
      links('<a href="https://example.com/p?a=1&amp;b=2">Buy</a>'),
    ).toEqual(["https://example.com/p?a=1&b=2"]);
  });

  it("removes repeats, including a trailing slash difference, and counts them", () => {
    const result = extractLinks(
      "https://a.example/ https://a.example https://b.example",
      DEFAULT_LINK_OPTIONS,
    );
    expect(result.links.map((link) => [link.url, link.count])).toEqual([
      ["https://a.example/", 2],
      ["https://b.example", 1],
    ]);
    expect(result).toMatchObject({ found: 3, distinct: 2 });
  });

  it("skips www links when asked, and non-links", () => {
    expect(
      links("www.a.example http://localhost:3000", { www: false }),
    ).toEqual([]);
  });

  it("removes tracking parameters when asked", () => {
    const result = extractLinks(
      "https://shop.example/item?id=7&utm_source=mail&utm_medium=email&fbclid=xyz",
      { ...DEFAULT_LINK_OPTIONS, stripTracking: true },
    );
    expect(result.links[0].url).toBe("https://shop.example/item?id=7");
    expect(result.cleaned).toBe(1);
  });

  it("lists websites only, sorted and filtered", () => {
    const text =
      "https://www.b.example/x https://a.example/1 https://a.example/2 https://ads.c.example";
    expect(
      links(text, { domainsOnly: true, sort: "az", exclude: "ads." }),
    ).toEqual(["a.example", "b.example"]);
  });
});

describe("trimLink", () => {
  it("drops closing punctuation but not query characters", () => {
    expect(trimLink("https://x.example/?q=a,b.")).toBe(
      "https://x.example/?q=a,b",
    );
    expect(trimLink("https://x.example/a]")).toBe("https://x.example/a");
  });
});

describe("linksCsv", () => {
  it("writes link, website and count", () => {
    expect(
      linksCsv(
        [{ url: "https://a.example/x", domain: "a.example", count: 2 }],
        false,
      ),
    ).toBe(
      '"Link","Website","Times found"\r\n"https://a.example/x","a.example","2"',
    );
  });
});
