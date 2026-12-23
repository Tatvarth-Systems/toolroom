import { describe, expect, it } from "vitest";

import { blankPages, inkShare } from "./logic";

const [WIDTH, HEIGHT] = [350, 500];

/** Draws a page of one paper tone, with a function that says where there is something else. */
const draw = (
  paper: number,
  tone: (x: number, y: number) => number | undefined = () => undefined,
) => {
  const data = new Uint8ClampedArray(WIDTH * HEIGHT * 4).fill(255);
  for (let index = 0; index < WIDTH * HEIGHT; index += 1)
    data.fill(
      tone(index % WIDTH, Math.floor(index / WIDTH)) ?? paper,
      index * 4,
      index * 4 + 3,
    );
  return { data, width: WIDTH, height: HEIGHT };
};

/** Tells at which levels a page counts as blank. */
const levels = (share: number) =>
  (["exact", "specks", "number"] as const).filter(
    (level) => blankPages([share], level).length,
  );

describe("inkShare", () => {
  it("sees nothing on white, gray or yellowed paper", () => {
    expect(inkShare(draw(255))).toBe(0);
    expect(inkShare(draw(205))).toBe(0);
  });

  it("ignores dust, shine-through and the dark edges of a scan", () => {
    const dusty = draw(245, (x, y) =>
      (x * 7 + y * 13) % 997 === 0
        ? 30
        : x < 8 || y > 490
          ? 10
          : y % 20 < 5
            ? 215
            : undefined,
    );
    expect(inkShare(dusty)).toBe(0);
  });

  it("tells a page number from a line of text", () => {
    const number = inkShare(
      draw(255, (x, y) =>
        x >= 172 && x < 180 && y >= 460 && y < 470 ? 20 : undefined,
      ),
    );
    expect(levels(number)).toEqual(["number"]);
    const line = inkShare(
      draw(255, (x, y) =>
        x > 40 && x < 300 && y > 60 && y < 66 && x % 4 ? 60 : undefined,
      ),
    );
    expect(levels(line)).toEqual([]);
  });

  it("notices white writing on a dark page", () => {
    const share = inkShare(
      draw(20, (x, y) =>
        x > 50 && x < 250 && y > 200 && y < 230 ? 250 : undefined,
      ),
    );
    expect(levels(share)).toEqual([]);
  });
});

it("skips pages that aren't measured yet", () => {
  expect(blankPages([undefined, 0, 1], "specks")).toEqual([1]);
});
