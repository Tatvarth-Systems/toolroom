import { describe, expect, it } from "vitest";

import {
  checkTags,
  domainOf,
  NO_TAGS,
  readSource,
  writeTags,
  type PageTags,
} from "./logic";

const FULL: PageTags = {
  title: 'Tea & "Toast"',
  description: "Breakfast in Pune.",
  url: "https://cafe.example/",
  image: "https://cafe.example/a.jpg",
  imageAlt: "A cup of tea",
  siteName: "Cafe",
  type: "website",
  card: "summary_large_image",
};

describe("readSource", () => {
  it("reads tags in any order and with any quotes", () => {
    const { tags, borrowed } = readSource(`<head>
      <!-- <meta property="og:title" content="Old"> -->
      <script>var a = '<meta property="og:title" content="Script">';</script>
      <meta content='Tea &amp; "Toast" > more' property='og:title' />
      <META NAME=twitter:card CONTENT=summary>
      <meta property="og:image" content="https://a.example/1.jpg">
      <meta property="og:image" content="https://a.example/2.jpg">`);
    expect(tags.title).toBe('Tea & "Toast" > more');
    expect(tags.card).toBe("summary");
    expect(tags.image).toBe("https://a.example/1.jpg");
    expect(borrowed).toEqual([]);
  });

  it("falls back to the title, description and address of the page", () => {
    const { tags, borrowed } = readSource(
      `<title>My\n page</title><meta name="description" content="About"><link rel="canonical" href="https://a.example/x">`,
    );
    expect(tags).toMatchObject({
      title: "My page",
      description: "About",
      url: "https://a.example/x",
    });
    expect(borrowed).toEqual(["title", "description", "url"]);
  });

  it("survives empty, broken and huge input", () => {
    expect(readSource("").tags).toEqual(NO_TAGS);
    expect(readSource('<meta property="og:title" content="a').tags).toEqual(
      NO_TAGS,
    );
    const start = performance.now();
    readSource("<meta '".repeat(20_000));
    readSource("<!--".repeat(200_000));
    readSource("<script>".repeat(100_000));
    expect(performance.now() - start).toBeLessThan(3000);
  });
});

describe("writeTags", () => {
  it("writes tags that read back the same", () => {
    expect(readSource(writeTags(FULL)).tags).toEqual(FULL);
  });

  it("leaves out empty fields and fills in the usual types", () => {
    expect(writeTags({ ...NO_TAGS, title: "A" })).toBe(
      `<meta property="og:title" content="A">\n<meta property="og:type" content="website">\n<meta name="twitter:card" content="summary_large_image">`,
    );
    expect(writeTags(NO_TAGS)).toBe("");
    expect(writeTags(FULL, { width: 1200, height: 630 })).toContain(
      `og:image:width" content="1200"`,
    );
  });
});

describe("checkTags", () => {
  it("is happy with a complete page", () => {
    const checks = checkTags(FULL, [], { width: 1200, height: 630, size: 9 });
    expect(checks.every(({ level }) => level === "good")).toBe(true);
  });

  it("names what is missing", () => {
    expect(checkTags(NO_TAGS, [])[0].text).toContain(
      "og:title, og:image, og:url, og:type",
    );
    expect(checkTags(FULL, ["title"])[0].level).toBe("missing");
    expect(
      checkTags({ ...FULL, image: "/a.jpg" }, []).some(({ text }) =>
        text.includes("full address"),
      ),
    ).toBe(true);
  });

  it("looks at the picture", () => {
    for (const [width, height] of [
      [100, 100],
      [500, 260],
      [1080, 1080],
    ])
      expect(
        checkTags(FULL, [], { width, height, size: 1 }).some(
          ({ level }) => level !== "good",
        ),
      ).toBe(true);
  });
});

describe("domainOf", () => {
  it("shortens addresses", () => {
    expect(domainOf("https://www.cafe.example/menu")).toBe("cafe.example");
    expect(domainOf("cafe")).toBe("");
  });
});
