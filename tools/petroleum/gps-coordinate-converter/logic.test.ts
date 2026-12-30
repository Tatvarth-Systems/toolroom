import { describe, expect, it } from "vitest";

import { linePlaces, readLines, resultRows } from "./logic";

describe("a list of coordinates", () => {
  const lines = readLines(
    "28.6139, 77.209\n\n28°36'50.0\"N 77°12'32.4\"E\nnonsense\n43R 715980 3167205",
    "latitude",
  );

  it("may mix forms, skip lines and hold mistakes", () => {
    expect(lines.map(({ line }) => line)).toEqual([1, 3, 4, 5]);
    expect(lines.map(({ error }) => Boolean(error))).toEqual([
      false,
      false,
      true,
      false,
    ]);
  });

  it("keeps bad lines in the sheet and off the map", () => {
    const rows = resultRows(lines);
    expect(rows).toHaveLength(5);
    expect(rows[3].at(-1)).toBeTruthy();
    expect(rows.every((row) => row.length === rows[0].length)).toBe(true);
    expect(linePlaces(lines).map(({ name }) => name)).toEqual([
      "Point 1",
      "Point 3",
      "Point 5",
    ]);
  });
});
