"use client";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { formatNumber, formatRupees } from "@/lib/money";

import { TEMPERATURE, useDensity } from "../_kit/use-density";
import { splitShortage } from "./logic";

/** Splits the shortage of a tank lorry into cooling on the way and real loss. */
const TankLorryShortageCalculator = () => {
  const density = useDensity("745");
  const { figure, clear } = useFigures({
    loaded: "12000",
    loadedAt: "38",
    received: "11880",
    receivedAt: "32",
    price: "100",
    allowed: "",
  });
  const loaded = figure("loaded", { exclusiveMin: true, max: 1e6 });
  const loadedAt = figure("loadedAt", TEMPERATURE);
  const received = figure("received", { exclusiveMin: true, max: 1e6 });
  const receivedAt = figure("receivedAt", TEMPERATURE);
  const price = figure("price", { max: 1e5 });
  const allowed = figure("allowed", { max: 1e5 });
  const result =
    density.at15 &&
    loaded.number &&
    received.number &&
    loadedAt.number !== undefined &&
    receivedAt.number !== undefined
      ? splitShortage(
          {
            loaded: loaded.number,
            loadedAt: loadedAt.number,
            received: received.number,
            receivedAt: receivedAt.number,
          },
          density.at15,
          density.table,
        )
      : undefined;
  /** Writes litres. */
  const litres = (value: number) => `${formatNumber(value, 0)} L`;
  const real = result ? Math.round(result.real) : 0;
  const checks: Check[] = result
    ? [
        ...(allowed.number !== undefined
          ? [
              real > allowed.number
                ? {
                    level: "missing" as const,
                    text: `This is ${litres(real - allowed.number)} more than you allow.`,
                  }
                : {
                    level: "good" as const,
                    text: `This is within the ${litres(allowed.number)} you allow.`,
                  },
            ]
          : []),
        ...(Math.abs(loadedAt.number! - receivedAt.number!) > 15
          ? [
              {
                level: "advice" as const,
                text: "The temperatures lie more than 15 °C apart. Check both readings.",
              },
            ]
          : []),
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          {density.fields}
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Loaded, by the invoice"
              suffix="litres"
              {...loaded.props}
            />
            <NumberField
              label="Temperature at loading"
              suffix="°C"
              allowNegative
              {...loadedAt.props}
            />
            <NumberField
              label="Received, by dip"
              suffix="litres"
              hint="All compartments, before unloading"
              {...received.props}
            />
            <NumberField
              label="Temperature on arrival"
              suffix="°C"
              allowNegative
              hint="In the lorry, not in the air"
              {...receivedAt.props}
            />
            <NumberField
              label="Price of a litre (optional)"
              prefix="₹"
              {...price.props}
            />
            <NumberField
              label="Shortage you allow (optional)"
              suffix="litres"
              hint="From your contract"
              {...allowed.props}
            />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              density.clear();
            }}
          />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={real < 0 ? "More than expected" : "Really missing"}
              value={litres(Math.abs(real))}
              note={
                price.number && real > 0
                  ? `Worth ${formatRupees(real * price.number)}`
                  : real === 0
                    ? "The temperature explains all of it"
                    : undefined
              }
              tone={
                allowed.number !== undefined && real > allowed.number
                  ? "bad"
                  : "default"
              }
            />
            <ResultRows
              rows={[
                {
                  label: "Difference by dip",
                  value: litres(result.shortage),
                },
                {
                  label:
                    result.byTemperature < 0
                      ? "Grown by warming"
                      : "Shrunk by cooling",
                  value: litres(Math.abs(result.byTemperature)),
                },
                {
                  label: "For each °C",
                  value: `${formatNumber(result.perDegree, 1)} L`,
                },
                {
                  label: "Should arrive at this temperature",
                  value: litres(result.expected),
                },
              ]}
            />
            <CheckList checks={checks} />
          </>
        ) : (
          <ResultEmpty>Enter both volumes and temperatures</ResultEmpty>
        )
      }
      working={
        result && (
          <Working
            steps={[
              {
                label: `Factor to 15°C at ${formatNumber(loadedAt.number!, 1)}°C`,
                sum: `Table 54, ${formatNumber(density.at15!, 1)} kg/m³`,
                result: result.first.toFixed(5),
              },
              {
                label: `Factor to 15°C at ${formatNumber(receivedAt.number!, 1)}°C`,
                sum: `Table 54, ${formatNumber(density.at15!, 1)} kg/m³`,
                result: result.second.toFixed(5),
              },
              {
                label: "Should arrive = loaded × first factor ÷ second factor",
                sum: `${formatNumber(loaded.number!)} × ${result.first.toFixed(5)} ÷ ${result.second.toFixed(5)}`,
                result: `${formatNumber(result.expected, 1)} L`,
              },
              {
                label: "Really missing = should arrive − received",
                sum: `${formatNumber(result.expected, 1)} − ${formatNumber(received.number!)}`,
                result: `${formatNumber(result.real, 1)} L`,
              },
            ]}
          />
        )
      }
    />
  );
};

export default TankLorryShortageCalculator;
