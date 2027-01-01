import { describe, expect, it } from "vitest";

import { createZip } from "@/tools/data/_table/zip";

import { worst } from "../_kit/findings";
import { inspectFile, readEnding } from "./logic";

/** Checks a file made of text or bytes. */
const inspect = (name: string, content: string | Uint8Array) => {
  const bytes =
    typeof content === "string"
      ? Uint8Array.from(content, (char) => char.charCodeAt(0))
      : content;
  return inspectFile({
    name,
    size: bytes.length,
    read: async (start, end) => bytes.slice(start, end),
  });
};

/** Builds a ZIP file with empty files of these names. */
const zip = (...names: string[]) =>
  new Uint8Array(createZip(names.map((name) => ({ name, data: "" }))));

describe("inspectFile", () => {
  it.each([
    ["photo.jpg", "\xff\xd8\xff\xe0", "JPEG image"],
    ["bill.pdf", "%PDF-1.7\n", "PDF document"],
    ["clip.mov", "\0\0\0\x14ftypqt  ", "MP4 or QuickTime video"],
    ["a.heic", "\0\0\0\x18ftypheic", "HEIC image"],
    ["notes.txt", "hello", "Plain text"],
    ["data.csv", "BMI,Age\n22,30", "Plain text"],
    [
      "old.doc",
      "\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1",
      "Older Office document, Outlook message or Windows installer",
    ],
  ])("finds nothing wrong with %s", async (name, content, type) => {
    const report = await inspect(name, content);
    expect(report.type).toBe(type);
    expect(report.findings).toEqual([]);
  });

  it("recognises an Office file with a password", async () => {
    const locked = new Uint8Array(4096);
    locked.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    locked[30] = 9;
    locked[48] = 3;
    locked.set(
      Array.from([..."EncryptedPackage"].join("\0"), (c) => c.charCodeAt(0)),
      2048,
    );
    const report = await inspect("statement.xlsx", locked);
    expect(report.type).toBe("Office document locked with a password");
    expect(report.findings).toEqual([]);
  });

  it.each([
    ["clip.mp4", "\x01\x02\0\x03"],
    ["song.mp3", 'CreateObject("WScript.Shell")'],
    ["scan.tiff", "hello"],
  ])("warns about %s without the right content", async (name, content) => {
    const { findings } = await inspect(name, content);
    expect(findings.map(({ level }) => level)).toEqual(["caution"]);
  });

  it("stays calm about sound files with an unknown start", async () => {
    expect((await inspect("song.mp3", "\0\0\x01\x02")).findings).toEqual([]);
  });

  it.each([
    [
      "Letter.docx",
      ["[Content_Types].xml", "word/document.xml"],
      "Word document",
    ],
    [
      "Sheet.xlsx",
      ["[Content_Types].xml", "xl/workbook.xml"],
      "Excel workbook",
    ],
    ["photos.zip", ["a.jpg", "b.jpg"], "ZIP archive"],
  ])("looks into %s", async (name, names, type) => {
    const report = await inspect(name, zip(...names));
    expect([report.type, report.findings]).toEqual([type, []]);
    expect(report.inside).toEqual(names);
  });

  it.each([
    ["Invitation.pdf.exe", "MZ\x90", "Pretends to be a .pdf file"],
    [
      "photo.jpg",
      "MZ\x90",
      "The name says .jpg, the content is something else",
    ],
    ["annexe\u202egpj.exe", "MZ\x90", "The name contains hidden characters"],
    [
      "bill.pdf                    .exe",
      "MZ\x90",
      "The ending is pushed out of sight",
    ],
  ])("warns strongly about %s", async (name, content, title) => {
    const { findings } = await inspect(name, content);
    expect(findings.map((finding) => finding.title)).toContain(title);
    expect(worst(findings)).toBe("alarm");
  });

  it("recognises apps under any name", async () => {
    const app = zip("AndroidManifest.xml", "classes.dex");
    const honest = await inspect("game.apk", app);
    expect([honest.type, worst(honest.findings)]).toEqual([
      "Android app",
      "caution",
    ]);
    expect(worst((await inspect("Wedding Card.pdf", app)).findings)).toBe(
      "alarm",
    );
    expect(worst((await inspect("Wedding Card.pdf.apk", app)).findings)).toBe(
      "alarm",
    );
  });

  it.each([
    ["scan.pdf", "hello", "This isn't a real .pdf file"],
    [
      "shot.png",
      "\xff\xd8\xff\xe0",
      "The name says .png, the content is something else",
    ],
    [
      "form.pdf",
      "%PDF-1.7 /OpenAction << /S /JavaScript >>",
      "The PDF contains commands",
    ],
    ["login.html", "<!DOCTYPE html><html>", "This is a web page"],
    ["logo.svg", "<svg onload='x()'>", "The drawing contains a script"],
    ["go.bat", "echo hi", "This is a program or script"],
  ])("points out %s", async (name, content, title) => {
    const { findings } = await inspect(name, content);
    expect(findings.map((finding) => finding.title)).toContain(title);
    expect(worst(findings)).toBe("caution");
  });

  it("looks for programs, macros and passwords in archives", async () => {
    expect(
      (await inspect("a.zip", zip("Invoice.pdf.exe"))).findings[0].title,
    ).toBe("A program or script is inside");
    expect(
      (
        await inspect(
          "a.docm",
          zip("[Content_Types].xml", "word/vbaProject.bin"),
        )
      ).findings[0].title,
    ).toBe("The document contains macros");
    const locked = zip("a.txt");
    const list = locked.findLastIndex(
      (byte, at) =>
        byte === 0x50 && locked[at + 1] === 0x4b && locked[at + 2] === 1,
    );
    locked[list + 8] |= 1;
    expect((await inspect("a.zip", locked)).findings[0].title).toBe(
      "Locked with a password",
    );
  });

  it("survives empty, short and damaged files", async () => {
    expect((await inspect("a.txt", "")).type).toBe("Empty file");
    const whole = zip("AndroidManifest.xml", "b");
    for (let size = 0; size < whole.length; size += 3)
      await inspect("a.zip", whole.slice(0, size));
  });
});

it("reads endings", () => {
  expect(
    ["a.PDF", "a", "a.tar.gz", "x\u202efdp.exe ", ".env"].map(readEnding),
  ).toEqual(["pdf", "", "gz", "exe", "env"]);
});
