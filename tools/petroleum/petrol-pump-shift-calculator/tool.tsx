"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import {
  formatNumber as formatLocal,
  readNumber,
  formatRupees as rupees,
  type NumberRules,
} from "@/lib/money";

import { nozzleSale, totalSales, type Nozzle, type Price } from "./logic";

const MOST_NOZZLES = 24;
const PRODUCTS = [
  { value: "ms", label: "Petrol" },
  { value: "hsd", label: "Diesel" },
  { value: "premium", label: "Premium petrol" },
  { value: "premium-hsd", label: "Premium diesel" },
] as const;

type Row = {
  product: string;
  opening: string;
  closing: string;
  testing: string;
  change: string;
};

const EXAMPLE: Row[] = [
  {
    product: "ms",
    opening: "145230.4",
    closing: "146105.7",
    testing: "5",
    change: "",
  },
  {
    product: "hsd",
    opening: "88412.1",
    closing: "90231.6",
    testing: "5",
    change: "",
  },
];

const BLANK: Row = {
  product: "ms",
  opening: "",
  closing: "",
  testing: "",
  change: "",
};

const PAID = [
  { key: "cash", label: "Cash counted" },
  { key: "upi", label: "UPI" },
  { key: "card", label: "Cards and fleet cards" },
  { key: "credit", label: "Sold on credit" },
  { key: "expenses", label: "Paid out of the cash" },
] as const;

/** Reads a figure, with limits written the Indian way. */
const read = (text: string, rules: NumberRules = {}) =>
  readNumber(text, { locale: "en-IN", max: 1e9, ...rules });

/** Writes litres. */
const litres = (value: number) => `${formatLocal(value, 2, "en-IN")} L`;

/** Closes a shift at a petrol pump: litres by nozzle, money due, and cash short or over. */
const PetrolPumpShiftCalculator = () => {
  const [rows, setRows] = useState<Row[]>(EXAMPLE);
  const [prices, setPrices] = useState<Record<string, string>>({
    ms: "100.00",
    hsd: "90.00",
  });
  const [next, setNext] = useState<Record<string, string>>({});
  const [hasChange, setHasChange] = useState(false);
  const [paid, setPaid] = useState<Record<string, string>>({
    cash: "96350",
    upi: "103270",
    card: "31500",
    credit: "18800",
    expenses: "400",
  });

  /** Changes one figure of one nozzle. */
  const change = (index: number, part: Partial<Row>) =>
    setRows((current) =>
      current.map((row, at) => (at === index ? { ...row, ...part } : row)),
    );
  const used = PRODUCTS.filter(({ value }) =>
    rows.some(({ product }) => product === value),
  );
  /** Checks a nozzle and tells what is wrong with each reading. */
  const readRow = (row: Row) => {
    const opening = read(row.opening);
    const closing = read(row.closing);
    const testing = read(row.testing);
    const middle = read(row.change);
    const isBack =
      opening.value !== undefined &&
      closing.value !== undefined &&
      closing.value < opening.value;
    const isMuch =
      !isBack &&
      opening.value !== undefined &&
      closing.value !== undefined &&
      (testing.value ?? 0) > closing.value - opening.value;
    const isOut =
      hasChange &&
      middle.value !== undefined &&
      opening.value !== undefined &&
      closing.value !== undefined &&
      (middle.value < opening.value + (testing.value ?? 0) ||
        middle.value > closing.value);
    const errors = {
      opening: opening.error,
      closing: closing.error ?? (isBack ? "Below the opening" : undefined),
      testing: testing.error ?? (isMuch ? "More than was pumped" : undefined),
      change:
        middle.error ??
        (isOut ? "Must lie between opening and closing" : undefined),
    };
    const isReady =
      opening.value !== undefined &&
      closing.value !== undefined &&
      (!hasChange || middle.value !== undefined) &&
      !Object.values(errors).some(Boolean);
    const nozzle: Nozzle | undefined = isReady
      ? {
          product: row.product,
          opening: opening.value!,
          closing: closing.value!,
          testing: testing.value ?? 0,
          ...(hasChange && { change: middle.value }),
        }
      : undefined;
    return { errors, nozzle };
  };
  const checked = rows.map(readRow);
  const priced = Object.fromEntries(
    used.map(({ value }) => [
      value,
      {
        before: read(prices[value] ?? "", { exclusiveMin: true, max: 10_000 }),
        after: read(next[value] ?? "", { exclusiveMin: true, max: 10_000 }),
      },
    ]),
  );
  const hasPrices = used.every(
    ({ value }) =>
      priced[value].before.value !== undefined &&
      (!hasChange || priced[value].after.value !== undefined),
  );
  const nozzles = checked.flatMap(({ nozzle }) => (nozzle ? [nozzle] : []));
  const money = PAID.map(({ key }) => read(paid[key] ?? ""));
  const isReady =
    rows.length > 0 &&
    nozzles.length === rows.length &&
    hasPrices &&
    !money.some(({ error }) => error);
  const rates: Record<string, Price> = Object.fromEntries(
    used.map(({ value }) => [
      value,
      {
        before: priced[value].before.value ?? 0,
        ...(hasChange && { after: priced[value].after.value }),
      },
    ]),
  );
  const totals = isReady ? totalSales(nozzles, rates) : undefined;
  const collected = money.reduce((sum, { value }) => sum + (value ?? 0), 0);
  const difference = totals
    ? Math.round((collected - totals.amount) * 100) / 100
    : 0;
  const lines = totals
    ? [
        ...used.map(({ value, label }) => ({
          label,
          value: `${litres(totals.products[value].sold)}, ${rupees(totals.products[value].amount)}`,
        })),
        { label: "Sales", value: rupees(totals.amount), strong: true },
        ...PAID.map(({ label }, index) => ({
          label,
          value: rupees(money[index].value ?? 0),
        })),
        { label: "Accounted for", value: rupees(collected), strong: true },
      ]
    : [];
  const verdict =
    difference < 0 ? "Short" : difference > 0 ? "Over" : "Tallies";

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <Checkbox
              checked={hasChange}
              onChange={(event) => setHasChange(event.target.checked)}
              label="The price changed during the shift"
            />
            <section aria-label="Prices" className="space-y-3">
              <h2 className="font-sans text-sm font-semibold tracking-normal">
                Price of a litre
              </h2>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                {used.flatMap(({ value, label }) => [
                  <NumberField
                    key={value}
                    label={hasChange ? `${label}, before` : label}
                    prefix="₹"
                    value={prices[value] ?? ""}
                    error={priced[value].before.error}
                    onChange={(text) =>
                      setPrices((current) => ({ ...current, [value]: text }))
                    }
                  />,
                  ...(hasChange
                    ? [
                        <NumberField
                          key={`${value}-next`}
                          label={`${label}, after`}
                          prefix="₹"
                          value={next[value] ?? ""}
                          error={priced[value].after.error}
                          onChange={(text) =>
                            setNext((current) => ({
                              ...current,
                              [value]: text,
                            }))
                          }
                        />,
                      ]
                    : []),
                ])}
              </div>
            </section>
            <section aria-label="Nozzles" className="space-y-4">
              <h2 className="font-sans text-sm font-semibold tracking-normal">
                Meter readings
              </h2>
              {rows.map((row, index) => (
                <div
                  key={index}
                  role="group"
                  aria-label={`Nozzle ${index + 1}`}
                  className="space-y-3 rounded-card border border-border p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-sans text-sm font-medium tracking-normal">
                      Nozzle {index + 1}
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove nozzle ${index + 1}`}
                      onClick={() =>
                        setRows(rows.filter((_, at) => at !== index))
                      }
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 items-start gap-3">
                    <SelectField
                      label="Product"
                      value={row.product}
                      onChange={(product) => change(index, { product })}
                      options={PRODUCTS}
                    />
                    <NumberField
                      label="Testing, litres"
                      value={row.testing}
                      error={checked[index].errors.testing}
                      onChange={(testing) => change(index, { testing })}
                    />
                    <NumberField
                      label="Opening"
                      value={row.opening}
                      error={checked[index].errors.opening}
                      onChange={(opening) => change(index, { opening })}
                    />
                    <NumberField
                      label="Closing"
                      value={row.closing}
                      error={checked[index].errors.closing}
                      onChange={(closing) => change(index, { closing })}
                    />
                    {hasChange && (
                      <NumberField
                        label="At the price change"
                        value={row.change}
                        error={checked[index].errors.change}
                        onChange={(reading) =>
                          change(index, { change: reading })
                        }
                      />
                    )}
                  </div>
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                disabled={rows.length >= MOST_NOZZLES}
                onClick={() => setRows([...rows, BLANK])}
              >
                <Plus aria-hidden="true" />
                Add nozzle
              </Button>
            </section>
            <section aria-label="Money" className="space-y-3">
              <h2 className="font-sans text-sm font-semibold tracking-normal">
                Where the money is
              </h2>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                {PAID.map(({ key, label }, index) => (
                  <NumberField
                    key={key}
                    label={label}
                    prefix="₹"
                    value={paid[key] ?? ""}
                    error={money[index].error}
                    onChange={(text) =>
                      setPaid((current) => ({ ...current, [key]: text }))
                    }
                  />
                ))}
              </div>
            </section>
            <FigureActions
              onClear={() => {
                setRows([BLANK]);
                setPaid({});
                setNext({});
                setPrices({});
              }}
            />
          </>
        }
        results={
          totals ? (
            <>
              <ResultHero
                label={
                  difference < 0
                    ? "Short"
                    : difference > 0
                      ? "Over"
                      : "The shift tallies"
                }
                value={rupees(Math.abs(difference))}
                tone={
                  Math.abs(difference) < 0.01
                    ? "good"
                    : difference < 0
                      ? "bad"
                      : "default"
                }
              />
              <ResultRows rows={lines} />
              <CopyButton
                label="Copy the summary"
                value={[
                  ...lines.map(({ label, value }) => `${label}: ${value}`),
                  `${verdict}: ${rupees(Math.abs(difference))}`,
                ].join("\n")}
              />
            </>
          ) : (
            <ResultEmpty>
              {rows.length
                ? "Enter all prices and meter readings"
                : "Add a nozzle"}
            </ResultEmpty>
          )
        }
      />
      {totals && (
        <FigureTable
          caption="By nozzle"
          head={["Nozzle", "Product", "Sold, litres", "Amount"]}
          rows={nozzles.map((nozzle, index) => {
            const sale = nozzleSale(nozzle, rates[nozzle.product]);
            return [
              `Nozzle ${index + 1}`,
              PRODUCTS.find(({ value }) => value === nozzle.product)!.label,
              formatLocal(sale.sold, 2, "en-IN"),
              rupees(sale.amount),
            ];
          })}
          note={
            hasChange
              ? "Testing is taken off the litres before the price change."
              : "Testing is poured back into the tank, so it isn't sold."
          }
        />
      )}
    </div>
  );
};

export default PetrolPumpShiftCalculator;
