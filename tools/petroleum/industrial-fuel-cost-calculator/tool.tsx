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
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, formatRupees } from "@/lib/money";

import {
  compareFuel,
  costOfHeat,
  FUELS,
  type Fuel,
  type FuelName,
} from "./logic";

const EXAMPLE = Object.fromEntries([
  ["amount", "20000"],
  ...FUELS.flatMap(({ value, price, heat, efficiency }) => [
    [`${value}-price`, String(price)],
    [`${value}-heat`, String(Math.round(heat))],
    [`${value}-efficiency`, String(efficiency)],
  ]),
]) as Record<string, string>;

/** Compares fuels for a boiler or furnace by the cost of useful heat. */
const IndustrialFuelCostCalculator = () => {
  const [now, setNow] = useState<FuelName>("fo");
  const [chosen, setChosen] = useState<readonly FuelName[]>([
    "gas",
    "lpg",
    "fo",
    "diesel",
  ]);
  const { figure, clear } = useFigures(EXAMPLE);
  const amount = figure("amount", { exclusiveMin: true, max: 1e10 });
  const fuels = FUELS.filter(
    ({ value }) => value === now || chosen.includes(value),
  ).map((fuel) => {
    const price = figure(`${fuel.value}-price`, {
      exclusiveMin: true,
      max: 1e5,
    });
    const heat = figure(`${fuel.value}-heat`, { min: 500, max: 20_000 });
    const efficiency = figure(`${fuel.value}-efficiency`, {
      min: 5,
      max: 110,
    });
    const ready: Fuel | undefined =
      price.number && heat.number && efficiency.number
        ? {
            price: price.number,
            heat: heat.number,
            efficiency: efficiency.number,
            carbon: fuel.carbon,
          }
        : undefined;
    return { ...fuel, fields: { price, heat, efficiency }, ready };
  });
  const current = fuels.find(({ value }) => value === now)!;
  const results =
    current.ready && amount.number
      ? fuels
          .flatMap(({ ready, ...fuel }) =>
            ready
              ? [
                  {
                    ...fuel,
                    heatCost: costOfHeat(ready),
                    price: ready.price,
                    ...compareFuel(ready, current.ready!, amount.number!),
                  },
                ]
              : [],
          )
          .sort((a, b) => a.cost - b.cost)
      : [];
  const best = results[0];
  const spent = results.find(({ value }) => value === now)?.cost ?? 0;
  const saved = best ? spent - best.cost : 0;

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <SelectField
                label="Fuel in use now"
                value={now}
                onChange={(value) => setNow(value as FuelName)}
                options={FUELS}
              />
              <NumberField
                label="Used in a month"
                suffix={current.unit === "litre" ? "litres" : current.unit}
                {...amount.props}
              />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Compare with</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {FUELS.filter(({ value }) => value !== now).map(
                  ({ value, label }) => (
                    <Checkbox
                      key={value}
                      label={label}
                      checked={chosen.includes(value)}
                      onChange={(event) =>
                        setChosen(
                          event.target.checked
                            ? [...chosen, value]
                            : chosen.filter((name) => name !== value),
                        )
                      }
                    />
                  ),
                )}
              </div>
            </fieldset>
            {fuels.map(({ value, label, unit, fields }) => (
              <div
                key={value}
                role="group"
                aria-label={label}
                className="space-y-3 rounded-card border border-border p-3"
              >
                <h2 className="font-sans text-sm font-medium tracking-normal">
                  {label}
                  {value === now && (
                    <span className="text-muted"> (in use now)</span>
                  )}
                </h2>
                <div className="grid items-start gap-3 sm:grid-cols-3">
                  <NumberField
                    label={`Price per ${unit}`}
                    prefix="₹"
                    {...fields.price.props}
                  />
                  <NumberField
                    label={`Net kcal per ${unit}`}
                    {...fields.heat.props}
                  />
                  <NumberField
                    label="Efficiency"
                    suffix="%"
                    {...fields.efficiency.props}
                  />
                </div>
              </div>
            ))}
            <FigureActions onClear={clear} />
          </>
        }
        results={
          best && current.ready ? (
            <>
              <ResultHero
                label={
                  best.value === now ? "Cheapest already" : "Cheapest for you"
                }
                value={best.label}
                note={
                  saved > 0
                    ? `Saves ${formatRupees(Math.round(saved))} a month against ${current.label}`
                    : undefined
                }
                tone={saved > 0 ? "good" : "default"}
              />
              <ResultRows
                rows={results.map(({ value, label, heatCost }) => ({
                  label,
                  value: `${formatRupees(Math.round(heatCost))} / Gcal`,
                  strong: value === now,
                }))}
              />
              <p className="text-xs leading-relaxed text-muted">
                Cost of 1 million kcal that reaches your process. The prices are
                examples: replace them with your own, after any tax credit.
              </p>
            </>
          ) : (
            <ResultEmpty>
              Enter the fuel in use, its amount and its price
            </ResultEmpty>
          )
        }
      />
      {results.length > 0 && (
        <FigureTable
          caption="For the same useful heat in a month"
          head={[
            "Fuel",
            "Amount",
            "Cost",
            "Draws level at",
            "CO₂ on site, tonnes",
          ]}
          rows={results.map((fuel) => [
            fuel.label,
            `${formatNumber(fuel.units, 0)} ${fuel.unit === "litre" ? "litres" : fuel.unit}`,
            formatRupees(Math.round(fuel.cost)),
            fuel.value === now
              ? "–"
              : `${formatRupees(fuel.parity)} / ${fuel.unit}`,
            fuel.carbon === undefined ? "–" : formatNumber(fuel.carbon, 1),
          ])}
          note="Below the price in the fourth column, switching lowers your fuel bill. The cost of new burners, tanks and pipes comes on top. Electricity makes its CO₂ at the power station."
        />
      )}
    </div>
  );
};

export default IndustrialFuelCostCalculator;
