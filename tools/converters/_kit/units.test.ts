import { describe, expect, it } from "vitest";

import {
  conversionRows,
  convert,
  formatQuantity,
  midSentence,
  readMeasure,
  readPlainNumber,
  splitUnits,
  unitById,
  type Unit,
} from "./units";

const units: readonly Unit[] = [
  {
    id: "cm",
    name: "Centimetre",
    plural: "Centimetres",
    symbol: "cm",
    factor: 0.01,
    system: "Metric",
  },
  {
    id: "ft",
    name: "Foot",
    plural: "Feet",
    symbol: "ft",
    aliases: ["'"],
    factor: 0.3048,
    system: "Imperial",
    next: "in",
  },
  {
    id: "in",
    name: "Inch",
    plural: "Inches",
    symbol: "in",
    aliases: ['"'],
    factor: 0.0254,
    system: "Imperial",
  },
];
const [cm, ft, inch] = units;

describe("readPlainNumber", () => {
  it.each([
    ["2,500", 2500],
    ["1.5", 1.5],
    [".5", 0.5],
    ["3/8", 0.375],
    ["1 1/2", 1.5],
    ["-40", -40],
    ["−40", -40],
  ])("reads %s", (text, value) => expect(readPlainNumber(text)).toBe(value));

  it.each(["", "abc", "1/0", "1.2.3", "5 ft"])("rejects %j", (text) =>
    expect(readPlainNumber(text)).toBeUndefined(),
  );
});

describe("readMeasure", () => {
  it("uses the chosen unit for a bare number", () => {
    expect(readMeasure("12", units, cm).measure).toEqual({
      value: 12,
      unit: cm,
      typed: false,
    });
  });

  it.each([
    "5 ft 8 in",
    "5'8\"",
    "5'8",
    "5ft8in",
    "5 feet 8 inches",
    "5 ft, 8 in",
    "5 ft and 8 in",
  ])("adds up %s", (text) => {
    const { measure } = readMeasure(text, units, cm);
    expect(measure?.unit).toBe(ft);
    expect(measure?.typed).toBe(true);
    expect(convert(measure?.value ?? 0, ft, cm)).toBeCloseTo(172.72, 10);
  });

  it("reads ft2 as square feet only where there are square units", () => {
    const area: readonly Unit[] = [
      {
        ...ft,
        id: "ft2",
        name: "Square foot",
        symbol: "ft²",
        factor: 0.09290304,
        next: undefined,
      },
    ];
    expect(readMeasure("250 ft2", area, area[0]).measure?.value).toBe(250);
    expect(readMeasure("5ft2", units, cm).measure?.value).toBeCloseTo(
      5 + 2 / 12,
      12,
    );
  });

  it("reads fractions of an inch", () => {
    expect(readMeasure("5 1/2 in", units, cm).measure?.value).toBeCloseTo(
      5.5,
      12,
    );
  });

  it("explains what is wrong", () => {
    expect(readMeasure("", units, cm)).toEqual({});
    expect(readMeasure("tall", units, cm).error).toMatch(/Enter a number/);
    expect(readMeasure("5 kg", units, cm).error).toContain('"kg"');
    expect(readMeasure("8 in 5 ft", units, cm).error).toMatch(
      /larger unit first/,
    );
    expect(readMeasure("5 cm 3", units, cm).error).toMatch(
      /Add a unit after 3/,
    );
  });
});

describe("formatQuantity", () => {
  it("keeps seven significant digits but never drops whole digits", () => {
    expect(formatQuantity(2.2046226218)).toBe("2.204623");
    expect(formatQuantity(160934.4)).toBe("160,934.4");
    expect(formatQuantity(123456789.4)).toBe("123,456,789");
  });

  it("follows a chosen number of decimals", () => {
    expect(formatQuantity(2.2046226218, 2)).toBe("2.2");
    expect(formatQuantity(1500000, 2, "en-IN")).toBe("15,00,000");
  });

  it("uses powers of ten at the extremes and tidies zero", () => {
    expect(formatQuantity(1.5e-9)).toBe("1.5 × 10⁻⁹");
    expect(formatQuantity(-1e-16 * 0)).toBe("0");
    expect(formatQuantity(0)).toBe("0");
  });
});

describe("splitUnits", () => {
  it("splits and carries over", () => {
    expect(splitUnits(1.7272, ft, inch)).toBe("5 ft 8 in");
    expect(splitUnits(1.828799, ft, inch)).toBe("6 ft 0 in");
    expect(splitUnits(0.3048, ft, inch)).toBe("1 ft 0 in");
  });
});

describe("conversionRows", () => {
  it("builds table rows and rejects unknown units", () => {
    expect(conversionRows(units, "in", ["cm"], [1, 10])).toEqual([
      ["1 in", "2.54 cm"],
      ["10 in", "25.4 cm"],
    ]);
    expect(() => unitById(units, "mile")).toThrow();
  });
});

describe("inverse units", () => {
  const kmpl: Unit = {
    id: "kmpl",
    name: "km/L",
    plural: "km/L",
    symbol: "km/L",
    factor: 1,
    system: "Metric",
  };
  const per100: Unit = {
    id: "l100",
    name: "L/100 km",
    plural: "L/100 km",
    symbol: "L/100 km",
    factor: 100,
    inverse: true,
    system: "Metric",
  };

  it("convert both ways", () => {
    expect(convert(20, kmpl, per100)).toBe(5);
    expect(convert(5, per100, kmpl)).toBe(20);
  });
});

describe("midSentence", () => {
  it("lowers ordinary names but not abbreviations", () => {
    expect(["Square feet", "US gallons", "BTU"].map(midSentence)).toEqual([
      "square feet",
      "US gallons",
      "BTU",
    ]);
  });
});
