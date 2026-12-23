import { describe, expect, it } from "vitest";

import { buildGrid, countPairs, levelOf, readColors } from "./logic";

describe("readColors", () => {
  it("reads names, CSS variables and bare colors", () => {
    expect(
      readColors("Ink: #111\n--sky: #38bdf8;\n\n$sand = rgb(250 240 220)\nred")
        .colors,
    ).toEqual([
      { name: "Ink", hex: "#111111" },
      { name: "sky", hex: "#38bdf8" },
      { name: "sand", hex: "#faf0dc" },
      { name: "#ff0000", hex: "#ff0000" },
    ]);
  });

  it("reports lines it can't read", () => {
    expect(readColors("Ink: #111\nhello").unread).toEqual(["hello"]);
    expect(readColors("")).toEqual({ colors: [], unread: [] });
  });
});

describe("grid", () => {
  it("has the same ratio in both directions and 1 on the diagonal", () => {
    const grid = buildGrid(readColors("#000\n#fff\n#777").colors);
    expect(grid[0][1].ratio).toBeCloseTo(21);
    expect(grid[0][1]).toEqual(grid[1][0]);
    expect(grid[2][2].ratio).toBe(1);
    expect(countPairs(grid)).toEqual({ passing: 2, total: 3 });
  });

  it("names the levels at their limits", () => {
    expect([7, 4.5, 4.49, 3, 2.99].map(levelOf)).toEqual([
      "AAA",
      "AA",
      "Large",
      "Large",
      "Fail",
    ]);
  });
});
