import { expect, it } from "vitest";

import { formatNumber, formatRupees } from "@/lib/money";
import { content as leave } from "@/tools/calculators/leave-encashment-calculator/content";
import {
  leavePay,
  taxFreeLeave,
} from "@/tools/calculators/leave-encashment-calculator/logic";

import { content as annular } from "../annular-volume-calculator/content";
import { ringVolume, triplexOutput } from "../annular-volume-calculator/logic";
import { content as barrels } from "../barrels-to-tonnes-converter/content";
import { convertAll, PRODUCTS } from "../barrels-to-tonnes-converter/logic";
import { content as bill } from "../contractor-bill-calculator/content";
import { payBill, RETENTION } from "../contractor-bill-calculator/logic";
import { content as corroded } from "../corroded-pipe-strength-calculator/content";
import { corrodedStrength } from "../corroded-pipe-strength-calculator/logic";
import { content as decline } from "../decline-curve-calculator/content";
import { produced, rateAt, yearsTo } from "../decline-curve-calculator/logic";
import { content as mud } from "../hydrostatic-pressure-calculator/content";
import { columnPressure } from "../hydrostatic-pressure-calculator/logic";
import { content as hydrotest } from "../hydrotest-calculator/content";
import { barPerDegree, checkHold } from "../hydrotest-calculator/logic";
import { content as incidents } from "../incident-rate-calculator/content";
import { likelyRange, ratesOf } from "../incident-rate-calculator/logic";
import { content as fuelCost } from "../industrial-fuel-cost-calculator/content";
import { FUELS } from "../industrial-fuel-cost-calculator/logic";
import { content as damages } from "../liquidated-damages-calculator/content";
import { damagesFor } from "../liquidated-damages-calculator/logic";
import { content as lpg } from "../lpg-tank-calculator/content";
import { fillingDensity, tankOf } from "../lpg-tank-calculator/logic";
import { content as gas } from "../natural-gas-converter/content";
import {
  gasBill,
  KCAL_PER_MMBTU,
  NET_SHARE,
} from "../natural-gas-converter/logic";
import { nozzleSale, totalSales } from "../petrol-pump-shift-calculator/logic";
import { content as variation } from "../petrol-pump-stock-variation-calculator/content";
import {
  checkStock,
  PRODUCTS as PUMP,
  STOCK_PERCENT,
} from "../petrol-pump-stock-variation-calculator/logic";
import { content as licence } from "../petroleum-storage-licence-checker/content";
import { BULK, FREE } from "../petroleum-storage-licence-checker/logic";
import { content as pressure } from "../pipe-pressure-calculator/content";
import { allowedPressure } from "../pipe-pressure-calculator/logic";
import { content as weight } from "../pipe-weight-calculator/content";
import { buoyancy } from "../pipe-weight-calculator/logic";
import { content as volume } from "../pipeline-volume-calculator/content";
import { gasHeld } from "../pipeline-volume-calculator/logic";
import { content as salary } from "../psu-salary-calculator/content";
import { monthOf } from "../psu-salary-calculator/logic";
import { IDA_HISTORY, IDA_NOW, SCALES } from "../psu-salary-calculator/rates";
import { content as rou } from "../rou-compensation-calculator/content";
import { compensation, LAND_UNITS } from "../rou-compensation-calculator/logic";
import { content as dipChart } from "../tank-dip-chart-generator/content";
import { content as lorry } from "../tank-lorry-shortage-calculator/content";
import { splitShortage } from "../tank-lorry-shortage-calculator/logic";
import { content as stock } from "../tank-stock-calculator/content";
import { stockOf } from "../tank-stock-calculator/logic";
import { content as tender } from "../tender-l1-comparison/content";
import { awardTender } from "../tender-l1-comparison/logic";
import { boreArea, GRADES, steelWeight } from "./pipes";
import { litresAt } from "./tank-shapes";
import { fromBase } from "./units";
import { fromApi, volumeFactor } from "./volume-correction";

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

it("the tank stock text says what the tool says", () => {
  for (const [celsius, ...cells] of tables(stock)[0])
    expect(cells).toEqual(
      [745, 830].map((density) =>
        fixed(volumeFactor(density, Number.parseInt(celsius), "products"), 5),
      ),
    );
  const result = stockOf(
    { total: 1254.36, water: 2.15, celsius: 31.5, roof: 0 },
    832.4,
    "products",
  );
  expect(fixed(result.observed, 3)).toBe("1252.210");
  expect(fixed(result.standard, 3)).toBe("1234.408");
  expect(fixed(result.weight, 3)).toBe("1026.163");
});

it("the barrels table fits the tool", () => {
  const rows = tables(barrels)[0];
  expect(rows).toHaveLength(PRODUCTS.length);
  rows.forEach(([label, kl, bbl, density], index) => {
    const product = PRODUCTS[index];
    expect(label).toBe(product.label);
    expect(Number(kl)).toBe(product.kl);
    expect(bbl).toBe(fixed(convertAll(1, "t", 1000 / product.kl).bbl, 2));
    expect(density).toBe(fixed(1000 / product.kl, 1));
  });
  for (const [api, bbl] of [
    [40, "7.63"],
    [30, "7.19"],
    [20, "6.74"],
  ] as const)
    expect(fixed(convertAll(1, "t", fromApi(api) * 999.016).bbl, 2)).toBe(bbl);
});

it("the lorry text says what the tool says", () => {
  /** Splits a load of 12,000 litres from 38°C. */
  const split = (density: number, cooler: number, received = 12_000) =>
    splitShortage(
      { loaded: 12_000, loadedAt: 38, received, receivedAt: 38 - cooler },
      density,
      "products",
    );
  for (const [cooler, ...cells] of tables(lorry)[0])
    expect(cells).toEqual(
      [745, 830].map((density) =>
        fixed(split(density, Number.parseInt(cooler)).byTemperature, 0),
      ),
    );
  expect(fixed(split(745, 6, 11_880).real, 0)).toBe("30");
});

it("the dip chart fits the tool", () => {
  const tank = { shape: "lying", diameter: 2.1, length: 5.8, end: 0 } as const;
  const full = litresAt(tank, 2.1);
  for (const [dip, litres, share] of tables(dipChart)[0]) {
    const value = litresAt(tank, Number(dip) / 100);
    expect(litres).toBe(formatNumber(value, 0));
    expect(share).toBe(`${fixed((value / full) * 100, 1)}%`);
  }
});

it("the pump texts say what the tools say", () => {
  const [stockShare, first, beyond] = tables(variation)[0];
  expect(stockShare.slice(1)).toEqual([
    `${STOCK_PERCENT}%`,
    `${STOCK_PERCENT}%`,
  ]);
  expect(first.slice(1).map(Number.parseFloat)).toEqual(
    PUMP.map(({ rates }) => rates[0]),
  );
  expect(beyond.slice(1).map(Number.parseFloat)).toEqual(
    PUMP.map(({ rates }) => rates[1]),
  );
  const {
    book,
    variation: missing,
    least,
  } = checkStock({
    opening: 9240,
    receipts: 36_000,
    metered: 34_585,
    returned: 150,
    closing: 10_530,
    days: 30,
    shrinkage: 0,
    rates: PUMP[0].rates,
  });
  expect([book, missing, Math.round(least)]).toEqual([10_805, -275, -679]);
  const { amount } = totalSales(
    [
      { product: "ms", opening: 145_230.4, closing: 146_105.7, testing: 5 },
      { product: "hsd", opening: 88_412.1, closing: 90_231.6, testing: 5 },
    ],
    { ms: { before: 100 }, hsd: { before: 90 } },
  );
  expect(amount).toBeCloseTo(250_335, 6);
  expect(
    nozzleSale(
      { product: "ms", opening: 1000, closing: 1505, testing: 5, change: 1205 },
      { before: 100, after: 102 },
    ).amount,
  ).toBe(50_600);
});

it("the gas text says what the tool says", () => {
  for (const [value, gross, net] of tables(gas)[0]) {
    const heat = Number.parseInt(value.replace(",", ""));
    expect(gross).toBe(fixed(KCAL_PER_MMBTU / heat, 2));
    expect(net).toBe(fixed(KCAL_PER_MMBTU / heat / NET_SHARE, 2));
  }
  const bill = { scm: 12_500, gross: 10_000, price: 1150, fixed: 0, tax: 10 };
  const [gross, net] = (["gross", "net"] as const).map((basis) =>
    gasBill({ ...bill, basis }),
  );
  expect(fixed(gross.quantity, 2)).toBe("496.03");
  expect([gross, net].map(({ total }) => Math.round(total))).toEqual([
    627_480, 564_732,
  ]);
});

it("the fuel table shows the starting values", () => {
  expect(
    tables(fuelCost)[0].map(([label, unit, heat, efficiency]) => [
      label,
      unit,
      heat,
      efficiency,
    ]),
  ).toEqual(
    FUELS.map(({ label, unit, heat, efficiency }) => [
      label,
      unit,
      formatNumber(heat, 0),
      `${efficiency}%`,
    ]),
  );
});

it("the LPG text says what the tool says", () => {
  for (const [density, filling, ...levels] of tables(lpg)[0]) {
    const at15 = Number.parseInt(density);
    expect(filling).toBe(`${fillingDensity(at15)}%`);
    expect(levels).toEqual(
      [20, 30, 55].map(
        (celsius) =>
          `${fixed(tankOf({ capacity: 1000, percent: 0, at15, celsius, gauge: 5 }).mostPercent, 1)}%`,
      ),
    );
  }
  const tank = tankOf({
    capacity: 20_000,
    percent: 45,
    at15: 540,
    celsius: 30,
    gauge: 6 * 0.980665,
  });
  expect(
    [tank.total, tank.most, tank.most - tank.total].map((mass) =>
      fixed(mass / 1000, 2),
    ),
  ).toEqual(["4.85", "9.19", "4.34"]);
});

it("the licence table names the limits of the tool", () => {
  const free = tables(licence)[0].map((row) => row[3]);
  expect(free[0]).toContain(`${FREE.A} litres`);
  expect(free[1]).toContain(formatNumber(FREE.B));
  expect(free[1]).toContain(formatNumber(BULK));
  expect(free[2]).toContain(formatNumber(FREE.C));
});

it("the incident text says what the tool says", () => {
  const period = {
    hours: 850_000,
    deaths: 0,
    lost: 1,
    restricted: 1,
    medical: 3,
    days: 24,
    charged: 0,
  };
  const [million, american] = [1e6, 2e5].map((base) => ratesOf(period, base));
  expect(tables(incidents)[0].map((row) => row.slice(1))).toEqual(
    [
      [million.lostRate, american.lostRate, 2],
      [million.recordableRate, american.recordableRate, 2],
      [million.severity, american.severity, 1],
      [million.dart, american.dart, 2],
    ].map(([first, second, decimals]) => [
      fixed(first, decimals),
      fixed(second, decimals),
    ]),
  );
  expect(likelyRange(1).map((limit) => fixed(limit / 0.85, 2))).toEqual([
    "0.03",
    "6.55",
  ]);
  expect(fixed(likelyRange(0)[1] / 0.85, 2)).toBe("4.34");
});

it("the contractor bill text says what the tool says", () => {
  const paid = payBill({
    toDate: 4_250_000,
    earlier: 3_000_000,
    gst: 18,
    retention: RETENTION,
    retained: 0,
    incomeTax: 2,
    hasGstTds: true,
    cess: "value",
    advance: 125_000,
    damages: 0,
    other: 0,
  });
  expect(tables(bill)[0].map((row) => row[2])).toEqual(
    [
      paid.value,
      paid.gst,
      paid.retention,
      paid.incomeTax,
      paid.gstTds,
      paid.cess,
      125_000,
      paid.net,
    ].map(formatRupees),
  );
});

it("the damages text says what the tool says", () => {
  const terms = { value: 5_000_000, days: 23, weekly: 0.5, most: 5 };
  expect(tables(damages)[0].map((row) => row.slice(1))).toEqual(
    (["whole", "day", "drop"] as const).map((part) => {
      const { weeks, amount } = damagesFor({ ...terms, part });
      return [formatNumber(weeks, 2), formatRupees(amount)];
    }),
  );
});

it("the tender text says what the tool says", () => {
  const rows = tables(tender)[0];
  const awards = awardTender(
    rows.map(([name, price]) => ({
      id: name,
      price: Number(price.replace(/[₹,]/g, "")),
      isMse: name.includes("MSE"),
      isLocal: name.includes("local"),
      refuses: false,
    })),
    { quantity: 50, isDivisible: true, isWhole: true },
  );
  for (const [name, , , share] of rows)
    expect(awards.find(({ id }) => id === name)?.quantity ?? 0).toBe(
      Number(share),
    );
});

it("the salary text says what the tool says", () => {
  const [grades, history] = tables(salary);
  expect(grades).toEqual(
    SCALES.slice(1, 6).map(({ grade, from }) => {
      const month = monthOf({
        basic: from,
        ida: IDA_NOW,
        city: "X",
        perks: 35,
        fund: 12,
        other: 0,
      });
      return [grade, ...[from, month.gross, month.net].map(formatRupees)];
    }),
  );
  expect(history).toEqual(
    IDA_HISTORY.map(([year, rates]) => [
      String(year),
      ...rates.map((rate) => fixed(rate, 1)),
    ]),
  );
});

it("the leave text says what the tool says", () => {
  const pay = 180_000 * 1.591;
  const paid = leavePay({ pay, earned: 270, half: 120, most: 300 });
  const { limits, amount } = taxFreeLeave({
    average: pay,
    earnedDays: 270,
    years: 32,
    received: paid.forEarned,
    claimed: 0,
  });
  expect(tables(leave)[0].map((row) => row[1])).toEqual(
    [limits.leave, limits.months, limits.notified, limits.received].map(
      formatRupees,
    ),
  );
  expect([paid.day, paid.forHalf, paid.amount, amount].map(Math.round)).toEqual(
    [9_546, 143_190, 2_720_610, 2_500_000],
  );
});
