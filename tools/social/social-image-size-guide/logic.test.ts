import { describe, expect, it } from "vitest";

import { IMAGE_SIZES } from "../_kit/image-sizes";
import { judge } from "./logic";

/** Judges a picture for one size of the list. */
const judgeFor = (id: string, width: number, height: number, bytes = 1000) =>
  judge(
    { width, height, bytes },
    IMAGE_SIZES.find((size) => size.id === id)!,
  );

describe("judge", () => {
  it("praises only what really fits", () => {
    expect(judgeFor("instagram-portrait", 1080, 1350)).toEqual({
      level: "good",
      text: "Has exactly this size",
    });
    expect(judgeFor("instagram-portrait", 2160, 2700).text).toBe(
      "Fits without cropping",
    );
  });

  it("tells where and how much is cut", () => {
    expect(judgeFor("instagram-square", 1600, 1200)).toEqual({
      level: "advice",
      text: "Loses 25% at the left and right",
    });
    expect(judgeFor("linkedin-page-cover", 3000, 3000)).toMatchObject({
      level: "problem",
      text: expect.stringContaining("top and bottom"),
    });
  });

  it("mentions small pictures and heavy files", () => {
    expect(judgeFor("x-profile", 200, 200).text).toBe(
      "Has to be enlarged 2.0 times",
    );
    expect(judgeFor("x-profile", 400, 400, 3_000_000)).toMatchObject({
      level: "advice",
      text: expect.stringMatching(/^The file is larger than/),
    });
  });
});
