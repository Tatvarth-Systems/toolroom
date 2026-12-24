import { describe, expect, it } from "vitest";

import { makeShareLinks, readTags, shareHtml, type Share } from "./logic";

const SHARE: Share = {
  url: "https://shop.example/a?b=1&c=2#top",
  text: "Rock & roll 50% off",
  hashtags: "#sale, Pune Food",
  image: "",
};

/** Finds the link for one platform. */
const linkFor = (id: string, share: Partial<Share> = {}) =>
  makeShareLinks({ ...SHARE, ...share }).find((entry) => entry.id === id)!;

/** Reads one parameter back, as the platform does. */
const param = (id: string, key: string) =>
  new URL(linkFor(id).link).searchParams.get(key);

describe("makeShareLinks", () => {
  it("hands over address and text unharmed", () => {
    expect(param("facebook", "u")).toBe(SHARE.url);
    expect(param("linkedin", "url")).toBe(SHARE.url);
    expect(param("x", "url")).toBe(SHARE.url);
    expect(param("x", "text")).toBe(SHARE.text);
    expect(param("x", "hashtags")).toBe("sale,Pune,Food");
    expect(param("bluesky", "text")).toBe(
      `${SHARE.text} #sale #Pune #Food\n${SHARE.url}`,
    );
    expect(param("reddit", "title")).toBe(SHARE.text);
  });

  it("leaves out what is empty", () => {
    expect(linkFor("x", { text: "", hashtags: "" }).link).toBe(
      "https://x.com/intent/tweet?url=https%3A%2F%2Fshop.example%2Fa%3Fb%3D1%26c%3D2%23top",
    );
  });

  it("warns of long texts and a missing picture", () => {
    expect(linkFor("x", { text: "a".repeat(270) }).warning).toBeTruthy();
    expect(linkFor("x").warning).toBeUndefined();
    expect(linkFor("bluesky", { text: "a".repeat(300) }).warning).toBeTruthy();
    expect(linkFor("pinterest").warning).toBeTruthy();
    expect(
      linkFor("pinterest", { image: "shop.example/a.jpg" }).warning,
    ).toBeUndefined();
  });

  it("needs an address", () => {
    expect(makeShareLinks({ ...SHARE, url: "" })).toEqual([]);
    expect(makeShareLinks({ ...SHARE, url: "not a link" })).toEqual([]);
  });
});

describe("readTags", () => {
  it("cleans hashtags in any script", () => {
    expect(readTags("#दिवाली #a-b a,a")).toEqual(["दिवाली", "ab", "a"]);
  });
});

describe("shareHtml", () => {
  it("writes safe links", () => {
    const html = shareHtml(makeShareLinks({ ...SHARE, text: '"><script>' }));
    expect(html).not.toContain("<script>");
    expect(html).not.toMatch(/&(?!amp;)/);
  });
});
