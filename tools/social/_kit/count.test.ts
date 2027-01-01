import { describe, expect, it } from "vitest";

import { countFor, cutAt, foldText, unitsOf } from "./count";

describe("countFor on X", () => {
  it("counts Latin letters as 1, and emoji and CJK letters as 2", () => {
    expect(countFor("Hello, world", "x")).toBe(12);
    expect(countFor("😀", "x")).toBe(2);
    expect(countFor("👨‍👩‍👧‍👦", "x")).toBe(2);
    expect(countFor("👍🏽", "x")).toBe(2);
    expect(countFor("日本語", "x")).toBe(6);
  });

  it("counts each Hindi letter and vowel sign", () => {
    expect(countFor("नमस्ते", "x")).toBe(6);
  });

  it("counts styled letters as 2", () => {
    expect(countFor("𝗯𝗼𝗹𝗱", "x")).toBe(8);
  });

  it("counts any link as 23, also without https", () => {
    expect(
      countFor("https://example.com/a/very/long/path?with=things", "x"),
    ).toBe(23);
    expect(countFor("See example.com.", "x")).toBe(4 + 23 + 1);
    expect(countFor("me@example.com", "x")).toBe(14);
  });

  it("knows every ending that a domain can have", () => {
    for (const link of [
      "youtu.be/a",
      "amzn.to/a",
      "forms.gle/x",
      "example.co.jp",
      "example.com.br",
      "example.cloud",
    ])
      expect(countFor(link, "x"), link).toBe(23);
    // Not an ending, so X leaves it as text.
    expect(countFor("read.me.now.txt", "x")).toBe(15);
  });

  it("ends a link before a letter that can't be in it", () => {
    expect(countFor("https://example.com/a、次", "x")).toBe(27);
    expect(countFor("https://example.com次", "x")).toBe(25);
    expect(countFor("https://münchen.de/straße", "x")).toBe(23);
  });

  it("counts an accent made of two code points once", () => {
    expect(countFor("cafe\u0301", "x")).toBe(4);
  });
});

describe("countFor elsewhere", () => {
  it("counts an emoji on Threads by its bytes", () => {
    expect(countFor("Hi 😀", "threads")).toBe(7);
  });

  it("counts characters as people see them on Bluesky", () => {
    expect(countFor("👨‍👩‍👧‍👦 नमस्ते", "graphemes")).toBe(5);
  });

  it("leaves out the server of a mention on Mastodon", () => {
    expect(countFor("@ana@mastodon.example hi", "mastodon")).toBe(7);
    expect(countFor("https://example.com/@ana@b.example", "mastodon")).toBe(23);
  });

  it("counts nothing in an empty text", () => {
    for (const rule of [
      "x",
      "threads",
      "mastodon",
      "graphemes",
      "utf16",
    ] as const)
      expect(countFor("", rule)).toBe(0);
  });
});

describe("unitsOf", () => {
  it("gives back the whole text", () => {
    const text = "Look: https://example.com/x, 😀 @a@b.example\nend";
    for (const rule of ["x", "mastodon", "utf16"] as const)
      expect(
        unitsOf(text, rule)
          .map((unit) => unit.text)
          .join(""),
      ).toBe(text);
  });
});

describe("cutAt", () => {
  it("never cuts an emoji or a link", () => {
    expect(cutAt("ab😀c", 3, "x")).toEqual({ fits: "ab", rest: "😀c" });
    expect(cutAt("a https://example.com", 10, "x").fits).toBe("a ");
  });
});

describe("foldText", () => {
  const fold = { characters: 10, lines: 2 };
  it("folds by length and by lines", () => {
    expect(foldText("short", fold)).toBeUndefined();
    expect(foldText("a longer line", fold)).toBe("a longer l");
    expect(foldText("a\nb\nc", fold)).toBe("a\nb");
    expect(foldText("a\n\u2800\nc", fold)).toBe("a");
  });
});
