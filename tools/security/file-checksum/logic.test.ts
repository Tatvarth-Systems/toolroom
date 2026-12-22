import { describe, expect, it } from "vitest";

import { judgeFile, parseChecksums, writeChecksumFile } from "./logic";

const SHA256 = "a".repeat(64);
const MD5 = "b".repeat(32);

describe("parseChecksums", () => {
  it("reads a bare hash, GNU and BSD lines, and PowerShell output", () => {
    expect(parseChecksums(` ${SHA256.toUpperCase()} \n`)).toEqual([
      { hash: SHA256, type: "SHA-256", file: undefined },
    ]);
    expect(
      parseChecksums(
        `# comment\n${SHA256} *dir/my app.iso\r\nMD5 (a.zip) = ${MD5}\n\nSHA256  ${SHA256}  C:\\Users\\a\\b.exe`,
      ),
    ).toEqual([
      { hash: SHA256, type: "SHA-256", file: "my app.iso" },
      { hash: MD5, type: "MD5", file: "a.zip" },
      { hash: SHA256, type: "SHA-256", file: "b.exe" },
    ]);
  });

  it("ignores text and hashes of other lengths", () => {
    expect(parseChecksums("hello\nabcdef12\n" + "a".repeat(63))).toEqual([]);
  });
});

describe("judgeFile", () => {
  const sums = { "SHA-256": SHA256 };

  it("covers every outcome", () => {
    expect(judgeFile("x", sums, parseChecksums(SHA256))).toEqual({
      state: "match",
      type: "SHA-256",
    });
    expect(judgeFile("x", sums, parseChecksums("c".repeat(64)))).toEqual({
      state: "different",
      type: "SHA-256",
    });
    expect(judgeFile("x", sums, parseChecksums(MD5))).toEqual({
      state: "missing",
      type: "MD5",
    });
    expect(judgeFile("x", sums, [])).toBeUndefined();
  });

  it("uses only the line for the file in a list, but accepts a renamed copy", () => {
    const list = parseChecksums(
      `${"c".repeat(64)}  other.iso\n${SHA256}  app.iso`,
    );
    expect(judgeFile("app (1).iso", sums, list)?.state).toBe("match");
    expect(
      judgeFile("other.iso", { "SHA-256": "d".repeat(64) }, list)?.state,
    ).toBe("different");
    expect(
      judgeFile("unlisted.iso", { "SHA-256": "d".repeat(64) }, list),
    ).toBeUndefined();
  });
});

it("writes a file it can read back", () => {
  const text = writeChecksumFile(
    [
      { name: "a b.txt", checksums: { "SHA-256": SHA256 } },
      { name: "skipped", checksums: {} },
    ],
    "SHA-256",
  );
  expect(text).toBe(`${SHA256}  a b.txt\n`);
  expect(parseChecksums(text)[0].file).toBe("a b.txt");
});
