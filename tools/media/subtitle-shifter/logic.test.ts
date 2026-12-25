import { describe, expect, it } from "vitest";

import { readCues } from "../_kit/cues";
import { describeTiming, rateTiming, shiftFile } from "./logic";

describe("shifter", () => {
  it("knows the drift between film and TV", () => {
    const timing = rateTiming("25", "23.976");
    // One hour of a PAL version takes about two and a half minutes longer as a film.
    expect(3600 * timing.factor).toBeCloseTo(3753.75);
  });

  it("describes the change", () => {
    expect(describeTiming({ factor: 1, shift: -2 })).toBe(
      "All times are moved 2.000 seconds earlier.",
    );
    expect(describeTiming({ factor: 1.001, shift: 0.5 })).toBe(
      "All times are stretched to 100.100% and moved 0.500 seconds later.",
    );
    expect(describeTiming({ factor: 1, shift: 0 })).toBe("");
  });

  it("keeps the styles of an ASS file", () => {
    const source =
      "[V4+ Styles]\r\nStyle: Fancy,Arial\r\n[Events]\r\nFormat: Layer, Start, End, Style, Text\r\nDialogue: 0,0:00:01.00,0:00:02.00,Fancy,{\\pos(5,5)}Gone, really\r\nComment: 0,0:00:10.00,0:00:11.00,Fancy,note\r\nDialogue: 0,0:00:10.00,0:00:11.50,Fancy,{\\an8}Stays, as is";
    const { own, dropped, cues } = shiftFile(
      { source, read: readCues(source)! },
      { factor: 1, shift: -3 },
      0,
    );
    expect(dropped).toBe(1);
    expect(cues).toHaveLength(1);
    expect(own?.text).toBe(
      "[V4+ Styles]\r\nStyle: Fancy,Arial\r\n[Events]\r\nFormat: Layer, Start, End, Style, Text\r\nComment: 0,0:00:07.00,0:00:08.00,Fancy,note\r\nDialogue: 0,0:00:07.00,0:00:08.50,Fancy,{\\an8}Stays, as is",
    );
  });
});
