"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber, roundTo } from "@/lib/money";

import { AddRow, RowCard, useRows } from "../_kit/rows";
import { checkSlabs, slabBill, unitsUsed, type SlabMethod } from "./logic";

const MODES = [
  { value: "appliances", label: "My appliances" },
  { value: "bill", label: "My monthly bill" },
] as const;

const METHODS: readonly { value: SlabMethod; label: string }[] = [
  { value: "each", label: "Each slab at its own rate" },
  { value: "top", label: "All units at the top rate" },
];

type ApplianceRow = {
  name: string;
  watts: string;
  hours: string;
  quantity: string;
};
type SlabRow = { upTo: string; rate: string };

/** Writes a number of electricity units. */
const units = (value: number): string =>
  `${formatNumber(roundTo(value, 1), 1)} units`;

/** Electricity calculator for the running cost of appliances or a bill with slab rates. */
const ElectricityCostCalculator = () => {
  const { currency, setCurrency, abroad, symbol, exact } = useCurrency();
  const [mode, setMode] =
    useState<(typeof MODES)[number]["value"]>("appliances");
  const [method, setMethod] = useState<SlabMethod>("each");
  const { figure, clear } = useFigures(
    {
      rate: abroad ? "0.18" : "8",
      days: "30",
      used: abroad ? "600" : "260",
      fixed: abroad ? "12" : "100",
      tax: "5",
    },
    { days: "30", fixed: "0", tax: "0" },
  );
  const appliances = useRows<ApplianceRow>(
    [
      { name: "Air conditioner", watts: "1500", hours: "6", quantity: "1" },
      { name: "Ceiling fan", watts: "75", hours: "14", quantity: "3" },
      { name: "LED bulb", watts: "9", hours: "6", quantity: "8" },
    ],
    { name: "", watts: "", hours: "", quantity: "1" },
    20,
  );
  const slabs = useRows<SlabRow>(
    [
      { upTo: abroad ? "500" : "100", rate: abroad ? "0.15" : "4" },
      { upTo: abroad ? "1000" : "300", rate: abroad ? "0.18" : "6" },
      { upTo: "", rate: abroad ? "0.22" : "8" },
    ],
    { upTo: "", rate: "" },
    10,
  );
  const rate = figure("rate", { max: 1e6 });
  const days = figure("days", { min: 1, max: 366, integer: true });
  const used = figure("used", { max: 1e7 });
  const fixed = figure("fixed", { max: 1e9 });
  const tax = figure("tax", { max: 100 });

  const readAppliances = appliances.rows.map((row, index) => {
    const watts = readNumber(row.watts, { max: 1e6 });
    const hours = readNumber(row.hours, { max: 24 });
    const quantity = readNumber(row.quantity, { max: 1000, integer: true });
    return {
      name: row.name.trim() || `Appliance ${index + 1}`,
      watts,
      hours,
      quantity,
      used:
        watts.value !== undefined &&
        hours.value !== undefined &&
        quantity.value !== undefined
          ? unitsUsed(
              {
                watts: watts.value,
                hours: hours.value,
                quantity: quantity.value,
              },
              days.number ?? 30,
            )
          : undefined,
    };
  });
  const running =
    mode === "appliances" && rate.number !== undefined && !days.error
      ? readAppliances
          .flatMap(({ name, used: amount }) =>
            amount === undefined ? [] : [{ name, used: amount }],
          )
          .sort((a, b) => b.used - a.used)
      : [];
  const totalUsed = running.reduce((sum, item) => sum + item.used, 0);
  const unitRate = rate.number ?? 0;
  /** Writes a price per unit in full, since many tariffs go past two decimals. */
  const rateText = (value: number): string =>
    roundTo(value) === value
      ? exact(value)
      : `${symbol}${symbol.length > 1 ? " " : ""}${formatNumber(value, 4)}`;

  const readSlabs = slabs.rows.map((row) => ({
    upTo: readNumber(row.upTo, { exclusiveMin: true, max: 1e7 }),
    rate: readNumber(row.rate, { max: 1e6 }),
  }));
  const tariff = readSlabs.flatMap(({ upTo, rate: price }) =>
    price.value === undefined ? [] : [{ upTo: upTo.value, rate: price.value }],
  );
  const slabsReady =
    tariff.length === slabs.rows.length &&
    readSlabs.every(({ upTo }) => !upTo.error);
  const slabError = slabsReady ? checkSlabs(tariff) : undefined;
  const bill =
    mode === "bill" &&
    used.number !== undefined &&
    slabsReady &&
    !slabError &&
    !fixed.error &&
    !tax.error
      ? slabBill(
          used.number,
          tariff,
          method,
          fixed.number ?? 0,
          tax.number ?? 0,
        )
      : undefined;
  const billRows = bill && [
    { label: "Energy charge", value: exact(bill.energy) },
    ...(bill.fixed > 0
      ? [{ label: "Fixed charge", value: exact(bill.fixed) }]
      : []),
    ...(bill.tax > 0
      ? [{ label: "Duty and tax", value: exact(bill.tax) }]
      : []),
    ...(used.number
      ? [
          {
            label: "Average cost per unit",
            value: exact(bill.total / used.number),
          },
        ]
      : []),
    { label: "Rate for one more unit", value: rateText(bill.nextRate) },
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What do you want to work out?"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          {mode === "appliances" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <NumberField
                  label="Price per unit (kWh)"
                  prefix={symbol}
                  hint="Use the highest slab you reach"
                  {...rate.props}
                />
                <NumberField label="Days" {...days.props} />
                <CurrencySelect value={currency} onChange={setCurrency} />
              </div>
              <div className="space-y-3">
                <ul className="space-y-3">
                  {appliances.rows.map((row, index) => (
                    <RowCard
                      key={row.id}
                      title={readAppliances[index].name}
                      onRemove={
                        appliances.rows.length > 1
                          ? () => appliances.remove(row.id)
                          : undefined
                      }
                    >
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <TextField
                          label="Name"
                          value={row.name}
                          maxLength={40}
                          onChange={(name) =>
                            appliances.change(row.id, { name })
                          }
                        />
                        <NumberField
                          label="Power"
                          suffix="W"
                          value={row.watts}
                          error={readAppliances[index].watts.error}
                          onChange={(watts) =>
                            appliances.change(row.id, { watts })
                          }
                        />
                        <NumberField
                          label="Hours a day"
                          value={row.hours}
                          error={readAppliances[index].hours.error}
                          onChange={(hours) =>
                            appliances.change(row.id, { hours })
                          }
                        />
                        <NumberField
                          label="How many"
                          value={row.quantity}
                          error={readAppliances[index].quantity.error}
                          onChange={(quantity) =>
                            appliances.change(row.id, { quantity })
                          }
                        />
                      </div>
                    </RowCard>
                  ))}
                </ul>
                <AddRow
                  disabled={appliances.full}
                  onClick={() => appliances.add()}
                >
                  Add an appliance
                </AddRow>
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField
                  label="Units used this month"
                  suffix="kWh"
                  {...used.props}
                />
                <CurrencySelect value={currency} onChange={setCurrency} />
              </div>
              <div className="space-y-3">
                <p className="text-sm font-medium">Slab rates</p>
                <p className="text-xs leading-relaxed text-muted">
                  These rates are only an example. Copy yours from your bill.
                </p>
                <ul className="space-y-3">
                  {slabs.rows.map((row, index) => (
                    <RowCard
                      key={row.id}
                      title={`Slab ${index + 1}`}
                      onRemove={
                        slabs.rows.length > 1
                          ? () => slabs.remove(row.id)
                          : undefined
                      }
                    >
                      <div className="grid grid-cols-2 gap-3">
                        <NumberField
                          label="Up to unit"
                          placeholder={
                            index === slabs.rows.length - 1
                              ? "No limit"
                              : undefined
                          }
                          value={row.upTo}
                          error={readSlabs[index].upTo.error}
                          onChange={(upTo) => slabs.change(row.id, { upTo })}
                        />
                        <NumberField
                          label="Rate per unit"
                          prefix={symbol}
                          value={row.rate}
                          error={readSlabs[index].rate.error}
                          onChange={(value) =>
                            slabs.change(row.id, { rate: value })
                          }
                        />
                      </div>
                    </RowCard>
                  ))}
                </ul>
                {slabError && (
                  <p role="alert" className="text-xs text-danger">
                    {slabError}
                  </p>
                )}
                <AddRow disabled={slabs.full} onClick={() => slabs.add()}>
                  Add a slab
                </AddRow>
              </div>
              <SegmentedControl
                label="How slabs are charged"
                options={METHODS}
                value={method}
                onChange={setMethod}
                className="grid w-full sm:inline-flex sm:w-auto"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField
                  label="Fixed charge"
                  prefix={symbol}
                  hint="Meter rent and other charges too"
                  {...fixed.props}
                />
                <NumberField
                  label="Duty and tax"
                  suffix="%"
                  hint="On the energy and fixed charges"
                  {...tax.props}
                />
              </div>
            </>
          )}
          <FigureActions
            onClear={() => {
              clear();
              if (mode === "appliances") appliances.clear();
              else slabs.clear();
            }}
          />
        </>
      }
      results={
        running.length > 0 ? (
          <>
            <ResultHero
              label={`Cost for ${days.number ?? 30} ${days.number === 1 ? "day" : "days"}`}
              value={exact(totalUsed * unitRate)}
              note={units(totalUsed)}
            />
            <ResultRows
              rows={[
                {
                  label: "Cost per day",
                  value: exact((totalUsed * unitRate) / (days.number ?? 30)),
                },
                {
                  label: "Biggest user",
                  value: running[0].name,
                  strong: true,
                },
              ]}
            />
            <CopyButton
              value={[
                `Total: ${exact(totalUsed * unitRate)} (${units(totalUsed)})`,
                ...running.map(
                  (item) => `${item.name}: ${exact(item.used * unitRate)}`,
                ),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : bill && billRows ? (
          <>
            <ResultHero
              label="Estimated bill"
              value={exact(bill.total)}
              note={`For ${units(used.number ?? 0)}`}
            />
            <ResultRows rows={billRows} />
            <CopyButton
              value={[
                `Estimated bill: ${exact(bill.total)}`,
                ...billRows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {mode === "appliances"
              ? "Enter an appliance and the price per unit"
              : "Enter the units used and your slab rates"}
          </ResultEmpty>
        )
      }
      working={
        running.length > 0 ? (
          <FigureTable
            caption="Where the money goes"
            head={["Appliance", "Units", "Cost", "Share"]}
            rows={running.map((item, index) => [
              `${index + 1}. ${item.name}`,
              formatNumber(roundTo(item.used, 1), 1),
              exact(item.used * unitRate),
              `${formatNumber(totalUsed ? (item.used / totalUsed) * 100 : 0, 0)}%`,
            ])}
            note="Units = watts × hours × how many × days ÷ 1,000"
          />
        ) : (
          bill && (
            <Working
              steps={[
                ...bill.lines.map((line) => ({
                  label:
                    method === "top"
                      ? "Every unit at the rate of the slab you reach"
                      : line.from === 0
                        ? `First ${formatNumber(line.units)} units`
                        : `Next ${formatNumber(line.units)}, from ${formatNumber(line.from)} to ${formatNumber(line.to)}`,
                  sum: `${formatNumber(line.units)} × ${rateText(line.rate)}`,
                  result: exact(line.cost),
                })),
                ...(bill.fixed > 0
                  ? [
                      {
                        label: "Add the fixed charge",
                        sum: `${exact(bill.energy)} + ${exact(bill.fixed)}`,
                        result: exact(bill.energy + bill.fixed),
                      },
                    ]
                  : []),
                ...(bill.tax > 0
                  ? [
                      {
                        label: "Add duty and tax",
                        sum: `${exact(bill.energy + bill.fixed)} + ${tax.number}%`,
                        result: exact(bill.total),
                      },
                    ]
                  : []),
              ]}
            />
          )
        )
      }
    />
  );
};

export default ElectricityCostCalculator;
