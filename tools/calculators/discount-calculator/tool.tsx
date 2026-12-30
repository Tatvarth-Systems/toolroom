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
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatPercent, readNumber } from "@/lib/money";

import { AddRow, RowCard, useRows } from "../_kit/rows";
import { applyOffers, type Offer, type OfferKind } from "./logic";

const MODES = [
  { value: "price", label: "Find final price" },
  { value: "percent", label: "Find % off" },
] as const;

const KINDS: readonly { value: OfferKind; label: string }[] = [
  { value: "percent", label: "% off" },
  { value: "amount", label: "Amount off" },
];

const PRICE = { exclusiveMin: true, max: 1e12 };

type OfferRow = { kind: OfferKind; value: string; cap: string };
const BLANK: OfferRow = { kind: "percent", value: "", cap: "" };

/** Reads one typed offer; blank ones are left out of the sum. */
const readOffer = ({ kind, value, cap }: OfferRow) => {
  const amount = readNumber(value, { max: kind === "percent" ? 100 : 1e12 });
  const limit = kind === "percent" ? readNumber(cap, { max: 1e12 }) : {};
  const offer: Offer | undefined =
    amount.value === undefined
      ? undefined
      : { kind, value: amount.value, cap: limit.value };
  return { offer, error: amount.error, capError: limit.error };
};

/** Discount calculator that stacks offers in order, or finds the discount between two prices. */
const DiscountCalculator = () => {
  const { currency, setCurrency, abroad, symbol, exact } = useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("price");
  const { figure, clear } = useFigures(
    {
      price: abroad ? "120" : "2,999",
      sale: abroad ? "72" : "1,799",
      tax: "0",
    },
    { tax: "0" },
  );
  const offers = useRows<OfferRow>(
    [
      { kind: "percent", value: "40", cap: "" },
      { kind: "percent", value: "10", cap: abroad ? "10" : "150" },
    ],
    BLANK,
    5,
  );
  const price = figure("price", PRICE);
  const sale = figure("sale", { max: price.number ?? 1e12 });
  const tax = figure("tax", { max: 100 });

  const read = offers.rows.map(readOffer);
  const broken = read.some(({ error, capError }) => error || capError);
  const answer =
    mode === "price"
      ? price.number !== undefined && !broken && !tax.error
        ? applyOffers(
            price.number,
            read.flatMap(({ offer }) => (offer ? [offer] : [])),
            tax.number,
          )
        : undefined
      : price.number !== undefined && sale.number !== undefined
        ? applyOffers(price.number, [
            { kind: "amount", value: price.number - sale.number },
          ])
        : undefined;
  const taxed = mode === "price" && answer !== undefined && answer.tax > 0;

  const hero =
    answer &&
    (mode === "price"
      ? {
          label: taxed ? "You pay, with tax" : "You pay",
          value: exact(answer.total),
          note: `You save ${exact(answer.saved)}`,
        }
      : {
          label: "Discount",
          value: formatPercent(answer.percentOff),
          note: `You save ${exact(answer.saved)}`,
        });
  const rows = answer && [
    {
      label: "Original price",
      value: exact(answer.steps[0]?.before ?? answer.price),
    },
    { label: "You save", value: exact(answer.saved) },
    ...(mode === "price"
      ? [
          {
            label: "Real discount, all offers together",
            value: formatPercent(answer.percentOff),
            strong: true,
          },
        ]
      : []),
    ...(taxed
      ? [
          { label: "Price before tax", value: exact(answer.price) },
          { label: "Tax", value: exact(answer.tax) },
        ]
      : []),
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What do you want to find?"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Original price (MRP)"
              prefix={symbol}
              {...price.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
            {mode === "percent" && (
              <NumberField label="Sale price" prefix={symbol} {...sale.props} />
            )}
          </div>
          {mode === "price" && (
            <>
              <div className="space-y-3">
                <p className="text-sm font-medium">
                  Offers, in the order they apply
                </p>
                <ul className="space-y-3">
                  {offers.rows.map((row, index) => (
                    <RowCard
                      key={row.id}
                      title={`Offer ${index + 1}`}
                      onRemove={
                        offers.rows.length > 1
                          ? () => offers.remove(row.id)
                          : undefined
                      }
                    >
                      <div className="space-y-3">
                        <SegmentedControl
                          label={`Offer ${index + 1} type`}
                          options={KINDS}
                          value={row.kind}
                          onChange={(kind) => offers.change(row.id, { kind })}
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <NumberField
                            label="Discount"
                            prefix={row.kind === "amount" ? symbol : undefined}
                            suffix={row.kind === "percent" ? "%" : undefined}
                            value={row.value}
                            error={read[index].error}
                            onChange={(value) =>
                              offers.change(row.id, { value })
                            }
                          />
                          {row.kind === "percent" && (
                            <NumberField
                              label="Up to"
                              prefix={symbol}
                              placeholder="No limit"
                              value={row.cap}
                              error={read[index].capError}
                              onChange={(cap) => offers.change(row.id, { cap })}
                            />
                          )}
                        </div>
                      </div>
                    </RowCard>
                  ))}
                </ul>
                <AddRow disabled={offers.full} onClick={() => offers.add()}>
                  Add an offer
                </AddRow>
              </div>
              <NumberField
                label="Tax added at the till"
                suffix="%"
                hint="0 if the price already includes tax, as an Indian MRP does"
                className="sm:max-w-60"
                {...tax.props}
              />
            </>
          )}
          <FigureActions
            onClear={() => {
              clear();
              offers.clear();
            }}
          />
        </>
      }
      results={
        answer && hero && rows ? (
          <>
            <ResultHero {...hero} />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `${hero.label}: ${hero.value}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter a price to see the answer</ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={
              mode === "price"
                ? [
                    ...answer.steps.map((step, index) => ({
                      label: `Offer ${index + 1}${step.capped ? ", held at its limit" : ""}`,
                      sum:
                        step.offer.kind === "percent" && !step.capped
                          ? `${exact(step.before)} − ${step.offer.value}% (${exact(step.off)})`
                          : `${exact(step.before)} − ${exact(step.off)}`,
                      result: exact(step.after),
                    })),
                    ...(taxed
                      ? [
                          {
                            label: "Add tax",
                            sum: `${exact(answer.price)} + ${tax.number}%`,
                            result: exact(answer.total),
                          },
                        ]
                      : []),
                  ]
                : [
                    {
                      label: "Money off",
                      sum: `${exact(answer.steps[0].before)} − ${exact(answer.price)}`,
                      result: exact(answer.saved),
                    },
                    {
                      label: "As a share of the original price",
                      sum: `${exact(answer.saved)} ÷ ${exact(answer.steps[0].before)} × 100`,
                      result: formatPercent(answer.percentOff),
                    },
                  ]
            }
          />
        )
      }
    />
  );
};

export default DiscountCalculator;
