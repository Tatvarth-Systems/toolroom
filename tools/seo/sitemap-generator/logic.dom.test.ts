import { describe, expect, it } from "vitest";

import {
  checkSitemap,
  isSitemapDate,
  planSitemap,
  readSitemap,
  writeSitemaps,
} from "./logic";

/** Wraps entries in a sitemap. */
const wrap = (body: string) =>
  `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;

/** Reads and checks a sitemap in one go. */
const check = (text: string) => checkSitemap(readSitemap(text).sitemap!);

describe("isSitemapDate", () => {
  it("takes dates and times with a zone", () => {
    for (const text of [
      "2027",
      "2027-01",
      "2027-01-05",
      "2027-01-05T18:00:15+05:30",
      "2027-01-05T18:00Z",
    ])
      expect(isSitemapDate(text)).toBe(true);
  });

  it("refuses other forms, missing zones and days that don't exist", () => {
    for (const text of [
      "",
      "05/01/2027",
      "2027-1-5",
      "2027-01-05T18:00:15",
      "2027-02-30",
      "2027-13-01",
      "2027-01-05T25:00Z",
    ])
      expect(isSitemapDate(text)).toBe(false);
  });
});

describe("planSitemap", () => {
  it("drops repeats, keeps dates and reports the rest", () => {
    const plan = planSitemap(
      "https://example.com/\nhttps://example.com/a 2027-01-05\nhttps://example.com/a\nhttps://example.com/b yesterday\nnonsense",
    );
    expect(plan.entries).toEqual([
      { url: "https://example.com/", lastmod: "" },
      { url: "https://example.com/a", lastmod: "2027-01-05" },
      { url: "https://example.com/b", lastmod: "" },
    ]);
    expect(plan.repeats).toBe(1);
    expect(plan.issues.map(({ line }) => line)).toEqual([4, 5]);
  });

  it("lists every site in the list", () => {
    expect(
      planSitemap(
        "http://example.com\nhttps://example.com\nhttps://example.com/a",
      ).hosts,
    ).toEqual(["https://example.com", "http://example.com"]);
  });
});

describe("writeSitemaps", () => {
  it("escapes addresses and reads back the same", () => {
    const { entries } = planSitemap(
      "https://example.com/?a=1&b='x' 2027-01-05",
    );
    const [file, ...others] = writeSitemaps(entries);
    expect(others).toEqual([]);
    expect(file.text).toContain("?a=1&amp;b=");
    expect(readSitemap(file.text).sitemap?.entries).toEqual([
      { ...entries[0], hasHints: false },
    ]);
  });

  it("splits a long list and names the parts in an index", () => {
    const entries = Array.from({ length: 5 }, (_, index) => ({
      url: `https://example.com/${index}`,
      lastmod: "",
    }));
    const files = writeSitemaps(entries, { mostUrls: 2 });
    expect(files.map(({ name }) => name)).toEqual([
      "sitemap.xml",
      "sitemap-1.xml",
      "sitemap-2.xml",
      "sitemap-3.xml",
    ]);
    const index = readSitemap(files[0].text).sitemap;
    expect(index?.kind).toBe("index");
    expect(index?.entries[2].url).toBe("https://example.com/sitemap-3.xml");
  });

  it("splits by size too", () => {
    const entries = Array.from({ length: 4 }, (_, index) => ({
      url: `https://example.com/${"x".repeat(200)}${index}`,
      lastmod: "",
    }));
    const files = writeSitemaps(entries, { mostBytes: 700 });
    expect(files.length).toBeGreaterThan(2);
    expect(files.slice(1).every(({ text }) => text.length <= 700)).toBe(true);
  });

  it("writes nothing for an empty list", () => {
    expect(writeSitemaps([])).toEqual([]);
  });
});

describe("readSitemap", () => {
  it("explains pages, broken XML and other XML", () => {
    expect(readSitemap("<!DOCTYPE html><html></html>").error).toMatch(
      /web page/,
    );
    expect(
      readSitemap(wrap("<url><loc>https://example.com/?a&b</loc></url>")).error,
    ).toMatch(/valid XML/);
    expect(readSitemap("<rss></rss>").error).toMatch(/<rss>/);
  });
});

describe("checkSitemap", () => {
  it("is content with a clean file", () => {
    expect(check(wrap("<url><loc>https://example.com/</loc></url>"))).toEqual([
      { level: "good", text: "Valid sitemap with 1 address." },
    ]);
  });

  it("finds relative addresses, mixed sites, repeats, dates and hints", () => {
    const found = check(
      wrap(
        "<url><loc>/a</loc></url><url><loc>http://example.com/b</loc><priority>1</priority></url><url><loc>https://example.com/c</loc><lastmod>5 Jan</lastmod></url><url><loc>https://example.com/c</loc></url>",
      ),
    ).map(({ text }) => text);
    for (const part of [
      "complete",
      "2 sites",
      "listed twice",
      "http instead",
      "date of these",
      "priority",
    ])
      expect(found.some((text) => text.includes(part))).toBe(true);
  });

  it("asks for the namespace", () => {
    expect(
      check("<urlset><url><loc>https://example.com/</loc></url></urlset>")[0]
        .text,
    ).toMatch(/xmlns/);
  });
});
