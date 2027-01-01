import { describe, expect, it } from "vitest";

import { cleanLink, cleanText } from "./logic";

/** Cleans one link and gives only the new address. */
const clean = (link: string) => cleanLink(link, false).after;

describe("cleanLink", () => {
  it.each([
    [
      "https://shop.example/a?id=7&utm_source=x&fbclid=abc#top",
      "https://shop.example/a?id=7#top",
    ],
    [
      "https://youtu.be/dQw4w9WgXcQ?si=abc&t=42",
      "https://youtu.be/dQw4w9WgXcQ?t=42",
    ],
    ["https://x.com/a/status/1?s=20&t=abc", "https://x.com/a/status/1"],
    [
      "https://www.amazon.in/Some-Book/dp/B0ABC/ref=sr_1_3?crid=1&qid=17&sr=8-3&th=1",
      "https://www.amazon.in/Some-Book/dp/B0ABC?th=1",
    ],
    [
      "https://www.flipkart.com/p/itm1?pid=MOB1&lid=LST1&marketplace=FLIPKART",
      "https://www.flipkart.com/p/itm1?pid=MOB1&marketplace=FLIPKART",
    ],
    [
      "https://www.google.com/search?q=mango+pickle&ved=1&ei=2",
      "https://www.google.com/search?q=mango+pickle",
    ],
    ["https://news.example/a#utm_source=feed", "https://news.example/a"],
    ["https://news.example/a#section-2", "https://news.example/a#section-2"],
  ])("cleans %s", (link, expected) => {
    expect(clean(link)).toBe(expected);
  });

  it("leaves other parameters exactly as they were written", () => {
    const link = "https://a.example/x?q=a%20b+c&sig=%2F%3d&empty=&flag";
    expect(clean(link)).toBe(link);
    expect(clean(`${link}&gclid=1`)).toBe(link);
    // The same letters mean something else on other sites.
    expect(clean("https://a.example/v?s=20&t=5")).toBe(
      "https://a.example/v?s=20&t=5",
    );
  });

  it("goes past redirect pages, also several in a row", () => {
    const target = "https://shop.example/a?id=7&utm_medium=social";
    const inner = `https://www.google.com/url?q=${encodeURIComponent(target)}&sa=D`;
    const result = cleanLink(
      `https://l.facebook.com/l.php?u=${encodeURIComponent(inner)}&h=AT0`,
      false,
    );
    expect(result.after).toBe("https://shop.example/a?id=7");
    expect(result.skipped).toEqual(["l.facebook.com", "www.google.com"]);
    expect(
      clean(
        `https://eur01.safelinks.protection.outlook.com/?url=${encodeURIComponent(target)}&data=05`,
      ),
    ).toBe("https://shop.example/a?id=7");
    expect(
      clean(
        "https://urldefense.com/v3/__https://shop.example/a?id=7__;!!abc!def$",
      ),
    ).toBe("https://shop.example/a?id=7");
    expect(clean("https://www.google.com/amp/s/news.example/story")).toBe(
      "https://news.example/story",
    );
  });

  it("doesn't follow a redirect to anything but a web address", () => {
    const link = "https://www.google.com/url?q=javascript:alert(1)";
    expect(clean(link)).toBe(link);
  });

  it("keeps affiliate codes unless asked, and names short links", () => {
    const link = "https://www.amazon.in/dp/B0ABC?tag=asha-21";
    expect(clean(link)).toBe(link);
    expect(cleanLink(link, true).after).toBe("https://www.amazon.in/dp/B0ABC");
    const shop = "https://www.flipkart.com/p/x?affid=asha&affExtParam1=mail";
    expect(clean(shop)).toBe(shop);
    expect(cleanLink("https://bit.ly/3abc", false).short).toBe(true);
  });
});

it("cleans links inside a message and keeps the rest", () => {
  const { text, links } = cleanText(
    "Look (https://a.example/x?utm_source=wa), or https://b.example/y?a=1&amp;b=2.\nhttps://c.example/z?a=1&amp;fbclid=9!",
    false,
  );
  expect(text).toBe(
    "Look (https://a.example/x), or https://b.example/y?a=1&amp;b=2.\nhttps://c.example/z?a=1!",
  );
  expect(links).toHaveLength(3);
});
