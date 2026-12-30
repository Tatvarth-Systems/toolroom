import { expect, it } from "vitest";

import { formatNumber } from "@/lib/money";

import { content as hydrotest } from "../hydrotest-calculator/content";
import { barPerDegree, checkHold } from "../hydrotest-calculator/logic";
import { content as pressure } from "../pipe-pressure-calculator/content";
import { allowedPressure } from "../pipe-pressure-calculator/logic";
import { content as weight } from "../pipe-weight-calculator/content";
import { buoyancy } from "../pipe-weight-calculator/logic";
import { content as volume } from "../pipeline-volume-calculator/content";
import { gasHeld } from "../pipeline-volume-calculator/logic";
import { boreArea, GRADES, steelWeight } from "./pipes";

type Content = {
  sections: readonly { table?: { rows: readonly (readonly string[])[] } }[];
};

/** Returns the rows of the tables in a text, in order. */
const tables = ({ sections }: Content) =>
  sections.flatMap(({ table }) => (table ? [table.rows] : []));

/** Writes a figure with a steady number of decimals. */
const fixed = (value: number, decimals: number) => value.toFixed(decimals);

/** The pipes that the hydrotest and gas tables use. */
const PIPES = [
  { diameter: 323.8, wall: 7.1 },
  { diameter: 610, wall: 9.5 },
  { diameter: 914, wall: 12.7 },
];

it("the hydrotest text says what the tool says", () => {
  for (const [water, ...cells] of tables(hydrotest)[0])
    expect(cells).toEqual(
      PIPES.map((pipe) =>
        fixed(barPerDegree(pipe, 100, Number.parseInt(water)).rate, 2),
      ),
    );
  const { explained, unexplained } = checkHold(PIPES[1], {
    startBar: 123,
    endBar: 121.6,
    startCelsius: 26.4,
    endCelsius: 26,
    length: 24,
  });
  expect(fixed(-explained, 2)).toBe("1.37");
  expect(fixed(-unexplained, 2)).toBe("0.03");
});

it("the pressure table fits the tool", () => {
  for (const [grade, ...cells] of tables(pressure)[1])
    expect(cells).toEqual(
      [0.72, 0.6, 0.5, 0.4].map((factor) =>
        fixed(
          allowedPressure({
            ...PIPES[1],
            allowance: 0,
            joint: 1,
            factor,
            yield: GRADES.find(({ value }) => value === grade)!.yield,
          }).design,
          1,
        ),
      ),
    );
});

it("the weight tables fit the tool", () => {
  const [steel, water] = tables(weight);
  for (const [, size, perMetre, piece] of steel) {
    const [diameter, wall] = size.split(" × ").map(Number);
    const kg = steelWeight(diameter, wall);
    expect([perMetre, piece]).toEqual([
      fixed(kg, 1),
      `${fixed((kg * 12) / 1000, 2)} t`,
    ]);
  }
  const outside = [219.1, 323.8, 457, 610, 914];
  water.forEach(([name, ...cells], index) => {
    const result = buoyancy(
      {
        diameter: outside[index],
        wall: Number.parseFloat(name.split(", ")[1]),
        coating: 3,
        coatingDensity: 950,
        concrete: 0,
        concreteDensity: 3040,
      },
      1000,
      0,
      1.1,
    );
    expect(cells).toEqual([
      fixed(result.weight, 1),
      fixed(result.lift, 1),
      fixed(result.ratio, 2),
    ]);
  });
});

it("the gas table fits the tool", () => {
  for (const [bar, ...cells] of tables(volume)[1])
    expect(cells).toEqual(
      PIPES.map(({ diameter, wall }) => {
        const held = gasHeld(
          boreArea(diameter, wall) * 1000,
          Number.parseInt(bar),
          25,
          0.6,
        )!;
        return `${formatNumber(held.volume, 0, "en-US")} SCM`;
      }),
    );
});
