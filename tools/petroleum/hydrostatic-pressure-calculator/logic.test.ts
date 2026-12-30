import { expect, it } from "vitest";

import { fromBase, toBase } from "../_kit/units";
import { bariteFor, circulatingDensity, columnPressure, mudFor } from "./logic";

// Worked examples from Lapeyrouse, Formulas and Calculations for Drilling, Production and Work-over.
it("agrees with the field examples in ppg, ft and psi", () => {
  const depth = toBase(12_000, "height", "us");
  const psi = fromBase(
    columnPressure(toBase(13.5, "mud", "us"), depth),
    "pressure",
    "us",
  );
  expect(Math.abs(psi / 8424 - 1)).toBeLessThan(0.0015);
  const felt = circulatingDensity(
    toBase(12.5, "mud", "us"),
    toBase(199.2, "pressure", "us"),
    depth,
  );
  expect(fromBase(felt, "mud", "us")).toBeCloseTo(12.82, 2);
});

it("finds 140 sacks of barite for 100 bbl from 12 to 14 ppg", () => {
  const { tonnes } = bariteFor(
    toBase(100, "volume", "us"),
    toBase(12, "mud", "us"),
    toBase(14, "mud", "us"),
  )!;
  expect((tonnes * 1000) / 45.359237).toBeCloseTo(140, 0);
  expect(bariteFor(10, 1.4, 1.4)).toBeUndefined();
  expect(bariteFor(10, 1.4, 4.2)).toBeUndefined();
});

it("turns pressure back into mud weight, and shows it as a gradient", () => {
  expect(mudFor(columnPressure(1.25, 3000), 3000)).toBeCloseTo(1.25, 12);
  expect(fromBase(columnPressure(1, 1), "gradient", "us")).toBeCloseTo(
    0.4335,
    4,
  );
});
