import { describe, expect, it } from "vitest";

import { roughMeasure } from "@/tools/office/_kit/draw";

import { STOCKS } from "../_kit/label-sheet";
import { bottleText, drawBottle, expiryOf, type Bottle } from "./logic";

const BOTTLE: Bottle = {
  name: "Hydrochloric acid",
  strength: "0.1 N",
  lot: "HCL-26-014",
  made: "30 Dec 2026",
  expiry: "30 Mar 2027",
  by: "A. Rao",
  storage: "Room temperature",
  hazard: "Corrosive",
  lab: "QC lab",
};

describe("expiryOf", () => {
  it("counts days, weeks and months", () => {
    expect(expiryOf("2026-12-30", 30, "days")).toBe("29 Jan 2027");
    expect(expiryOf("2026-12-30", 2, "weeks")).toBe("13 Jan 2027");
    expect(expiryOf("2026-12-31", 2, "months")).toBe("28 Feb 2027");
  });

  it("needs a date and a length", () => {
    expect(expiryOf("", 30, "days")).toBeUndefined();
    expect(expiryOf("2026-12-30", undefined, "days")).toBeUndefined();
  });
});

describe("bottle labels", () => {
  it("leaves out blank lines in the text", () => {
    expect(bottleText({ ...BOTTLE, lot: "", hazard: "", lab: "" })).toBe(
      "Hydrochloric acid 0.1 N\nPrepared: 30 Dec 2026\nUse by: 30 Mar 2027\nBy: A. Rao\nStore: Room temperature",
    );
  });

  it("fits common label sheets", () => {
    for (const key of ["a4-21", "a4-14", "a4-8", "letter-10"] as const) {
      const drawn = drawBottle(BOTTLE, STOCKS[key], true, roughMeasure);
      expect(drawn.fits, key).toBe(true);
      expect(drawn.hasCode, key).toBe(true);
    }
  });

  it("says when the text is too long or the code has no room", () => {
    const tiny = drawBottle(BOTTLE, STOCKS["a4-65"], true, roughMeasure);
    expect(tiny.hasCode).toBe(false);
    expect(
      drawBottle(
        { ...BOTTLE, storage: "Keep cold and dark ".repeat(40) },
        STOCKS["a4-21"],
        false,
        roughMeasure,
      ).fits,
    ).toBe(false);
  });
});
