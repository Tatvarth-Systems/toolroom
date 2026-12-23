import { describe, expect, it } from "vitest";

import { parseColor } from "@/lib/color";

import { describeColor } from "./logic";

/** Returns the formats of a color by label. */
const formats = (text: string) =>
  Object.fromEntries(
    describeColor(parseColor(text)!).map(({ label, value }) => [label, value]),
  );

describe("describeColor", () => {
  it("matches the worked example on the page", () => {
    expect(formats("#ea580c")).toEqual({
      HEX: "#ea580c",
      RGB: "rgb(234 88 12)",
      HSL: "hsl(20.5 90.2% 48.2%)",
      OKLCH: "oklch(0.646 0.194 41.1)",
      HWB: "hwb(20.5 4.7% 8.2%)",
      "HSV / HSB": "hsv(20.5, 94.9%, 91.8%)",
      "CMYK (estimate)": "cmyk(0%, 62%, 95%, 8%)",
      "Closest CSS name": "orangered",
    });
  });

  it("knows an exact name and keeps transparency", () => {
    expect(formats("tomato")["CSS name"]).toBe("tomato");
    expect(formats("#ff634780").RGB).toBe("rgb(255 99 71 / 0.5)");
    expect(formats("#ff634780")["Closest CSS name"]).toBe("tomato");
  });
});
