"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, formatRupees } from "@/lib/money";

import {
  convertGas,
  gasBill,
  KCAL_PER_MMBTU,
  SCM_PER_TONNE,
  UNITS,
  type GasUnit,
  type PriceBasis,
} from "./logic";

const MODES = [
  { value: "convert", label: "Convert" },
  { value: "bill", label: "Check a bill" },
] as const;

const BASES = [
  { value: "gross", label: "MMBtu, gross (GCV)" },
  { value: "net", label: "MMBtu, net (NCV)" },
  { value: "scm", label: "SCM" },
] as const;

/** Short names of the units beside a figure. */
const SHORT: Record<GasUnit, string> = {
  scm: "SCM",
  mmbtu: "MMBtu",
  kg: "kg",
  t: "t",
  scf: "scf",
  gcal: "Gcal",
  gj: "GJ",
  kwh: "kWh",
};

/** Converts natural gas between volume, heat and weight, and checks a gas bill. */
const NaturalGasConverter = () => {
  const [mode, setMode] = useState<"convert" | "bill">("convert");
  const [unit, setUnit] = useState<GasUnit>("scm");
  const [basis, setBasis] = useState<PriceBasis>("gross");
  const { figure, clear } = useFigures({
    amount: "1000",
    gross: "10000",
    density: (1000 / SCM_PER_TONNE).toFixed(3),
    scm: "12500",
    price: "1150",
    fixed: "0",
    tax: "10",
    billed: "",
  });
  const amount = figure("amount", { max: 1e12 });
  const gross = figure("gross", { min: 5000, max: 15_000 });
  const density = figure("density", { min: 0.5, max: 1.2 });
  const scm = figure("scm", { max: 1e10 });
  const price = figure("price", { exclusiveMin: true, max: 1e6 });
  const fixed = figure("fixed", { max: 1e10 });
  const tax = figure("tax", { max: 100 });
  const billed = figure("billed", { max: 1e13 });
  /** Writes an amount with fewer decimals as it grows. */
  const plain = (value: number) =>
    formatNumber(value, value >= 1000 ? 1 : value >= 1 ? 3 : 6);
  const all =
    amount.number !== undefined && gross.number && density.number
      ? convertGas(amount.number, unit, {
          gross: gross.number,
          density: density.number,
        })
      : undefined;
  const bill =
    scm.number !== undefined &&
    gross.number &&
    price.number &&
    !fixed.error &&
    !tax.error
      ? gasBill({
          scm: scm.number,
          gross: gross.number,
          price: price.number,
          basis,
          fixed: fixed.number ?? 0,
          tax: tax.number ?? 0,
        })
      : undefined;
  const gap =
    bill && billed.number !== undefined
      ? billed.number - bill.total
      : undefined;
  const priceUnit = basis === "scm" ? "SCM" : "MMBtu";

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to do"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            {mode === "convert" ? (
              <>
                <NumberField label="Amount" {...amount.props} />
                <SelectField
                  label="Unit"
                  value={unit}
                  onChange={(value) => setUnit(value as GasUnit)}
                  options={UNITS}
                />
              </>
            ) : (
              <NumberField
                label="Gas used"
                suffix="SCM"
                hint="Corrected volume, as billed"
                {...scm.props}
              />
            )}
            <NumberField
              label="Gross calorific value"
              suffix="kcal/SCM"
              hint="On the bill or the gas report"
              {...gross.props}
            />
            {mode === "convert" ? (
              <NumberField
                label="Weight of 1 SCM"
                suffix="kg"
                hint="For kg and tonnes only"
                {...density.props}
              />
            ) : (
              <>
                <SelectField
                  label="Price is for one"
                  value={basis}
                  onChange={(value) => setBasis(value as PriceBasis)}
                  options={BASES}
                />
                <NumberField
                  label="Price"
                  prefix="₹"
                  suffix={`/ ${priceUnit}`}
                  {...price.props}
                />
                <NumberField
                  label="Fixed charges (optional)"
                  prefix="₹"
                  hint="Before tax"
                  {...fixed.props}
                />
                <NumberField
                  label="VAT or other tax"
                  suffix="%"
                  hint="Differs by state"
                  {...tax.props}
                />
                <NumberField
                  label="Total on the bill (optional)"
                  prefix="₹"
                  {...billed.props}
                />
              </>
            )}
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        mode === "convert" ? (
          all ? (
            <>
              <ResultHero
                label={unit === "mmbtu" ? "In SCM" : "In MMBtu, gross"}
                value={
                  unit === "mmbtu"
                    ? `${plain(all.scm)} SCM`
                    : `${plain(all.mmbtu)} MMBtu`
                }
                note={`1 MMBtu = ${formatNumber(KCAL_PER_MMBTU / gross.number!, 2)} SCM of this gas`}
              />
              <ResultRows
                rows={[
                  ...UNITS.map(({ value, label }) => ({
                    label,
                    value: `${plain(all[value])} ${SHORT[value]}`,
                  })),
                  {
                    label: "If used every day, in a year",
                    value: `${formatNumber((all.t * 365) / 1e6, 4)} million t`,
                  },
                ]}
              />
              <p className="text-xs leading-relaxed text-muted">
                Heat is counted by the gross calorific value.
              </p>
            </>
          ) : (
            <ResultEmpty>Enter an amount and the calorific value</ResultEmpty>
          )
        ) : bill ? (
          <>
            <ResultHero
              label="The bill should be"
              value={formatRupees(bill.total)}
            />
            <ResultRows
              rows={[
                ...(basis === "scm"
                  ? []
                  : [
                      {
                        label: "Billed heat",
                        value: `${formatNumber(bill.quantity, 3)} MMBtu`,
                      },
                    ]),
                { label: "Gas", value: formatRupees(bill.gas) },
                {
                  label: "Fixed charges",
                  value: formatRupees(fixed.number ?? 0),
                },
                { label: "Tax", value: formatRupees(bill.taxed) },
                {
                  label: "Cost of 1 SCM, all included",
                  value: scm.number
                    ? formatRupees(bill.total / scm.number)
                    : "–",
                  strong: true,
                },
              ]}
            />
            <CheckList
              checks={
                gap === undefined
                  ? []
                  : Math.abs(gap) <= Math.max(1, bill.total * 0.001)
                    ? [
                        {
                          level: "good",
                          text: "The total on the bill agrees within 0.1%.",
                        },
                      ]
                    : [
                        {
                          level: "missing",
                          text: `The bill is ${formatRupees(Math.abs(gap))} ${gap > 0 ? "higher" : "lower"}. Check gross or net, the calorific value and the charges.`,
                        },
                      ]
              }
            />
          </>
        ) : (
          <ResultEmpty>Enter the gas used and the price</ResultEmpty>
        )
      }
      working={
        mode === "bill" &&
        bill &&
        basis !== "scm" && (
          <Working
            steps={[
              ...(basis === "net"
                ? [
                    {
                      label: "Net calorific value = 90% of gross",
                      sum: `${formatNumber(gross.number!)} × 0.9`,
                      result: `${formatNumber(bill.value)} kcal/SCM`,
                    },
                  ]
                : []),
              {
                label: "MMBtu = SCM × calorific value ÷ 252,000",
                sum: `${formatNumber(scm.number!)} × ${formatNumber(bill.value)} ÷ ${formatNumber(KCAL_PER_MMBTU)}`,
                result: `${formatNumber(bill.quantity, 3)} MMBtu`,
              },
              {
                label: "Gas = MMBtu × price",
                sum: `${formatNumber(bill.quantity, 3)} × ${formatRupees(price.number!)}`,
                result: formatRupees(bill.gas),
              },
            ]}
          />
        )
      }
    />
  );
};

export default NaturalGasConverter;
