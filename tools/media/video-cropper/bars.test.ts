import { describe, expect, it } from "vitest";

import { areaInside } from "./bars";

const SIZE = { width: 40, height: 30 };

/** Makes a picture that is bright only inside of an area. */
const picture = (x: number, y: number, width: number, height: number) => {
  const data = new Uint8ClampedArray(SIZE.width * SIZE.height * 4).fill(16);
  for (let row = y; row < y + height; row += 1)
    for (let column = x; column < x + width; column += 1)
      data.fill(180, (row * 40 + column) * 4, (row * 40 + column) * 4 + 4);
  return data;
};

describe("areaInside", () => {
  it("finds bars above and below", () => {
    expect(areaInside([picture(0, 5, 40, 20)], SIZE)).toEqual({
      x: 0,
      y: 5,
      width: 40,
      height: 20,
    });
  });

  it("looks at all pictures, so that a dark scene isn't cut off", () => {
    const pictures = [picture(10, 5, 5, 5), picture(5, 0, 30, 30)];
    expect(areaInside(pictures, SIZE)).toEqual({
      x: 5,
      y: 0,
      width: 30,
      height: 30,
    });
  });

  it("finds nothing in a black video", () => {
    expect(areaInside([picture(0, 0, 0, 0)], SIZE)).toBeUndefined();
  });
});
