import { describe, expect, it } from "vitest";

import { MIME_TYPES } from "./data";
import { contentType, findTypes, identifyFile } from "./logic";

/** Turns text into bytes, one per character. */
const bytes = (text: string) =>
  Uint8Array.from(text, (char) => char.charCodeAt(0));
/** Identifies a file with these contents. */
const identify = (name: string, start: string, end = "") => {
  const { entry, by, mismatch } = identifyFile(name, bytes(start), bytes(end));
  return [entry.extensions[0], by, mismatch].filter(Boolean).join(" ");
};

describe("findTypes", () => {
  it("finds by extension, type and words", () => {
    expect(findTypes("report.final.XLSX")[0].extensions).toEqual(["xlsx"]);
    expect(findTypes(".js")[0].mime).toBe("text/javascript");
    expect(findTypes("image/webp")[0].extensions).toEqual(["webp"]);
    expect(
      findTypes("subtitles").map(({ extensions }) => extensions[0]),
    ).toEqual(["vtt", "srt"]);
    expect(findTypes("zzzz")).toEqual([]);
  });

  it("gives every extension and type once", () => {
    for (const list of [
      MIME_TYPES.flatMap(({ extensions }) => extensions),
      MIME_TYPES.map(({ mime }) => mime),
    ])
      expect(new Set(list).size).toBe(list.length);
  });
});

describe("identifyFile", () => {
  it("trusts the contents over the name", () => {
    expect(identify("a.png", "\x89PNG\r\n\x1a\n")).toBe("png contents");
    expect(identify("a.jpg", "\x89PNG\r\n\x1a\n")).toBe("png contents jpg");
    expect(identify("invoice.pdf", "MZ\x90\0")).toBe("exe contents pdf");
    expect(identify("a.jpeg", "\xff\xd8\xff\xe0")).toBe("jpg contents");
  });

  it("accepts endings that share a format, and ones it doesn't know", () => {
    expect(identify("a.dll", "MZ\x90\0")).toBe("exe contents");
    expect(identify("a.tgz", "\x1f\x8b\x08")).toBe("gz contents");
    expect(identify("a.crt", "-----BEGIN CERTIFICATE-----")).toBe(
      "pem contents",
    );
    expect(identify("a.xyz", "PK\x03\x04")).toBe("zip contents");
    expect(identify("photo.xyz", "MZ\x90\0")).toBe("exe contents xyz");
  });

  it("looks inside ZIP files and containers", () => {
    expect(identify("a.zip", "PK\x03\x04", "..word/document.xml")).toBe(
      "docx contents zip",
    );
    expect(identify("a.docx", "PK\x03\x04", "..word/document.xml")).toBe(
      "docx contents",
    );
    expect(identify("a.zip", "PK\x03\x04", "a.txt")).toBe("zip contents");
    expect(identify("a.heic", "\0\0\0\x18ftypheic")).toBe("heic contents");
    expect(identify("a.m4v", "\0\0\0\x18ftypmp42")).toBe("m4v contents");
    expect(identify("a.weba", "\x1a\x45\xdf\xa3")).toBe("weba contents");
  });

  it("recognises text and falls back to the name", () => {
    expect(identify("a", '<?xml version="1.0"?>\n<svg xmlns="x">')).toBe(
      "svg contents",
    );
    expect(identify("a.txt", "<!DOCTYPE html><p>")).toBe("html contents txt");
    expect(identify("a.rss", "<?xml version='1.0'?><rss>")).toBe("rss name");
    expect(identify("a.csv", "a,b\n1,2")).toBe("csv name");
    expect(identify("notes", "hello")).toBe("txt text");
    expect(identify("x", "\0\x01\x02")).toBe("bin nothing");
    expect(identify("x", "")).toBe("bin nothing");
  });
});

describe("contentType", () => {
  it("adds the encoding to text only", () => {
    expect(contentType("text/html")).toBe(
      "Content-Type: text/html; charset=utf-8",
    );
    expect(contentType("application/json")).toBe(
      "Content-Type: application/json",
    );
  });
});
