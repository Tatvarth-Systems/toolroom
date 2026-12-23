import { expect, it } from "vitest";

import { PASSPORTS } from "../_kit/photo-rules";
import { headText, printTarget } from "./logic";

it("printTarget counts dots at 300 per inch", () => {
  expect(printTarget({ width: 35, height: 45 })).toEqual({
    width: 413,
    height: 531,
    dpi: 300,
  });
  expect(printTarget({ width: 50.8, height: 50.8 }).width).toBe(600);
});

it("headText gives back the official millimeters", () => {
  /** Reads the text of one country. */
  const text = (id: string) =>
    headText(PASSPORTS.find((rule) => rule.id === id)!);
  expect(text("uk")).toContain("29 to 34 mm");
  expect(text("de")).toContain("32 to 36 mm");
  expect(text("us")).toContain("50 to 69%");
});
