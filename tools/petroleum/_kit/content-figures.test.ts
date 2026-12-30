import { expect, it } from "vitest";

import { formatNumber } from "@/lib/money";

import { content as annular } from "../annular-volume-calculator/content";
import { ringVolume, triplexOutput } from "../annular-volume-calculator/logic";
import { content as corroded } from "../corroded-pipe-strength-calculator/content";
import { corrodedStrength } from "../corroded-pipe-strength-calculator/logic";
import { content as decline } from "../decline-curve-calculator/content";
import { produced, rateAt, yearsTo } from "../decline-curve-calculator/logic";
import { content as mud } from "../hydrostatic-pressure-calculator/content";
import { columnPressure } from "../hydrostatic-pressure-calculator/logic";
import { content as hydrotest } from "../hydrotest-calculator/content";
import { barPerDegree, checkHold } from "../hydrotest-calculator/logic";
import { content as pressure } from "../pipe-pressure-calculator/content";
import { allowedPressure } from "../pipe-pressure-calculator/logic";
import { content as weight } from "../pipe-weight-calculator/content";
import { buoyancy } from "../pipe-weight-calculator/logic";
import { content as volume } from "../pipeline-volume-calculator/content";
import { gasHeld } from "../pipeline-volume-calculator/logic";
import { content as rou } from "../rou-compensation-calculator/content";
import { compensation, LAND_UNITS } from "../rou-compensation-calculator/logic";
import { boreArea, GRADES, steelWeight } from "./pipes";
import { fromBase } from "./units";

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

it("the corrosion table fits the tool", () => {
  for (const [depth, ...cells] of tables(corroded)[0])
    expect(cells).toEqual(
      [50, 100, 200, 400].map((length) => {
        const { original, modified } = corrodedStrength({
          diameter: 457,
          wall: 7.1,
          yield: 360,
          factor: 0.72,
          depth: (7.1 * Number.parseInt(depth)) / 100,
          length,
        });
        return `${fixed(original, 1)} / ${fixed(modified, 1)}`;
      }),
    );
});

it("the compensation table fits the tool", () => {
  const values = [10e5, 25e5, 40e5, 100e5];
  tables(rou)[0].forEach(([, market, user], index) => {
    const result = compensation({
      area: 1800,
      value: values[index],
      unit: LAND_UNITS[0].size,
      percent: 10,
      crops: [],
      trees: [],
      other: 0,
      share: 100,
      daysLate: 0,
    });
    expect([market, user]).toEqual(
      [result.market, result.user].map(
        (one) => `₹${formatNumber(one, 0, "en-IN")}`,
      ),
    );
  });
});

it("the mud table fits the tool", () => {
  for (const [weight, ...cells] of tables(mud)[0]) {
    const value = Number(weight);
    const gradient = columnPressure(value, 1);
    expect(cells).toEqual([
      fixed(fromBase(value, "mud", "us"), 2),
      fixed(gradient, 4),
      fixed(fromBase(gradient, "gradient", "us"), 3),
      fixed(columnPressure(value, 1000), 1),
      fixed(columnPressure(value, 3000), 1),
    ]);
  }
});

it("the volume and pump tables fit the tool", () => {
  const [holes, pumps] = tables(annular);
  const sizes = [
    [6, 3.5],
    [8.5, 5],
    [8.681, 5],
    [12.25, 5],
    [12.415, 5],
    [17.5, 5],
  ];
  holes.forEach(([, , ...cells], index) => {
    const [hole, pipe] = sizes[index];
    const ring = ringVolume(hole, pipe, 1);
    expect(cells).toEqual([
      fixed(ringVolume(hole, 0, 1) * 1000, 1),
      fixed(ring * 1000, 1),
      fixed(fromBase(ring, "volume", "us") * 0.3048, 4),
    ]);
  });
  pumps.forEach(([, ...cells], index) => {
    const output = triplexOutput(5 + index / 2, 12, 95);
    expect(cells).toEqual([
      fixed(output * 1000, 1),
      fixed(fromBase(output, "volume", "us"), 4),
    ]);
  });
});

it("the decline table fits the tool", () => {
  tables(decline)[0].forEach(([, ...cells], index) => {
    const curve = { initial: 100, decline: 0.2, b: index / 2 };
    const end = yearsTo(curve, 10);
    expect(cells).toEqual([
      ...[5, 10, 20].map((years) => fixed(rateAt(curve, years), 1)),
      `${fixed(end, 1)} years`,
      `${formatNumber(produced(curve, end), 0, "en-US")} m³`,
    ]);
  });
});
