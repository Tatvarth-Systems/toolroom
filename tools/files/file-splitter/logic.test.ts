import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  joinCommands,
  planParts,
  readMegabytes,
  readNote,
  writeNote,
} from "./logic";

describe("planParts", () => {
  it("covers a file without gaps", () => {
    expect(planParts("a.mp4", 25, 10)).toEqual([
      { name: "a.mp4.001", start: 0, end: 10 },
      { name: "a.mp4.002", start: 10, end: 20 },
      { name: "a.mp4.003", start: 20, end: 25 },
    ]);
    expect(planParts("a", 20, 10)).toHaveLength(2);
  });
});

describe("readMegabytes", () => {
  it("reads numbers and refuses the rest", () => {
    expect(["25", "1,5", "0", "", "x"].map(readMegabytes)).toEqual([
      25_000_000,
      1_500_000,
      undefined,
      undefined,
      undefined,
    ]);
  });
});

describe("notes", () => {
  it("can be read again", () => {
    const note = { name: "फ़िल्म = 1.mp4", size: 25, crc: "00AB12CD" };
    expect(readNote(writeNote(note))).toEqual(note);
    expect(readNote("hello")).toBeUndefined();
  });
});

describe("joinCommands", () => {
  it("names every part for Windows, as long as they fit", () => {
    expect(joinCommands("a b", planParts("a b", 15, 10)).windows).toBe(
      'copy /b "a b.001"+"a b.002" "a b"',
    );
    expect(
      joinCommands("a", planParts("a", 900, 1)).windows?.length,
    ).toBeLessThan(8001);
    const long = "n".repeat(60);
    expect(joinCommands(long, planParts(long, 999, 1)).windows).toBeUndefined();
  });

  it("writes a command that works in a real shell", () => {
    const name = "it's a $test.bin";
    const parts = planParts(name, 25, 10);
    const folder = mkdtempSync(join(tmpdir(), "split-"));
    const content = "abcdefghijklmnopqrstuvwxy";
    try {
      for (const { name: part, start, end } of parts)
        writeFileSync(join(folder, part), content.slice(start, end));
      // The note lies beside the parts and mustn't be joined.
      writeFileSync(join(folder, `${name}.crc`), "note");
      execFileSync("sh", ["-c", joinCommands(name, parts).unix], {
        cwd: folder,
      });
      expect(readFileSync(join(folder, name), "utf8")).toBe(content);
    } finally {
      rmSync(folder, { recursive: true });
    }
  });
});
