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
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber } from "@/lib/money";

import { AddRow, RowCard, useRows } from "../_kit/rows";
import { splitByOrder, splitEqually } from "./logic";

const MODES = [
  { value: "equal", label: "Split equally" },
  { value: "order", label: "By what each had" },
] as const;

const ROUNDING = [
  { value: "0", label: "Exact" },
  { value: "1", label: "Up to the next 1" },
  { value: "5", label: "Up to the next 5" },
  { value: "10", label: "Up to the next 10" },
] as const;

const AMOUNT = { exclusiveMin: true, max: 1e10 };

type Diner = { name: string; own: string };

/** Splits a restaurant bill equally or by order, with tax and tip shared fairly. */
const SplitBillCalculator = () => {
  const { currency, setCurrency, abroad, symbol, exact } = useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("equal");
  const [rounding, setRounding] = useState("0");
  const { figure, clear } = useFigures(
    {
      bill: abroad ? "126" : "2,415",
      tax: abroad ? "9" : "115",
      tip: abroad ? "15" : "0",
      people: "4",
      shared: abroad ? "36" : "900",
    },
    { tax: "0", tip: "0", shared: "0" },
  );
  const diners = useRows<Diner>(
    [
      { name: "Asha", own: abroad ? "34" : "650" },
      { name: "Ravi", own: abroad ? "27" : "420" },
      { name: "Meera", own: abroad ? "20" : "330" },
    ],
    { name: "", own: "" },
    20,
  );
  const bill = figure("bill", AMOUNT);
  const tax = figure("tax", { max: bill.number ?? 1e10 });
  const tip = figure("tip", { max: 100 });
  const people = figure("people", { min: 1, max: 100, integer: true });
  const shared = figure("shared", { max: 1e10 });
  const own = diners.rows.map((row) => readNumber(row.own, { max: 1e10 }));

  const equal =
    mode === "equal" &&
    bill.number !== undefined &&
    people.number !== undefined &&
    !tax.error &&
    !tip.error
      ? splitEqually(
          bill.number,
          tax.number ?? 0,
          tip.number ?? 0,
          people.number,
          Number(rounding),
        )
      : undefined;
  const order =
    mode === "order" &&
    bill.number !== undefined &&
    !tax.error &&
    !tip.error &&
    !shared.error &&
    own.every(({ error }) => !error)
      ? splitByOrder(
          own.map(({ value }) => value ?? 0),
          shared.number ?? 0,
          bill.number,
          tip.number ?? 0,
          tax.number ?? 0,
        )
      : undefined;
  const byOrder = order && order.subtotal > 0 ? order : undefined;
  const answer = equal ?? byOrder;
  /** Names a diner, falling back to their place in the list. */
  const nameOf = (index: number): string =>
    diners.rows[index].name.trim() || `Person ${index + 1}`;
  const [most, least] = equal
    ? [equal.shares[0], equal.shares[equal.shares.length - 1]]
    : [0, 0];

  const payMore = equal?.shares.filter((share) => share === most).length;
  const oddOnes =
    most > least &&
    (payMore === 1
      ? `1 person pays ${exact(most)} so it adds up`
      : `${payMore} people pay ${exact(most)} so it adds up`);
  /** The tip, worked out on the amount before tax. */
  const tipSteps =
    answer && answer.tip > 0
      ? [
          {
            label: "Tip on the bill before tax",
            sum: `(${exact(bill.number ?? 0)} − ${exact(tax.number ?? 0)}) × ${tip.number}%`,
            result: exact(answer.tip),
          },
        ]
      : [];

  const totals = answer && [
    { label: "Bill", value: exact(bill.number ?? 0) },
    ...(answer.tip > 0 ? [{ label: "Tip", value: exact(answer.tip) }] : []),
    ...(equal && equal.extra > 0.004
      ? [{ label: "Extra from rounding up", value: exact(equal.extra) }]
      : []),
    {
      label: "Total collected",
      value: exact(answer.total + (equal?.extra ?? 0)),
      strong: true,
    },
  ];
  const lines = byOrder
    ? byOrder.shares.map((share, index) => ({
        label: nameOf(index),
        value: exact(share),
        strong: true,
      }))
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="How to split"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Total on the bill"
              prefix={symbol}
              hint="With tax and service charge, after any discount"
              {...bill.props}
            />
            <NumberField
              label="Tip"
              suffix="%"
              hint="0 if service is already on the bill"
              {...tip.props}
            />
            <NumberField
              label="Tax in the bill"
              prefix={symbol}
              hint="Left out when working out the tip"
              {...tax.props}
            />
            {mode === "equal" ? (
              <>
                <NumberField label="People" {...people.props} />
                <Field id="split-rounding" label="Round each share">
                  <Select
                    id="split-rounding"
                    value={rounding}
                    onChange={(event) => setRounding(event.target.value)}
                    className="h-10 w-full"
                  >
                    {ROUNDING.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </>
            ) : (
              <NumberField
                label="Dishes everyone shared"
                prefix={symbol}
                hint="Menu prices, split equally"
                {...shared.props}
              />
            )}
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          {mode === "order" && (
            <div className="space-y-3">
              <p className="text-sm font-medium">
                What each person had, at menu prices
              </p>
              <ul className="space-y-3">
                {diners.rows.map((row, index) => (
                  <RowCard
                    key={row.id}
                    title={nameOf(index)}
                    onRemove={
                      diners.rows.length > 1
                        ? () => diners.remove(row.id)
                        : undefined
                    }
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <TextField
                        label="Name"
                        value={row.name}
                        maxLength={40}
                        onChange={(name) => diners.change(row.id, { name })}
                      />
                      <NumberField
                        label="Their own items"
                        prefix={symbol}
                        value={row.own}
                        error={own[index].error}
                        onChange={(value) =>
                          diners.change(row.id, { own: value })
                        }
                      />
                    </div>
                  </RowCard>
                ))}
              </ul>
              <AddRow disabled={diners.full} onClick={() => diners.add()}>
                Add a person
              </AddRow>
            </div>
          )}
          <FigureActions
            onClear={() => {
              clear();
              diners.clear(2);
            }}
          />
        </>
      }
      results={
        answer && totals ? (
          <>
            {equal ? (
              <ResultHero
                label="Each person pays"
                value={exact(least)}
                note={oddOnes}
              />
            ) : (
              <ResultHero
                label="Total to collect"
                value={exact(answer.total)}
                note={`From ${lines.length} ${lines.length === 1 ? "person" : "people"}`}
              />
            )}
            <ResultRows rows={equal ? totals : lines} />
            <CopyButton
              value={(equal
                ? [
                    `Each person pays: ${exact(least)}`,
                    ...(oddOnes ? [oddOnes] : []),
                    ...totals.map(({ label, value }) => `${label}: ${value}`),
                  ]
                : [
                    ...lines.map(({ label, value }) => `${label}: ${value}`),
                    `Total: ${exact(answer.total)}`,
                  ]
              ).join("\n")}
              label={equal ? "Copy results" : "Copy for the group"}
            />
          </>
        ) : (
          <ResultEmpty>
            {mode === "equal"
              ? "Enter the bill and the number of people"
              : "Enter the bill and what each person had"}
          </ResultEmpty>
        )
      }
      working={
        equal ? (
          <Working
            steps={[
              ...tipSteps,
              {
                label: "Divide by the people",
                sum: `${exact(equal.total)} ÷ ${people.number}`,
                result: exact(equal.total / (people.number ?? 1)),
              },
              ...(equal.extra > 0.004
                ? [
                    {
                      label: "Round up",
                      sum: `${exact(equal.total / (people.number ?? 1))}, up to the next ${rounding}`,
                      result: exact(least),
                    },
                  ]
                : []),
            ]}
          />
        ) : (
          byOrder && (
            <Working
              steps={[
                {
                  label: "Add up the menu prices",
                  sum: "Everyone's own items + shared dishes",
                  result: exact(byOrder.subtotal),
                },
                ...tipSteps,
                {
                  label: "What each 1 on the menu came to",
                  sum: `${exact(byOrder.total)} ÷ ${exact(byOrder.subtotal)}`,
                  result: formatNumber(byOrder.factor, 4),
                },
                ...byOrder.had.map((had, index) => ({
                  label: `${index + 1}. ${nameOf(index)}`,
                  sum: `${exact(had)} × ${formatNumber(byOrder.factor, 4)}`,
                  result: exact(byOrder.shares[index]),
                })),
              ]}
            />
          )
        )
      }
    />
  );
};

export default SplitBillCalculator;
