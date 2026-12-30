import { describe, expect, it } from "vitest";

import { SAMPLE_PLACES } from "../_kit/sample-places";
import { crossesItself, measure, readCorners, sides } from "./logic";

const SQUARE = `21.1458, 79.0882
21.1467, 79.0882
21.1467, 79.0893
21.1458, 79.0893`;

describe("measuring", () => {
  const { corners } = readCorners(SQUARE);

  it("gives area and perimeter of a plot", () => {
    const [plot] = measure([
      { name: "", description: "", kind: "area", parts: [corners], data: {} },
    ]);
    // Area worked out with pyproj 3 on 2026-12-30.
    expect(plot.area).toBeCloseTo(11385.24, 1);
    expect(plot.length).toBeCloseTo(
      sides(corners, true).reduce((sum, { metres }) => sum + metres, 0),
      6,
    );
    expect(sides(corners, true).at(-1)).toMatchObject({ from: 4, to: 1 });
    expect(sides(corners, false)).toHaveLength(3);
  });

  it("takes holes away", () => {
    const [ring] = [corners];
    const [plot] = measure([
      {
        name: "",
        description: "",
        kind: "area",
        parts: [ring, ring],
        data: {},
      },
    ]);
    expect(plot.area).toBe(0);
  });

  it("leaves points out", () =>
    expect(measure(SAMPLE_PLACES).map(({ kind }) => kind)).toEqual([
      "line",
      "area",
    ]));

  it("drops a repeated first corner and reports bad lines", () => {
    expect(readCorners(`${SQUARE}\n21.1458, 79.0882`).corners).toHaveLength(4);
    expect(readCorners("21.1, 79.1\nx").errors[0].line).toBe(2);
  });

  it("notices corners in the wrong order", () => {
    expect(crossesItself(corners)).toBe(false);
    const [a, b, c, d] = corners;
    expect(crossesItself([a, c, b, d])).toBe(true);
  });
});
