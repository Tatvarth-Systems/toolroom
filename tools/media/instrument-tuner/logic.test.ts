import { describe, expect, it } from "vitest";

import { nameNote } from "../_kit/pitch";
import { findTarget, INSTRUMENTS, middle } from "./logic";

/** Names the strings of an instrument. */
const stringsOf = (name: string) =>
  INSTRUMENTS.find(({ value }) => value === name)!
    .strings.map(nameNote)
    .join(" ");

describe("instruments", () => {
  it("have their usual strings", () => {
    expect(stringsOf("guitar")).toBe("E2 A2 D3 G3 B3 E4");
    expect(stringsOf("guitar-dadgad")).toBe("D2 A2 D3 G3 A3 D4");
    expect(stringsOf("bass-5")).toBe("B0 E1 A1 D2 G2");
    expect(stringsOf("ukulele")).toBe("G4 C4 E4 A4");
    expect(stringsOf("violin")).toBe("G3 D4 A4 E5");
    expect(stringsOf("cello")).toBe("C2 G2 D3 A3");
    expect(stringsOf("banjo")).toBe("G4 D3 G3 B3 D4");
  });
});

describe("findTarget", () => {
  it("finds the nearest note", () => {
    expect(findTarget(440, 440, [])).toEqual({ note: 69, cents: 0 });
    expect(findTarget(445, 440, [])).toEqual({ note: 69, cents: 20 });
    expect(findTarget(432, 432, [])).toEqual({ note: 69, cents: 0 });
  });

  it("finds the string that is meant, even far off", () => {
    expect(findTarget(73.42, 440, [40, 45, 50, 55, 59, 64])).toEqual({
      note: 40,
      cents: -200,
    });
  });

  it("ignores a single wrong measurement", () => {
    expect(middle([110, 110.2, 55, 110.1, 109.9])).toBe(110);
  });
});
