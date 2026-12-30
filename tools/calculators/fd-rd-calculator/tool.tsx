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
import { formatNumber, formatPercent } from "@/lib/money";

import { readMonths, TermField, type Term } from "../_kit/term";
import {
  effectiveYield,
  fixedDeposit,
  PAYOUTS,
  recurringDeposit,
  termInYears,
  type Payout,
} from "./logic";

const MODES = [
  { value: "fd", label: "Fixed deposit (FD)" },
  { value: "rd", label: "Recurring deposit (RD)" },
] as const;

const AMOUNT = { exclusiveMin: true, max: 1e12 };
const MAX_YEARS = 20;

/** Reads an FD's term, which may be in days, as years. */
const readYears = (term: Term): { years?: number; error?: string } => {
  if (term.unit !== "days") {
    const { months, error } = readMonths(term, MAX_YEARS * 12);
    return { years: months && months / 12, error };
  }
  const days = Number(term.text.replace(/,/g, "").trim());
  if (!term.text.trim()) return {};
  return Number.isInteger(days) && days >= 1 && days <= MAX_YEARS * 365
    ? { years: termInYears(days, "days") }
    : { error: `Enter whole days, up to ${formatNumber(MAX_YEARS * 365)}` };
};

/** FD and RD calculator that follows the way Indian banks add interest. */
const FdRdCalculator = () => {
  const { currency, setCurrency, abroad, symbol, money, spoken } =
    useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("fd");
  const [payout, setPayout] = useState<Payout>("4");
  const [term, setTerm] = useState<Term>({ text: "5", unit: "years" });
  const { figure, clear } = useFigures({
    deposit: abroad ? "10,000" : "1,00,000",
    monthly: abroad ? "300" : "5,000",
    rate: abroad ? "4" : "7",
  });
  const deposit = figure("deposit", AMOUNT);
  const monthly = figure("monthly", AMOUNT);
  const rate = figure("rate", { max: 30 });
  // An RD runs in whole months, so a term left in days doesn't apply to it.
  const rdTerm: Term =
    term.unit === "days" ? { text: "", unit: "months" } : term;
  const fdLength = readYears(term);
  const rdLength = readMonths(rdTerm, MAX_YEARS * 12);
  const percent = rate.number;

  const fd =
    mode === "fd" &&
    deposit.number !== undefined &&
    percent !== undefined &&
    fdLength.years !== undefined &&
    fixedDeposit(deposit.number, percent, fdLength.years, payout);
  const rd =
    mode === "rd" &&
    monthly.number !== undefined &&
    percent !== undefined &&
    rdLength.months !== undefined &&
    recurringDeposit(monthly.number, percent, rdLength.months);
  const perYear = Number(payout);
  const amount = deposit.number ?? 0;
  const yearly = percent ?? 0;

  const hero = fd
    ? fd.payout === undefined
      ? {
          label: "Maturity amount",
          value: money(fd.maturity),
          note: spoken(fd.maturity),
        }
      : {
          label:
            payout === "pay-month"
              ? "Interest you get every month"
              : "Interest you get every quarter",
          value: money(fd.payout),
          note: `Your ${money(amount)} comes back at the end`,
        }
    : rd && {
        label: "Maturity amount",
        value: money(rd.maturity),
        note: spoken(rd.maturity),
      };
  const rows = fd
    ? [
        { label: "Deposit", value: money(amount) },
        { label: "Total interest", value: money(fd.interest), strong: true },
        ...(fd.payout === undefined && !fd.simple
          ? [
              {
                label: "Effective yearly yield",
                value: formatPercent(effectiveYield(yearly, perYear)),
              },
            ]
          : []),
      ]
    : rd
      ? [
          { label: "You pay in", value: money(rd.paidIn) },
          { label: "Total interest", value: money(rd.interest), strong: true },
        ]
      : [];

  /** Lists the steps behind the answer. */
  const steps = () => {
    if (rd && rdLength.months)
      return [
        {
          label: "Quarterly interest rate",
          sum: `${yearly}% ÷ 4`,
          result: formatPercent(yearly / 4, 4),
        },
        {
          label: "First instalment, held the longest",
          sum: `${money(monthly.number ?? 0)} × (1 + ${formatNumber(yearly / 400, 6)}) ^ (${rdLength.months} ÷ 3)`,
          result: money(
            (monthly.number ?? 0) * (1 + yearly / 400) ** (rdLength.months / 3),
          ),
        },
        {
          label: "Do the same for every instalment and add them up",
          sum: `${rdLength.months} instalments`,
          result: money(rd.maturity),
        },
        {
          label: "Interest",
          sum: `${money(rd.maturity)} − ${money(rd.paidIn)}`,
          result: money(rd.interest),
        },
      ];
    if (!fd) return [];
    if (fd.payout !== undefined)
      return [
        {
          label: "Interest for a quarter",
          sum: `${money(amount)} × ${yearly}% ÷ 4`,
          result: money((amount * yearly) / 400),
        },
        ...(payout === "pay-month"
          ? [
              {
                label: "Paid monthly, slightly less for being early",
                sum: `${money(amount)} × ((1 + ${formatNumber(yearly / 400, 6)}) ^ ⅓ − 1)`,
                result: money(fd.payout),
              },
            ]
          : []),
      ];
    const grown = amount * (1 + yearly / 100 / perYear) ** fd.periods;
    return [
      ...(fd.periods > 0
        ? [
            {
              label: "Compound over the full periods",
              sum: `${money(amount)} × (1 + ${yearly}% ÷ ${perYear}) ^ ${fd.periods}`,
              result: money(grown),
            },
          ]
        : []),
      ...(fd.leftover > 1e-6
        ? [
            {
              label: fd.simple
                ? "Simple interest, as the term is under 6 months"
                : "Simple interest for the days left over",
              sum: `${money(grown)} × ${yearly}% × ${formatNumber(fd.leftover * 365, 0)} ÷ 365`,
              result: money(fd.maturity - grown),
            },
          ]
        : []),
      {
        label: "Interest",
        sum: `${money(fd.maturity)} − ${money(amount)}`,
        result: money(fd.interest),
      },
    ];
  };

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Kind of deposit"
            options={MODES}
            value={mode}
            onChange={setMode}
            className="grid w-full sm:inline-flex sm:w-auto"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === "fd" ? (
              <NumberField
                label="Deposit"
                prefix={symbol}
                hint={
                  deposit.number === undefined
                    ? undefined
                    : spoken(deposit.number)
                }
                {...deposit.props}
              />
            ) : (
              <NumberField
                label="Deposit every month"
                prefix={symbol}
                {...monthly.props}
              />
            )}
            <NumberField
              label="Interest rate per year"
              suffix="%"
              hint="From your bank's rate card"
              {...rate.props}
            />
            {mode === "fd" ? (
              <TermField
                label="Term"
                value={term}
                onChange={setTerm}
                units={["years", "months", "days"]}
                error={fdLength.error}
              />
            ) : (
              <TermField
                label="Term"
                value={rdTerm}
                onChange={setTerm}
                error={rdLength.error}
              />
            )}
            {mode === "fd" && (
              <Field id="fd-payout" label="Interest is">
                <Select
                  id="fd-payout"
                  value={payout}
                  onChange={(event) => setPayout(event.target.value as Payout)}
                  className="h-10 w-full"
                >
                  {PAYOUTS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setTerm({ ...term, text: "" });
            }}
          />
        </>
      }
      results={
        hero ? (
          <>
            <ResultHero {...hero} />
            <ResultRows rows={rows} />
            <p className="text-xs leading-relaxed text-muted">
              Before tax. Your bank&apos;s figure can differ by a few rupees.
            </p>
            <CopyButton
              value={[
                `${hero.label}: ${hero.value}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the deposit, rate and term</ResultEmpty>
        )
      }
      working={hero && <Working steps={steps()} />}
    />
  );
};

export default FdRdCalculator;
