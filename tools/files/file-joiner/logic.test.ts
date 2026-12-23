import { describe, expect, it } from "vitest";

import { planJoin, readPartName } from "./logic";

/** Plans joining files of these names and sizes. */
const plan = (...files: [name: string, size?: number][]) => {
  const { order, ...rest } = planJoin(
    files.map(([name, size = 10]) => ({ name, size })),
  );
  return { ...rest, order: order.map((index) => files[index][0]) };
};

describe("planJoin", () => {
  it("sorts parts by number and finds the name", () => {
    expect(plan(["a.mp4.010", 3], ["a.mp4.002"], ["a.mp4.001"])).toMatchObject({
      order: ["a.mp4.001", "a.mp4.002", "a.mp4.010"],
      name: "a.mp4",
    });
    expect(readPartName("film.part2.mp4")).toEqual({
      stem: "film.mp4",
      number: 2,
    });
    expect(readPartName("notes.txt")).toBeUndefined();
  });

  it("says nothing about a complete set, counted from 1 or 0", () => {
    expect(plan(["a.001"], ["a.002"], ["a.003", 4]).warnings).toEqual([]);
    expect(plan(["a.000"], ["a.001"]).warnings).toEqual([]);
    expect(plan(["film.part1.mp4"], ["film.part2.mp4", 2]).warnings).toEqual(
      [],
    );
  });

  it("notices missing, incomplete and foreign parts", () => {
    expect(plan(["a.001"], ["a.003"]).warnings[0]).toMatch(/Part 2 is missing/);
    expect(plan(["a.002"], ["a.003"]).warnings[0]).toMatch(/Part 1 is missing/);
    expect(plan(["a.001"], ["a.002", 7], ["a.003"]).warnings[0]).toMatch(
      /a\.002/,
    );
    expect(plan(["a.001", 5], ["a.002", 7]).warnings[0]).toMatch(/larger/);
    expect(plan(["a.001"], ["b.002"]).warnings[0]).toMatch(/different files/);
  });

  it("sends files elsewhere that need another way", () => {
    expect(plan(["x.part1.rar"], ["x.part2.rar"]).warnings[0]).toMatch(
      /Archive Extractor/,
    );
    expect(plan(["a.pdf"], ["b.pdf"]).warnings[0]).toMatch(/Merge PDF/);
    expect(plan(["a.jpg"], ["b.jpg"]).warnings).toHaveLength(1);
    expect(plan(["a.txt"], ["b.txt"]).warnings).toEqual([]);
  });
});
