"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import type { CurrencyCode } from "@/lib/home-currency";
import { formatMoney, formatPercent, readNumber, roundTo } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import { DESTINATIONS, landImport, US_FEES, type DutyBase } from "./logic";

/** Products in one shipment. */
const MAX_ROWS = 20;

/** Where goods most likely go for a currency. */
const HOME_DESTINATION: Partial<Record<CurrencyCode, string>> = {
  USD: "us",
  GBP: "uk",
  EUR: "eu",
  CAD: "ca",
  AUD: "au",
};

const US_FEE_OPTIONS = [
  { value: "sea", label: "Goods come by sea" },
  { value: "air", label: "Goods come by air or land" },
  { value: "none", label: "Leave the fees out" },
] as const;

const BASE_OPTIONS = [
  { value: "delivered", label: "Goods, freight and insurance" },
  { value: "goods", label: "Goods only" },
] as const;

const EXAMPLE = [{ quantity: "500", price: "8", duty: "6" }];
const BLANK = { quantity: "", price: "", duty: "" };

/** Reads the fields of one product, with a message for each one that can't be used. */
const readRow = (row: typeof BLANK) => ({
  quantity: readNumber(row.quantity, { exclusiveMin: true }),
  price: readNumber(row.price),
  duty: readNumber(row.duty, { max: 1000 }),
});

/** Works out what imported goods cost after freight, duty, tax and fees, in all and for each piece. */
const LandedCostCalculator = () => {
  const { currency, setCurrency, home, symbol, exact } = useCurrency();
  const [picked, setPicked] = useState<string>();
  const destination =
    DESTINATIONS.find(
      ({ value }) => value === (picked ?? HOME_DESTINATION[home] ?? "other"),
    ) ?? DESTINATIONS[0];
  const [base, setBase] = useState<DutyBase>("delivered");
  const [fees, setFees] = useState<"none" | "air" | "sea">("sea");
  const [reclaim, setReclaim] = useState(true);
  const { rows, full, change, add, remove, clear } = useRows(
    EXAMPLE,
    BLANK,
    MAX_ROWS,
  );
  const other = destination.value === "other";
  const us = destination.value === "us";
  const taxed = destination.taxName !== "";
  const figures = useFigures(
    {
      freight: "600",
      insurance: "40",
      local: "250",
      exchange: "1",
    },
    { exchange: "1" },
  );
  const freight = figures.figure("freight");
  const insurance = figures.figure("insurance");
  const local = figures.figure("local");
  const exchange = figures.figure("exchange", { exclusiveMin: true });
  // Kept for each destination, so that a rate typed for one country never ends up in another.
  const [rates, setRates] = useState<Readonly<Record<string, string>>>({});
  const rateText = rates[destination.value] ?? destination.taxRate;
  const rate = readNumber(rateText, { max: 100 });

  const read = rows.map(readRow);
  const products = read.flatMap(({ quantity, price, duty }) =>
    quantity.value === undefined || price.value === undefined || duty.error
      ? []
      : [
          {
            quantity: quantity.value,
            price: price.value,
            dutyRate: duty.value ?? 0,
          },
        ],
  );
  const dutyBase = other ? base : destination.dutyBase;
  const result =
    products.length === rows.length &&
    products.some(({ price }) => price > 0) &&
    !freight.error &&
    !insurance.error &&
    !local.error &&
    exchange.number !== undefined &&
    !rate.error
      ? landImport({
          products,
          exchange: exchange.number,
          freight: freight.number ?? 0,
          insurance: insurance.number ?? 0,
          local: local.number ?? 0,
          dutyBase,
          taxRate: taxed ? (rate.value ?? 0) : 0,
          taxOnFreight: destination.taxOnFreight,
          taxOnLocal: destination.taxOnLocal,
          reclaimTax: taxed && reclaim,
          // The limits of the fees are in dollars, so other currencies go without them.
          usFees: us && currency === "USD" ? fees : "none",
        })
      : undefined;
  const single = products.length === 1;
  const carriage = (freight.number ?? 0) + (insurance.number ?? 0);

  const lines = result
    ? [
        { label: "Goods", value: exact(result.goods) },
        { label: "Freight and insurance", value: exact(carriage) },
        { label: "Customs duty", value: exact(result.duty) },
        ...(result.processing > 0
          ? [
              {
                label: "US merchandise processing fee",
                value: exact(result.processing),
              },
            ]
          : []),
        ...(result.harbor > 0
          ? [{ label: "US harbor fee", value: exact(result.harbor) }]
          : []),
        ...(taxed && !reclaim
          ? [{ label: destination.taxName, value: exact(result.tax) }]
          : []),
        { label: "Broker and delivery", value: exact(local.number ?? 0) },
        {
          label: "Landed cost",
          value: exact(result.landed),
          strong: true,
        },
        ...(taxed && reclaim && result.tax > 0
          ? [
              {
                label: `${destination.taxName} to claim back`,
                value: exact(result.tax),
              },
              { label: "Money needed at first", value: exact(result.cash) },
            ]
          : []),
      ]
    : [];
  const checks: Check[] = [
    ...(result && products.some(({ dutyRate }) => dutyRate === 0)
      ? [
          {
            level: "advice",
            text: "A product has 0% duty. That is right for some goods and trade agreements, but look up its HS code to be sure.",
          } as const,
        ]
      : []),
    ...(taxed && rate.value === undefined && !rate.error
      ? [
          {
            level: "missing",
            text: `Add the rate of ${destination.taxName === "Import VAT" ? "import VAT" : "import tax"}${destination.value === "eu" ? ". It runs from 17% in Luxembourg to 27% in Hungary" : ""}.`,
          } as const,
        ]
      : []),
    ...(us && currency !== "USD"
      ? [
          {
            level: "missing",
            text: "US customs fees are left out, because they are set in dollars. Choose US dollars to add them.",
          } as const,
        ]
      : []),
    ...(us
      ? [
          {
            level: "advice",
            text: "Many goods carry extra US tariffs on top of the normal rate, by country of origin. Add them to the duty rate.",
          } as const,
        ]
      : []),
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Goods go to"
              value={destination.value}
              onChange={setPicked}
              options={DESTINATIONS}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <p className="text-sm text-muted">{destination.hint}</p>
          <ul className="space-y-3">
            {rows.map((row, index) => (
              <RowCard
                key={row.id}
                title={`Product ${index + 1}`}
                onRemove={rows.length > 1 ? () => remove(row.id) : undefined}
              >
                <div className="grid grid-cols-3 gap-3">
                  <NumberField
                    label="Quantity"
                    value={row.quantity}
                    onChange={(quantity) => change(row.id, { quantity })}
                    error={read[index].quantity.error}
                  />
                  <NumberField
                    label="Price each"
                    value={row.price}
                    onChange={(price) => change(row.id, { price })}
                    error={read[index].price.error}
                  />
                  <NumberField
                    label="Duty"
                    suffix="%"
                    value={row.duty}
                    onChange={(duty) => change(row.id, { duty })}
                    error={read[index].duty.error}
                  />
                </div>
              </RowCard>
            ))}
          </ul>
          <AddRow disabled={full} onClick={() => add()}>
            Add product
          </AddRow>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="International freight"
              prefix={symbol}
              {...freight.props}
            />
            <NumberField
              label="Insurance"
              prefix={symbol}
              {...insurance.props}
            />
            <NumberField
              label="Broker, port and local delivery"
              prefix={symbol}
              {...local.props}
            />
            <NumberField
              label="Exchange rate for the prices"
              hint={`${currency} for 1 of your supplier’s currency. Keep 1 if they are the same`}
              {...exchange.props}
            />
            {taxed && (
              <NumberField
                label={destination.taxName}
                suffix="%"
                value={rateText}
                onChange={(value) =>
                  setRates({ ...rates, [destination.value]: value })
                }
                error={rate.error}
              />
            )}
            {other && (
              <SelectField
                label="Duty is worked out on"
                value={base}
                onChange={(value) => setBase(value as DutyBase)}
                options={BASE_OPTIONS}
              />
            )}
            {us && currency === "USD" && (
              <SelectField
                label="US customs fees"
                value={fees}
                onChange={(value) => setFees(value as typeof fees)}
                options={US_FEE_OPTIONS}
                hint="For a formal entry"
              />
            )}
          </div>
          <FigureActions
            onClear={() => {
              clear();
              figures.clear();
            }}
          >
            {taxed && (
              <Checkbox
                label={`My business claims the ${destination.taxName === "GST" ? "GST" : destination.taxName === "Import VAT" ? "VAT" : "tax"} back`}
                checked={reclaim}
                onChange={(event) => setReclaim(event.target.checked)}
              />
            )}
          </FigureActions>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={single ? "Landed cost of one piece" : "Landed cost"}
              value={exact(
                single ? roundTo(result.products[0].each) : result.landed,
              )}
              note={
                result.goods > 0 &&
                `${formatPercent((result.landed / result.goods - 1) * 100, 1)} more than the price of the goods`
              }
            />
            <ResultRows rows={lines} />
            <CheckList title="Before you rely on it" checks={checks} />
            <CopyButton
              value={lines
                .map(({ label, value }) => `${label}: ${value}`)
                .join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter a quantity and price for each product</ResultEmpty>
        )
      }
      working={
        result && (
          <div className="space-y-5">
            <Working
              steps={[
                {
                  label: `Value for duty: ${dutyBase === "goods" ? "the goods alone" : "goods, freight and insurance"}`,
                  sum:
                    dutyBase === "goods"
                      ? exact(result.goods)
                      : `${exact(result.goods)} + ${exact(carriage)}`,
                  result: exact(result.dutyValue),
                },
                {
                  label: "Customs duty",
                  sum: single
                    ? `${exact(result.dutyValue)} × ${formatPercent(products[0].dutyRate)}`
                    : "Each product at its own rate",
                  result: exact(result.duty),
                },
                ...(result.processing > 0
                  ? [
                      {
                        label: `Processing fee, ${formatMoney(US_FEES.processingMin, "USD")} to ${formatMoney(US_FEES.processingMax, "USD")}`,
                        sum: `${exact(result.goods)} × ${US_FEES.processingRate}%`,
                        result: exact(result.processing),
                      },
                    ]
                  : []),
                ...(result.tax > 0
                  ? [
                      {
                        label: `${destination.taxName} on ${destination.taxOnLocal ? "goods, freight, insurance, duty and local costs" : destination.taxOnFreight ? "goods, freight, insurance and duty" : "goods and duty"}`,
                        sum: `${exact(result.taxValue)} × ${formatPercent(rate.value ?? 0)}`,
                        result: exact(result.tax),
                      },
                    ]
                  : []),
              ]}
            />
            <FigureTable
              caption="Cost by product"
              head={["Product", "Goods", "Duty", "Landed", "Each"]}
              rows={result.products.map((product, index) => [
                `Product ${index + 1}`,
                exact(product.goods),
                exact(product.duty),
                exact(product.landed),
                exact(roundTo(product.each)),
              ])}
              note="Freight, fees and other shared costs are split by the value of the goods."
            />
          </div>
        )
      }
    />
  );
};

export default LandedCostCalculator;
