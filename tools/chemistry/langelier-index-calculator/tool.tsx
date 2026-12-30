"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { formatFixed } from "../_kit/amounts";
import { CALCIUM_FACTOR } from "../water-hardness-calculator/logic";
import { readLangelier, readRyznar, readScaling } from "./logic";

const FORMS = [
  { value: "carbonate", label: "as CaCO₃" },
  { value: "ion", label: "as Ca" },
] as const;

const MEANINGS = {
  scales: "Tends to form scale",
  balanced: "Close to balance",
  dissolves: "Tends to dissolve scale",
} as const;

const TEMPERATURES = [10, 25, 40, 60, 80];

/** Writes an index with two decimals and its sign. */
const writeIndex = (value: number): string =>
  `${Number(value.toFixed(2)) > 0 ? "+" : ""}${formatFixed(value, 2)}`;

const LangelierIndexCalculator = () => {
  const [form, setForm] = useState<"carbonate" | "ion">("carbonate");
  const { figure, clear } = useFigures({
    ph: "7.6",
    temperature: "25",
    solids: "395",
    calcium: "155",
    alkalinity: "190",
  });
  const ph = figure("ph", { max: 14 });
  const temperature = figure("temperature", { max: 90 });
  const solids = figure("solids", { exclusiveMin: true });
  const calcium = figure("calcium", { exclusiveMin: true });
  const alkalinity = figure("alkalinity", { exclusiveMin: true });

  const water =
    ph.number !== undefined &&
    temperature.number !== undefined &&
    solids.number &&
    calcium.number &&
    alkalinity.number
      ? {
          ph: ph.number,
          temperature: temperature.number,
          solids: solids.number,
          calcium: calcium.number * (form === "ion" ? CALCIUM_FACTOR : 1),
          alkalinity: alkalinity.number,
        }
      : undefined;
  const result = water && readScaling(water);

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField label="pH" {...ph.props} />
            <NumberField
              label="Water temperature"
              {...temperature.props}
              suffix="°C"
              hint="Where the water is used, such as in the heater"
            />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_8rem] items-start gap-3">
            <NumberField label="Calcium" {...calcium.props} suffix="mg/L" />
            <SelectField
              label="Reported"
              value={form}
              onChange={(value) => setForm(value as typeof form)}
              options={FORMS}
            />
          </div>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Total alkalinity"
              {...alkalinity.props}
              suffix="mg/L"
              hint="As CaCO₃"
            />
            <NumberField
              label="Total dissolved solids"
              {...solids.props}
              suffix="mg/L"
              hint="Roughly 0.6 × conductivity in µS/cm"
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result && water ? (
          <>
            <ResultHero
              label="Langelier index (LSI)"
              value={writeIndex(result.langelier)}
              note={MEANINGS[readLangelier(result.langelier)]}
            />
            <ResultRows
              rows={[
                {
                  label: "Ryznar index (RSI)",
                  value: formatFixed(result.ryznar, 2),
                },
                {
                  label: "By Ryznar",
                  value: MEANINGS[readRyznar(result.ryznar)],
                },
                {
                  label: "pH in balance (pHs)",
                  value: formatFixed(result.saturation, 2),
                },
              ]}
            />
            {readLangelier(result.langelier) === "dissolves" && (
              <p className="text-sm leading-relaxed text-muted">
                Such water lays down no protective film. In metal pipes, test
                for lead, copper and iron at the tap.
              </p>
            )}
            {readLangelier(result.langelier) !== readRyznar(result.ryznar) && (
              <p className="text-sm leading-relaxed text-muted">
                The two indexes don&apos;t agree, which is common near the
                border. Look at your pipes and heaters as well.
              </p>
            )}
          </>
        ) : (
          <ResultEmpty>Enter all five figures to see the index</ResultEmpty>
        )
      }
      working={
        result &&
        water && (
          <div className="space-y-5">
            <FigureTable
              caption="The same water at other temperatures"
              head={["Temperature", "LSI", "RSI", "Tendency"]}
              rows={TEMPERATURES.map((celsius) => {
                const other = readScaling({ ...water, temperature: celsius });
                return [
                  `${celsius}°C`,
                  writeIndex(other.langelier),
                  formatFixed(other.ryznar, 2),
                  MEANINGS[readLangelier(other.langelier)],
                ];
              })}
              note="With the pH unchanged. In reality it moves a little when water is heated."
            />
            <Working
              steps={[
                {
                  label: "A, from dissolved solids",
                  sum: `(log₁₀ ${formatNumber(water.solids, 1)} − 1) ÷ 10`,
                  result: formatFixed(result.a, 3),
                },
                {
                  label: "B, from temperature",
                  sum: `−13.12 × log₁₀ (${formatNumber(water.temperature, 1)} + 273) + 34.55`,
                  result: formatFixed(result.b, 3),
                },
                {
                  label: "C, from calcium as CaCO₃",
                  sum: `log₁₀ ${formatNumber(water.calcium, 1)} − 0.4`,
                  result: formatFixed(result.c, 3),
                },
                {
                  label: "D, from alkalinity",
                  sum: `log₁₀ ${formatNumber(water.alkalinity, 1)}`,
                  result: formatFixed(result.d, 3),
                },
                {
                  label: "pHs",
                  sum: "(9.3 + A + B) − (C + D)",
                  result: formatFixed(result.saturation, 2),
                },
                {
                  label: "Langelier index",
                  sum: `${formatNumber(water.ph, 2)} − ${formatFixed(result.saturation, 2)}`,
                  result: writeIndex(result.langelier),
                },
                {
                  label: "Ryznar index",
                  sum: `2 × ${formatFixed(result.saturation, 2)} − ${formatNumber(water.ph, 2)}`,
                  result: formatFixed(result.ryznar, 2),
                },
              ]}
            />
          </div>
        )
      }
    />
  );
};

export default LangelierIndexCalculator;
