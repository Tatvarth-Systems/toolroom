import { expect, it } from "vitest";

import { SAMPLE_PLACES } from "../_kit/sample-places";
import { lossNote } from "./logic";

it("says what each format leaves out", () => {
  expect(lossNote(SAMPLE_PLACES, "gpx")).toMatch(/closed tracks.*left out/);
  expect(lossNote(SAMPLE_PLACES, "xlsx")).toContain("each corner");
  expect(lossNote(SAMPLE_PLACES.slice(0, 1), "csv")).toBe(
    "One row for each point.",
  );
  expect(lossNote(SAMPLE_PLACES, "kml")).toContain("Colours");
});
