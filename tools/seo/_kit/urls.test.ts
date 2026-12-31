import { describe, expect, it } from "vitest";

import { readUrl, readUrlList } from "./urls";

describe("readUrl", () => {
  it("adds https to a bare domain and keeps a port", () => {
    expect(readUrl("example.com/a")?.href).toBe("https://example.com/a");
    expect(readUrl("example.com:8080/a")?.href).toBe(
      "https://example.com:8080/a",
    );
  });

  it("resolves a path only when there is a site to resolve it against", () => {
    expect(readUrl("/about", "https://example.com")?.href).toBe(
      "https://example.com/about",
    );
    expect(readUrl("/about")).toBeUndefined();
  });

  it("refuses other schemes and plain words", () => {
    for (const text of [
      "mailto:a@example.com",
      "javascript:alert(1)",
      "hello",
      "two words.com",
      "",
    ])
      expect(readUrl(text)).toBeUndefined();
  });
});

describe("readUrlList", () => {
  it("skips blank lines and a header, and keeps what follows an address", () => {
    const { urls, issues } = readUrlList(
      "url,lastmod\nhttps://example.com/a, 2027-01-05\n\nhttps://example.com/b\t2027-01-06\nhttps://example.com/c",
    );
    expect(issues).toEqual([]);
    expect(urls).toEqual([
      { line: 2, url: "https://example.com/a", rest: "2027-01-05" },
      { line: 4, url: "https://example.com/b", rest: "2027-01-06" },
      { line: 5, url: "https://example.com/c", rest: "" },
    ]);
  });

  it("keeps commas and semicolons that belong to an address", () => {
    /** Reads one line as address and rest. */
    const read = (line: string) => {
      const [{ url, rest }] = readUrlList(line).urls;
      return [url, rest];
    };
    for (const url of [
      "https://example.com/a,b",
      "https://example.com/x;y=1",
      "https://example.com/p?ids=1,2",
    ]) {
      expect(read(url)).toEqual([url, ""]);
      expect(read(`${url},2027-01-05`)).toEqual([url, "2027-01-05"]);
      expect(read(`${url} 2027-01-05`)).toEqual([url, "2027-01-05"]);
    }
    expect(read("https://example.com/a,Tea and cups")).toEqual([
      "https://example.com/a",
      "Tea and cups",
    ]);
    expect(
      readUrlList("Address,Title\nhttps://example.com/a,Tea").urls[0],
    ).toMatchObject({ url: "https://example.com/a", rest: "Tea" });
  });

  it("drops fragments and encodes other scripts", () => {
    expect(readUrlList("https://example.com/चाय#top").urls[0].url).toBe(
      "https://example.com/%E0%A4%9A%E0%A4%BE%E0%A4%AF",
    );
  });

  it("names the line of anything it can't read", () => {
    expect(readUrlList("https://example.com\nnot an address").issues).toEqual([
      { line: 2, message: '"not an address" isn\'t a web address.' },
    ]);
  });
});
