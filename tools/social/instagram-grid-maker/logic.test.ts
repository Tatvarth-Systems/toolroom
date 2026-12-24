import { describe, expect, it } from "vitest";

import { areaRatio, planPosts, POSTS } from "./logic";

const [TALL, PORTRAIT, SQUARE] = POSTS;

/** Plans the largest area of a wide picture for some rows. */
const planFor = (rows: number, shape: (typeof POSTS)[number]) => {
  const height = 3000;
  const width = Math.round(height * areaRatio(rows, shape));
  return {
    area: { x: 10, y: 20, width, height },
    pieces: planPosts({ x: 10, y: 20, width, height }, rows, shape),
  };
};

describe("planPosts", () => {
  it("numbers the last piece first, since the newest post goes on top", () => {
    const { pieces } = planFor(3, TALL);
    expect(pieces.map(({ turn }) => turn)).toEqual([9, 8, 7, 6, 5, 4, 3, 2, 1]);
  });

  it("cuts tall posts side by side without a gap", () => {
    const { pieces } = planFor(2, TALL);
    expect(pieces[0].post).toEqual(pieces[0].shown);
    expect(pieces[1].post.x).toBe(pieces[0].post.x + pieces[0].post.width);
    expect(pieces[3].post.y).toBe(pieces[0].post.y + pieces[0].post.height);
  });

  it.each([PORTRAIT, SQUARE])(
    "lets posts of $value overlap, so that the shown parts still meet",
    (shape) => {
      const { area, pieces } = planFor(3, shape);
      const [first, second, third] = pieces;
      expect(second.shown.x).toBe(first.shown.x + first.shown.width);
      expect(second.post.x).toBeLessThan(first.post.x + first.post.width);
      expect(first.post.width / first.post.height).toBeCloseTo(
        shape.width / shape.height,
        2,
      );
      expect(third.post.x + third.post.width).toBeLessThanOrEqual(
        area.x + area.width,
      );
    },
  );

  it("stays inside the picture for every number of rows", () => {
    for (const shape of POSTS)
      for (let rows = 1; rows <= 5; rows += 1) {
        const { area, pieces } = planFor(rows, shape);
        for (const { post } of pieces) {
          expect(post.x + post.width).toBeLessThanOrEqual(area.x + area.width);
          expect(post.y + post.height).toBeLessThanOrEqual(
            area.y + area.height,
          );
        }
      }
  });
});
