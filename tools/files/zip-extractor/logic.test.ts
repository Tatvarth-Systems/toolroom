import { describe, expect, it } from "vitest";

import type { Entry } from "../_kit/types";
import { inspectEntries } from "./logic";

/** Makes an entry with only what matters for a test. */
const entry = (change: Partial<Entry>): Entry => ({
  index: 0,
  path: "a.txt",
  renamed: false,
  folder: false,
  size: 10,
  packed: 5,
  locked: false,
  ...change,
});

describe("inspectEntries", () => {
  it("counts files and leaves folders out", () => {
    expect(
      inspectEntries([entry({}), entry({ folder: true, size: 0 })]),
    ).toEqual({
      files: 1,
      size: 10,
      locked: false,
      programs: [],
      bomb: false,
      renamed: 0,
    });
  });

  it("finds locked files, programs and changed names", () => {
    const found = inspectEntries([
      entry({ locked: true }),
      entry({ path: "x/Invoice.pdf.exe", renamed: true }),
    ]);
    expect(found.locked).toBe(true);
    expect(found.programs).toEqual(["x/Invoice.pdf.exe"]);
    expect(found.renamed).toBe(1);
  });

  it("warns about archives that unpack to far more than they hold", () => {
    expect(inspectEntries([entry({ size: 5e9, packed: 5e6 })]).bomb).toBe(true);
    expect(inspectEntries([entry({ size: 5e9, packed: 2e9 })]).bomb).toBe(
      false,
    );
    expect(inspectEntries([entry({ size: 5e6, packed: 5e3 })]).bomb).toBe(
      false,
    );
  });

  it("copes with an empty archive", () => {
    expect(inspectEntries([]).files).toBe(0);
  });
});
