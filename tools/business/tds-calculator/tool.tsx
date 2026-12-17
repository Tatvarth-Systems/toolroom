"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { Working, type WorkingStep } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { addGst, GST_RATES } from "@/lib/gst";
import { formatMoney, readNumber } from "@/lib/money";

import { calculateTds, type TdsResult } from "./logic";
import {
  findTdsRule,
  TDS_GROUPS,
  TDS_RULES,
  TDS_TAX_YEAR,
  type Payee,
  type TdsRule,
} from "./rules";

const PAYEES = [
  { value: "individual", label: "Individual or HUF" },
  { value: "other", label: "Company, firm or other" },
] as const;

const EXAMPLE = {
  amount: "40000",
  earlier: "35000",
  deducted: "",
  months: "1",
  certificate: "",
};
const BLANK = {
  amount: "",
  earlier: "",
  deducted: "",
  months: "1",
  certificate: "",
};

/** Name of the amount box for each way a limit works. */
const AMOUNT_LABELS: Record<TdsRule["basis"], string> = {
  year: "This payment, before GST",
  excess: "This purchase, before GST",
  rent: "Rent for one month, before GST",
  property: "Property price",
};

/** Builds the working: what tax is charged on, the rate, and any tax already taken. */
const workingSteps = (result: TdsResult, credit: number): WorkingStep[] => {
  const steps: WorkingStep[] = [];
  if (result.taxableEarlier > 0) {
    steps.push({
      label: "This payment plus earlier ones that now count",
      sum: `${formatMoney(result.taxable - result.taxableEarlier)} + ${formatMoney(result.taxableEarlier)}`,
      result: formatMoney(result.taxable),
    });
  }
  steps.push({
    label: result.raisedForNoPan ? "Tax at the no-PAN rate" : "Tax at the rate",
    sum: `${formatMoney(result.taxable)} × ${result.rate}%`,
    result: formatMoney(result.taxOnTotal),
  });
  if (result.taxableEarlier > 0 && credit > 0) {
    steps.push({
      label: "Less TDS already deducted this year",
      sum: `${formatMoney(result.taxOnTotal)} − ${formatMoney(credit)}`,
      result: formatMoney(result.tds),
    });
  }
  return steps;
};

/** TDS calculator UI: picks the section, checks the limit and works out the tax to deduct. */
const TdsCalculator = () => {
  const [ruleId, setRuleId] = useState("professional");
  const [payee, setPayee] = useState<Payee>("individual");
  const [hasPan, setHasPan] = useState(true);
  const [gstRate, setGstRate] = useState(0);
  const [fields, setFields] = useState(EXAMPLE);

  /** Returns a change handler for one field. */
  const set = (key: keyof typeof fields) => (value: string) =>
    setFields((current) => ({ ...current, [key]: value }));

  const rule = findTdsRule(ruleId);
  const amount = readNumber(fields.amount);
  const earlier = readNumber(fields.earlier);
  const deducted = readNumber(fields.deducted);
  const months = readNumber(fields.months, { min: 1, max: 12, integer: true });
  const certificate = readNumber(fields.certificate, { max: 30 });

  const tracksYear = rule.basis === "year" || rule.basis === "excess";
  const asksPayee =
    rule.rate.individual !== rule.rate.other ||
    rule.individualLimit !== undefined;
  const hasError =
    (tracksYear && (earlier.error || deducted.error)) ||
    (rule.basis === "rent" && months.error) ||
    (hasPan && certificate.error);

  const credit = tracksYear ? (deducted.value ?? 0) : 0;
  const result = hasError
    ? undefined
    : calculateTds({
        rule,
        payee,
        hasPan,
        amount: amount.value,
        earlier: tracksYear ? (earlier.value ?? 0) : 0,
        alreadyDeducted: credit,
        months: rule.basis === "rent" ? (months.value ?? 1) : 1,
        certificateRate: certificate.value,
      });
  const gst =
    result && rule.gst ? addGst(result.payment, gstRate, "inter").tax : 0;

  const rows = result && [
    { label: "Section (2025 Act)", value: rule.section },
    { label: "Old section", value: rule.oldSection },
    { label: "Rate", value: `${result.rate}%` },
    {
      label: rule.basis === "rent" ? "Rent being paid" : "This payment",
      value: formatMoney(result.payment),
    },
    ...(gst > 0
      ? [{ label: `GST at ${gstRate}%`, value: formatMoney(gst) }]
      : []),
    { label: "TDS to deduct", value: formatMoney(result.tds) },
    {
      label: "Pay them",
      value: formatMoney(result.payment + gst - result.tds),
      strong: true,
    },
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <Field
            id="tds-kind"
            label="What are you paying for?"
            hint={`Who deducts: ${rule.payer}`}
          >
            <Select
              id="tds-kind"
              value={ruleId}
              onChange={(event) => setRuleId(event.target.value)}
              aria-describedby="tds-kind-message"
              className="h-10 w-full"
            >
              {TDS_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {TDS_RULES.filter((option) => option.group === group).map(
                    (option) => (
                      <option key={option.id} value={option.id}>
                        {option.name} – {option.oldSection}
                      </option>
                    ),
                  )}
                </optgroup>
              ))}
            </Select>
          </Field>

          {asksPayee && (
            <div className="space-y-1.5">
              <p className="text-sm font-medium">Who are you paying?</p>
              <SegmentedControl
                label="Who are you paying?"
                options={PAYEES}
                value={payee}
                onChange={setPayee}
                className="grid w-full grid-cols-1 min-[26rem]:grid-cols-2 sm:inline-flex sm:w-auto"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label={AMOUNT_LABELS[rule.basis]}
              prefix="₹"
              value={fields.amount}
              onChange={set("amount")}
              error={amount.error}
              hint={
                rule.basis === "property"
                  ? "Or the stamp duty value, if that is higher"
                  : undefined
              }
            />
            {rule.basis === "rent" && (
              <NumberField
                label="Months"
                suffix="months"
                value={fields.months}
                onChange={set("months")}
                error={months.error}
                hint={
                  rule.id === "rent-individual"
                    ? "Months rented in this tax year"
                    : "Months you are paying now"
                }
              />
            )}
            {tracksYear && (
              <>
                <NumberField
                  label="Already paid them this year"
                  prefix="₹"
                  value={fields.earlier}
                  onChange={set("earlier")}
                  error={earlier.error}
                  hint={`Since 1 April, before GST`}
                />
                <NumberField
                  label="TDS already deducted"
                  prefix="₹"
                  value={fields.deducted}
                  onChange={set("deducted")}
                  error={deducted.error}
                  hint="On those earlier payments"
                />
              </>
            )}
            {rule.gst && (
              <Field id="tds-gst" label="GST on this bill">
                <Select
                  id="tds-gst"
                  value={gstRate}
                  onChange={(event) => setGstRate(Number(event.target.value))}
                  className="h-10 w-full"
                >
                  {[...GST_RATES]
                    .sort((a, b) => a - b)
                    .map((rate) => (
                      <option key={rate} value={rate}>
                        {rate === 0 ? "No GST" : `${rate}%`}
                      </option>
                    ))}
                </Select>
              </Field>
            )}
            {hasPan && (
              <NumberField
                label="Lower rate, if certified"
                suffix="%"
                value={fields.certificate}
                onChange={set("certificate")}
                error={certificate.error}
                placeholder={String(rule.rate[payee])}
                hint="Only with a lower-deduction certificate"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Checkbox
              label="They have given me a valid PAN"
              checked={hasPan}
              onChange={(event) => setHasPan(event.target.checked)}
            />
            <Button variant="ghost" size="sm" onClick={() => setFields(BLANK)}>
              <Eraser aria-hidden="true" />
              Clear figures
            </Button>
          </div>
        </>
      }
      results={
        result && rows ? (
          <>
            <ResultHero
              label={`TDS to deduct, ${TDS_TAX_YEAR}`}
              value={result.due ? formatMoney(result.tds) : "No TDS"}
              note={
                result.raisedForNoPan && result.due
                  ? `${result.reason} The rate is ${result.rate}% because there is no PAN.`
                  : result.reason
              }
            />
            <ResultRows rows={rows} />
            {rule.note && (
              <p className="text-xs leading-relaxed text-muted">{rule.note}</p>
            )}
            <CopyButton
              value={[
                rule.name,
                ...rows.map((row) => `${row.label}: ${row.value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter a payment to see the TDS</ResultEmpty>
        )
      }
      working={result?.due && <Working steps={workingSteps(result, credit)} />}
    />
  );
};

export default TdsCalculator;
