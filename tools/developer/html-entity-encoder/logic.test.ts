import { describe, expect, it } from "vitest";

import { ENTITY_TO_CHAR } from "./entities";
import { decodeEntities, encodeEntities, hasEntities } from "./logic";

describe("encodeEntities", () => {
  it("escapes only markup by default", () => {
    expect(
      encodeEntities(`<a href="x">Tom & 'Jo' ₹5</a>`, "markup", "named"),
    ).toBe("&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jo&#39; ₹5&lt;/a&gt;");
  });

  it("matches the table on the page", () => {
    /** Encodes one character in all three styles. */
    const all = (char: string) =>
      (["named", "decimal", "hex"] as const).map((style) =>
        encodeEntities(char, "non-ascii", style),
      );
    expect(all("<")).toEqual(["&lt;", "&#60;", "&#x3C;"]);
    expect(all("©")).toEqual(["&copy;", "&#169;", "&#xA9;"]);
    expect(all("€")).toEqual(["&euro;", "&#8364;", "&#x20AC;"]);
    expect(all("₹")).toEqual(["&#8377;", "&#8377;", "&#x20B9;"]);
    expect(all("👋")).toEqual(["&#128075;", "&#128075;", "&#x1F44B;"]);
  });
});

describe("decodeEntities", () => {
  it("reads named, decimal and hex entities", () => {
    expect(
      decodeEntities("&lt;b&gt; &amp;amp; &copy; &#8377; &#x1f44b; &apos;"),
    ).toEqual({ output: "<b> &amp; © ₹ 👋 '", unknown: [] });
  });

  it("follows browsers for odd numbers", () => {
    expect(decodeEntities("&#150;&#0;&#xD800;&#99999999;").output).toBe(
      "–\uFFFD\uFFFD\uFFFD",
    );
  });

  it("leaves unknown names, bare ampersands and URLs alone", () => {
    expect(decodeEntities("&nope; R&D ?a=1&b=2")).toEqual({
      output: "&nope; R&D ?a=1&b=2",
      unknown: ["&nope;"],
    });
    expect(
      decodeEntities("&check;", (n) => (n === "check" ? "✓" : null)).output,
    ).toBe("✓");
  });

  it("round-trips every style", () => {
    const text = `<p class='a'>“Ñandú” & ₹1,000 – नमस्ते 👩‍💻</p>`;
    for (const style of ["named", "decimal", "hex"] as const)
      expect(
        decodeEntities(encodeEntities(text, "non-ascii", style)).output,
      ).toBe(text);
  });
});

it("has the 252 HTML 4 names plus apos", () => {
  expect(ENTITY_TO_CHAR.size).toBe(253);
  expect(ENTITY_TO_CHAR.get("yuml")).toBe("ÿ");
  expect(ENTITY_TO_CHAR.get("times")).toBe("×");
});

it("notices text that was escaped twice", () => {
  expect(hasEntities(decodeEntities("&amp;lt;b&amp;gt;").output)).toBe(true);
  expect(hasEntities(decodeEntities("&lt;b&gt; R&amp;D").output)).toBe(false);
});
