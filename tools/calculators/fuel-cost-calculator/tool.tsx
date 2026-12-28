"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { Select } from "@/components/ui/select";
import type { CurrencyCode } from "@/lib/home-currency";
import { formatNumber, roundTo } from "@/lib/money";

import { ECONOMIES, tripCost, type Economy } from "./logic";

/** Example trips in the units people use to buy fuel where they live. */
const EXAMPLES = {
  india: {
    kind: "km/l",
    distance: "150",
    economy: "18",
    price: "100",
    extras: "300",
  },
  us: {
    kind: "mpg-us",
    distance: "90",
    economy: "28",
    price: "3.20",
    extras: "12",
  },
  uk: {
    kind: "mpg-uk",
    distance: "90",
    economy: "45",
    price: "1.40",
    extras: "10",
  },
  elsewhere: {
    kind: "l/100km",
    distance: "150",
    economy: "6.5",
    price: "1.70",
    extras: "12",
  },
} as const satisfies Record<string, { kind: Economy } & Record<string, string>>;

/** Picks the example for a currency. */
const exampleFor = (home: CurrencyCode) =>
  home === "INR"
    ? EXAMPLES.india
    : home === "USD"
      ? EXAMPLES.us
      : home === "GBP"
        ? EXAMPLES.uk
        : EXAMPLES.elsewhere;

/** Trip fuel cost calculator for petrol, diesel, CNG and electric vehicles. */
const FuelCostCalculator = () => {
  const { currency, setCurrency, home, symbol, exact } = useCurrency();
  const example = exampleFor(home);
  const [chosenKind, setKind] = useState<Economy>();
  const kind = chosenKind ?? example.kind;
  const [roundTrip, setRoundTrip] = useState(true);
  const { figure, clear } = useFigures(
    {
      distance: example.distance,
      economy: example.economy,
      price: example.price,
      extras: example.extras,
      people: "3",
      trips: "1",
    },
    { extras: "0", people: "1", trips: "1" },
  );
  const units = ECONOMIES.find(({ value }) => value === kind) ?? ECONOMIES[0];
  const distance = figure("distance", { exclusiveMin: true, max: 1e6 });
  const economy = figure("economy", { exclusiveMin: true, max: 1000 });
  const price = figure("price", { max: 1e6 });
  const extras = figure("extras", { max: 1e9 });
  const people = figure("people", { min: 1, max: 100, integer: true });
  const trips = figure("trips", { min: 1, max: 1000, integer: true });
  const each = units.distance === "km" ? "km" : "mile";

  const answer =
    distance.number !== undefined &&
    economy.number !== undefined &&
    price.number !== undefined &&
    !extras.error &&
    !people.error &&
    !trips.error
      ? tripCost({
          distance: distance.number,
          economy: economy.number,
          kind,
          fuelPrice: price.number,
          roundTrip,
          trips: trips.number ?? 1,
          extras: extras.number ?? 0,
          people: people.number ?? 1,
        })
      : undefined;
  const riders = people.number ?? 1;
  const count = trips.number ?? 1;
  /** Writes an amount of fuel in the unit it is sold in. */
  const fuel = (value: number): string =>
    `${formatNumber(roundTo(value))} ${units.fuel}${units.fuel === "kg" || units.fuel === "kWh" || value === 1 ? "" : "s"}`;
  const rows = answer && [
    { label: "Fuel cost", value: exact(answer.fuelCost) },
    ...(answer.extras > 0
      ? [{ label: "Tolls and parking", value: exact(answer.extras) }]
      : []),
    { label: "Fuel needed", value: fuel(answer.fuel) },
    {
      label: "Distance",
      value: `${formatNumber(answer.distance)} ${units.distance}`,
    },
    { label: `Cost per ${each}`, value: exact(answer.perDistance) },
    ...(riders > 1
      ? [
          {
            label: `Each of ${riders} people`,
            value: exact(answer.perPerson),
            strong: true,
          },
        ]
      : []),
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="fuel-economy" label="Mileage is in">
              <Select
                id="fuel-economy"
                value={kind}
                onChange={(event) => setKind(event.target.value as Economy)}
                className="h-10 w-full"
              >
                {ECONOMIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <NumberField
              label="Mileage"
              hint="Real-world figure, not the brochure's"
              {...economy.props}
            />
            <NumberField
              label="Distance one way"
              suffix={units.distance}
              {...distance.props}
            />
            <NumberField
              label={`Price per ${units.fuel}`}
              prefix={symbol}
              hint="Today's price where you fill up"
              {...price.props}
            />
            <NumberField
              label="Tolls and parking per trip"
              prefix={symbol}
              {...extras.props}
            />
            <NumberField label="People sharing" {...people.props} />
            <NumberField
              label="Number of trips"
              hint="22 for a month of office days"
              {...trips.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="Count the way back too"
              checked={roundTrip}
              onChange={(event) => setRoundTrip(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        answer && rows ? (
          <>
            <ResultHero
              label={count > 1 ? `Cost of ${count} trips` : "Trip cost"}
              value={exact(answer.total)}
              note={`${roundTrip ? "There and back" : "One way"}${answer.extras > 0 ? ", with tolls and parking" : ""}`}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Total: ${exact(answer.total)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the distance, mileage and price</ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={[
              {
                label: "Total distance",
                sum: [
                  `${distance.number} ${units.distance}`,
                  ...(roundTrip ? ["2 ways"] : []),
                  ...(count > 1 ? [`${count} trips`] : []),
                ].join(" × "),
                result: `${formatNumber(answer.distance)} ${units.distance}`,
              },
              {
                label: "Fuel needed",
                sum:
                  kind === "l/100km"
                    ? `${formatNumber(answer.distance)} × ${economy.number} ÷ 100`
                    : `${formatNumber(answer.distance)} ÷ ${economy.number}${kind === "mpg-uk" ? " × 4.546 litres" : ""}`,
                result: fuel(answer.fuel),
              },
              {
                label: "Fuel cost",
                sum: `${fuel(answer.fuel)} × ${exact(price.number ?? 0)}`,
                result: exact(answer.fuelCost),
              },
              ...(answer.extras > 0
                ? [
                    {
                      label: "Add tolls and parking",
                      sum: `${exact(answer.fuelCost)} + ${exact(answer.extras)}`,
                      result: exact(answer.total),
                    },
                  ]
                : []),
              ...(riders > 1
                ? [
                    {
                      label: "Divide by the people",
                      sum: `${exact(answer.total)} ÷ ${riders}`,
                      result: exact(answer.perPerson),
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default FuelCostCalculator;
