import { domainToUnicode } from "node:url";
import { describe, expect, it } from "vitest";

import {
  innerUrl,
  isTracking,
  paramsToJson,
  parseUrl,
  withParams,
} from "./logic";

/** Parses an address that must be valid. */
const parse = (text: string) => {
  const result = parseUrl(text);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};

describe("parseUrl", () => {
  it("splits an address", () => {
    expect(
      parse(
        "https://me:p%40s@shop.example:8443/a%20b/c?q=x+y&q=%E2%82%B9&flag&e=#top",
      ),
    ).toMatchObject({
      protocol: "https",
      username: "me",
      password: "p@s",
      host: "shop.example",
      port: "8443",
      path: "/a%20b/c",
      hash: "top",
      params: [
        { key: "q", value: "x y", raw: "q=x+y" },
        { key: "q", value: "₹" },
        { key: "flag", value: "", bare: true },
        { key: "e", value: "" },
      ],
    });
  });

  it("accepts addresses without a scheme and explains bad ones", () => {
    expect(parse("example.com/a")).toMatchObject({
      protocol: "https",
      port: "443 (default)",
    });
    expect(parse("localhost:3000/x")).toMatchObject({
      host: "localhost",
      port: "3000",
    });
    expect(parse("mailto:a@b.example?subject=hi")).toMatchObject({
      protocol: "mailto",
      path: "a@b.example",
      port: "",
    });
    expect(parseUrl("/a/b").ok).toBe(false);
    expect(parseUrl("https://exa mple.com").ok).toBe(false);
  });

  it("decodes international domains", () => {
    for (const host of [
      "münchen.example",
      "हिन्दी.example",
      "例え.テスト",
      "faß.example",
      "a-ü-b.example",
      "👍.example",
    ]) {
      const parts = parse(`https://${host}/`);
      expect(parts.unicodeHost).toBe(domainToUnicode(parts.host));
    }
  });

  it("warns about misleading addresses", () => {
    expect(parse("https://bank.example@evil.example/").notes.join()).toContain(
      "leads to evil.example",
    );
    expect(parse("http://a.example/?x=1&x=2").notes).toHaveLength(2);
  });
});

describe("parameters", () => {
  it("rebuilds an address and leaves untouched parameters alone", () => {
    const { params, href } = parse(
      "https://a.example/p?q=a+b%2f&utm_source=x&c#h?x",
    );
    expect(withParams(href, params)).toBe(href);
    expect(
      withParams(
        href,
        params.filter(({ key }) => !isTracking(key)),
      ),
    ).toBe("https://a.example/p?q=a+b%2f&c#h?x");
    expect(withParams(href, [{ key: "a&b", value: "₹ 1" }])).toBe(
      "https://a.example/p?a%26b=%E2%82%B9%201#h?x",
    );
    expect(withParams(href, [])).toBe("https://a.example/p#h?x");
  });

  it("writes JSON and finds inner addresses", () => {
    expect(
      JSON.parse(paramsToJson(parse("https://a.example/?a=1&b=2&a=3").params)),
    ).toEqual({ a: ["1", "3"], b: "2" });
    expect(innerUrl("https://b.example/x")).toBe("https://b.example/x");
    expect(innerUrl("https%3A%2F%2Fb.example")).toBe("https://b.example");
    expect(innerUrl("hello")).toBeUndefined();
  });

  it("knows tracking parameters", () => {
    expect(["utm_source", "fbclid", "GCLID"].every(isTracking)).toBe(true);
    expect(["id", "page", "source", "ref"].some(isTracking)).toBe(false);
  });
});
