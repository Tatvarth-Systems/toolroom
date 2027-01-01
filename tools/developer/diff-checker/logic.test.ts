import { applyPatch } from "diff";
import { describe, expect, it } from "vitest";

import {
  compareLine,
  compareTexts,
  foldRows,
  writePatch,
  type Piece,
} from "./logic";

const EXACT = { ignoreCase: false, ignoreSpaces: false };

/** Writes pieces with changed parts in square brackets. */
const show = (pieces?: Piece[]) =>
  pieces?.map(({ text, changed }) => (changed ? `[${text}]` : text)).join("");

/** Compares two texts and writes each row as "type left | right". */
const rows = (left: string, right: string, options = EXACT) =>
  compareTexts(left, right, options)!.rows.map(
    (row) =>
      `${row.type} ${row.left?.number ?? ""}:${show(row.left?.pieces) ?? ""} | ${row.right?.number ?? ""}:${show(row.right?.pieces) ?? ""}`,
  );

describe("compareTexts", () => {
  it("lines up changed, removed and added lines", () => {
    expect(
      rows("a\nthe quick fox\nb\nc\n", "a\nthe slow fox\nb\nc\nd\n"),
    ).toEqual([
      "same 1:a | 1:a",
      "changed 2:the [quick] fox | 2:the [slow] fox",
      "same 3:b | 3:b",
      "same 4:c | 4:c",
      "added : | 5:d",
    ]);
    expect(rows("a\nb\nc", "a\nc")).toEqual([
      "same 1:a | 1:a",
      "removed 2:b | :",
      "same 3:c | 2:c",
    ]);
    expect(rows("", "x")).toEqual(["added : | 1:x"]);
    expect(rows("x", "")).toEqual(["removed 1:x | :"]);
    expect(rows("one two\nthree four\nz", "one 2\nz")).toEqual([
      "changed 1:one [two] | 1:one [2]",
      "removed 2:three four | :",
      "same 3:z | 2:z",
    ]);
  });

  it("ignores case and spacing when asked, but shows the text as it is", () => {
    expect(
      rows("Hello   World ", "hello world", {
        ignoreCase: true,
        ignoreSpaces: true,
      }),
    ).toEqual(["same 1:Hello   World  | 1:hello world"]);
    expect(
      rows("Hello A  b", "hello B  b", {
        ignoreCase: true,
        ignoreSpaces: false,
      }),
    ).toEqual(["changed 1:Hello [A]  b | 1:hello [B]  b"]);
  });

  it("keeps numbers with separators whole", () => {
    expect(
      compareLine("Free above ₹2,000.", "Free above ₹1,500.", EXACT).map(show),
    ).toEqual(["Free above ₹[2,000].", "Free above ₹[1,500]."]);
  });

  it("keeps words in other scripts whole", () => {
    expect(
      compareLine("नमस्ते दुनिया 👍", "नमस्कार दुनिया 👍", EXACT).map(show),
    ).toEqual(["[नमस्ते] दुनिया 👍", "[नमस्कार] दुनिया 👍"]);
  });

  it("mentions line endings and a missing last line break", () => {
    const result = compareTexts("a\r\nb\r\n", "a\nb", EXACT)!;
    expect([result.added, result.removed, result.notes.length]).toEqual([
      0, 0, 2,
    ]);
  });

  it("mentions line endings that are mixed inside one text", () => {
    const result = compareTexts("a\r\nb\nc\n", "a\nb\r\nc\n", EXACT)!;
    expect(result.notes.join()).toContain("CRLF");
  });

  it("handles large texts quickly", () => {
    const lines = Array.from({ length: 20_000 }, (_, i) => `line ${i}`);
    const changed = lines.map((line, i) => (i % 100 ? line : `${line} new`));
    const result = compareTexts(lines.join("\n"), changed.join("\n"), EXACT)!;
    expect([result.added, result.removed]).toEqual([200, 200]);
  });
});

describe("foldRows", () => {
  it("keeps rows near a change and folds the rest", () => {
    const left = Array.from({ length: 30 }, (_, i) => String(i));
    const right = left.with(15, "x");
    const sections = foldRows(
      compareTexts(left.join("\n"), right.join("\n"), EXACT)!.rows,
      3,
    );
    expect(
      sections.map((part) =>
        part.type === "fold" ? part.count : -part.rows.length,
      ),
    ).toEqual([12, -7, 11]);
  });
});

describe("writePatch", () => {
  it("writes a patch that turns one text into the other", () => {
    const [left, right] = ["a\nb\nc\nd\ne\nf\n", "a\nB\nc\nd\ne\nf\ng"];
    const patch = writePatch(left, right, "old.txt")!;
    expect(patch).toMatch(/^--- a\/old.txt\n\+\+\+ b\/old.txt\n@@/);
    expect(applyPatch(left, patch)).toBe(right);
  });
});
