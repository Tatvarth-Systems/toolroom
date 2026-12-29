"use client";

import { useState, type ReactNode } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working, type WorkingStep } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatMoney } from "@/lib/money";
import {
  calculateSalesTax,
  combinedRate,
  type SalesTaxMode,
  type SalesTaxResult,
  type TaxPart,
} from "@/lib/sales-tax";

type SalesTaxCalculatorProps = {
  /** What the tax is called, e.g. "VAT". */
  taxName: string;
  currency: string;
  /** Sign in front of amounts; worked out from the currency when left out. */
  symbol?: string;
  /** Every tax on the sale, each worked out on the price before tax. */
  parts: readonly TaxPart[];
  /** The price shown on arrival: before tax, with tax, and the tax alone. */
  example: Readonly<Record<SalesTaxMode, string>>;
  /** Controls that choose the rate, shown beside the amount. */
  children?: ReactNode;
  /** Adds a field for items in the sale that carry no tax. */
  untaxedLabel?: string;
  /** Writes the sum that finds the tax inside a price, when there is a well-known shortcut. */
  shortcut?: (taxed: string) => string;
  /** A remark under the result, such as which paperwork the sale needs. */
  remark?: (result: SalesTaxResult) => ReactNode;
};

/** The form and answer shared by every country's sales tax calculator: add, remove or work back from tax. */
export const SalesTaxCalculator = ({
  taxName,
  currency,
  symbol = currency === "GBP" ? "£" : "$",
  parts,
  example,
  children,
  untaxedLabel,
  shortcut,
  remark,
}: SalesTaxCalculatorProps) => {
  const [mode, setMode] = useState<SalesTaxMode>("add");
  const { figure, clear } = useFigures({ ...example, untaxed: "" });
  const amount = figure(mode);
  const untaxed = figure("untaxed");
  const rate = combinedRate(parts);
  const offersUntaxed = untaxedLabel !== undefined && mode !== "fromTax";

  /** Formats money with two decimals, so cents line up. */
  const money = (value: number): string =>
    formatMoney(value, currency, { fixed: true });

  const ready = amount.number !== undefined && !untaxed.error;
  const result = ready
    ? calculateSalesTax({
        mode,
        amount: amount.number ?? 0,
        parts,
        untaxed: offersUntaxed ? (untaxed.number ?? 0) : 0,
      })
    : undefined;

  const amountLabels: Record<SalesTaxMode, string> = {
    add: `Price before ${taxName}`,
    remove: `Price with ${taxName}`,
    fromTax: `Amount of ${taxName}`,
  };
  const rows = result
    ? [
        { label: `Price before ${taxName}`, value: money(result.net) },
        ...result.taxes.map((tax) => ({
          label: `${tax.label} at ${tax.rate}%`,
          value: money(tax.amount),
        })),
        ...(result.taxes.length > 1
          ? [{ label: `Total ${taxName}`, value: money(result.tax) }]
          : []),
        ...(result.untaxed > 0 && untaxedLabel
          ? [{ label: untaxedLabel, value: money(result.untaxed) }]
          : []),
        {
          label: `Price with ${taxName}`,
          value: money(result.total),
          strong: true,
        },
      ]
    : [];

  /** Explains why a filled-in form has no answer. */
  const emptyText = (): string => {
    if (!ready) return `Enter an amount to see the ${taxName}`;
    return mode === "fromTax"
      ? "At 0% there is no tax to work back from"
      : "The untaxed items cost more than the whole price";
  };

  /** Lists the sums for the chosen mode. */
  const steps = (answer: SalesTaxResult): WorkingStep[] => {
    const taxed = money(answer.net + answer.tax);
    const inside = answer.taxes.map((tax) => ({
      label: `${tax.label} inside the price`,
      sum:
        shortcut && answer.taxes.length === 1
          ? shortcut(taxed)
          : `${taxed} × ${tax.rate} ÷ ${100 + rate}`,
      result: money(tax.amount),
    }));
    const added = answer.taxes.map((tax) => ({
      label: `${tax.label} on the price`,
      sum: `${money(answer.net)} × ${tax.rate}%`,
      result: money(tax.amount),
    }));
    const extra = answer.untaxed > 0 ? ` + ${money(answer.untaxed)}` : "";
    const total = {
      label: `Price with ${taxName}`,
      sum: `${money(answer.net)} + ${money(answer.tax)}${extra}`,
      result: money(answer.total),
    };
    if (mode === "add") return [...added, total];
    if (mode === "fromTax")
      return [
        {
          label: `Price before ${taxName}`,
          sum: `${money(answer.tax)} ÷ ${rate}%`,
          result: money(answer.net),
        },
        total,
      ];
    return [
      ...(answer.untaxed > 0
        ? [
            {
              label: "Taxed part of the price",
              sum: `${money(answer.total)} − ${money(answer.untaxed)}`,
              result: taxed,
            },
          ]
        : []),
      ...inside,
      {
        label: `Price before ${taxName}`,
        sum: `${taxed} − ${money(answer.tax)}`,
        result: money(answer.net),
      },
    ];
  };

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What do you want to do?"
            options={[
              { value: "add", label: `Add ${taxName}` },
              { value: "remove", label: `Remove ${taxName}` },
              { value: "fromTax", label: `I know the ${taxName}` },
            ]}
            value={mode}
            onChange={setMode}
            className="grid w-full grid-cols-1 min-[26rem]:grid-cols-3 sm:inline-flex sm:w-auto"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              key={mode}
              label={amountLabels[mode]}
              prefix={symbol}
              {...amount.props}
            />
            {children}
            {offersUntaxed && (
              <NumberField
                label={untaxedLabel}
                prefix={symbol}
                hint={
                  mode === "add"
                    ? "Optional, on top of the price"
                    : "Optional, if they are in the price"
                }
                {...untaxed.props}
              />
            )}
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={
                mode === "add"
                  ? `Price with ${taxName}`
                  : `Price before ${taxName}`
              }
              value={money(mode === "add" ? result.total : result.net)}
              note={
                rate === 0
                  ? `No ${taxName} to pay at 0%`
                  : `${money(result.tax)} of ${taxName} ${mode === "add" ? "added" : "on top"}`
              }
            />
            <ResultRows rows={rows} />
            {remark?.(result)}
            <CopyButton
              value={rows.map((row) => `${row.label}: ${row.value}`).join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>{emptyText()}</ResultEmpty>
        )
      }
      working={result && rate > 0 && <Working steps={steps(result)} />}
    />
  );
};
