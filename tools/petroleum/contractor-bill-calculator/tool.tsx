"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, formatRupees as rupees } from "@/lib/money";

import { GST_TDS, GST_TDS_ABOVE, LABOUR_CESS, payBill } from "./logic";

const MONEY = { locale: "en-IN", max: 1e12 };
const TAX = [
  { value: "2", label: "2%: company, firm or other" },
  { value: "1", label: "1%: individual or HUF" },
  { value: "0", label: "None" },
] as const;
const CESS = [
  { value: "none", label: "No cess" },
  { value: "value", label: `${LABOUR_CESS}% of the value before GST` },
  { value: "gross", label: `${LABOUR_CESS}% of the bill with GST` },
] as const;

/** What a contractor's running bill pays after retention, taxes, cess and recoveries. */
const ContractorBillCalculator = () => {
  const [tax, setTax] = useState<string>(TAX[0].value);
  const [cess, setCess] = useState<"none" | "value" | "gross">("value");
  const [hasGstTds, setHasGstTds] = useState(true);
  const { figure, clear } = useFigures(
    {
      toDate: "4250000",
      earlier: "3000000",
      gst: "18",
      retention: "5",
      limit: "",
      retained: "",
      advance: "125000",
      damages: "",
      other: "",
    },
    { gst: "18", retention: "5" },
    "en-IN",
  );
  const toDate = figure("toDate", { ...MONEY, exclusiveMin: true });
  const earlier = figure("earlier", MONEY);
  const gst = figure("gst", { max: 50 });
  const retention = figure("retention", { max: 50 });
  const limit = figure("limit", MONEY);
  const retained = figure("retained", MONEY);
  const advance = figure("advance", MONEY);
  const damages = figure("damages", MONEY);
  const other = figure("other", MONEY);
  const isLess =
    toDate.number !== undefined &&
    earlier.number !== undefined &&
    earlier.number >= toDate.number;
  const optional = [limit, retained, advance, damages, other, earlier];
  const paid =
    toDate.number !== undefined &&
    gst.number !== undefined &&
    retention.number !== undefined &&
    !isLess &&
    !optional.some(({ error }) => error)
      ? payBill({
          toDate: toDate.number,
          earlier: earlier.number ?? 0,
          gst: gst.number,
          retention: retention.number,
          retentionLimit: limit.number,
          retained: retained.number ?? 0,
          incomeTax: Number(tax),
          hasGstTds,
          cess,
          advance: advance.number ?? 0,
          damages: damages.number ?? 0,
          other: other.number ?? 0,
        })
      : undefined;
  /** Writes a deduction with a minus sign. */
  const less = (value: number) => (value ? `−${rupees(value)}` : rupees(0));
  const rows = paid
    ? [
        { label: "Work in this bill", value: rupees(paid.value) },
        {
          label: `GST at ${formatNumber(gst.number!)}%`,
          value: rupees(paid.gst),
        },
        { label: "Bill with GST", value: rupees(paid.gross), strong: true },
        { label: "Retention", value: less(paid.retention) },
        { label: "Income tax (TDS)", value: less(paid.incomeTax) },
        { label: "GST at source (GST TDS)", value: less(paid.gstTds) },
        { label: "Labour cess", value: less(paid.cess) },
        { label: "Advance recovered", value: less(advance.number ?? 0) },
        { label: "Damages for delay", value: less(damages.number ?? 0) },
        { label: "Other recoveries", value: less(other.number ?? 0) },
        { label: "Taken off in all", value: less(paid.deducted), strong: true },
      ]
    : [];
  const checks: Check[] = paid
    ? [
        ...(paid.net < 0
          ? [
              {
                level: "missing" as const,
                text: "The deductions are more than the bill. The rest has to come from the next bill or another security.",
              },
            ]
          : []),
        ...(paid.isRetentionFull
          ? [
              {
                level: "advice" as const,
                text: paid.retention
                  ? "The limit for retention is reached with this bill."
                  : "The limit for retention was reached before this bill.",
              },
            ]
          : []),
        ...(!hasGstTds && toDate.number! > GST_TDS_ABOVE
          ? [
              {
                level: "advice" as const,
                text: `The contract is above ${rupees(GST_TDS_ABOVE)}, so a PSU normally deducts ${GST_TDS}% GST at source.`,
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Work done to date"
                prefix="₹"
                hint="Before GST, from the measurement book"
                {...toDate.props}
              />
              <NumberField
                label="Paid in earlier bills"
                prefix="₹"
                hint="Value of work, before GST"
                {...earlier.props}
                error={
                  earlier.error ??
                  (isLess ? "Must be less than the work to date" : undefined)
                }
              />
              <NumberField label="GST" suffix="%" {...gst.props} />
              <SelectField
                label="Income tax at source"
                value={tax}
                onChange={setTax}
                options={TAX}
              />
              <SelectField
                label="Labour cess"
                value={cess}
                onChange={(value) => setCess(value as typeof cess)}
                options={CESS}
                hint="For building and construction work"
              />
              <NumberField
                label="Retention"
                suffix="%"
                hint="Of the value before GST"
                {...retention.props}
              />
              <NumberField
                label="Retention limit (optional)"
                prefix="₹"
                {...limit.props}
              />
              <NumberField
                label="Already retained"
                prefix="₹"
                {...retained.props}
              />
              <NumberField
                label="Advance to recover"
                prefix="₹"
                hint="Principal and interest in this bill"
                {...advance.props}
              />
              <NumberField
                label="Damages for delay"
                prefix="₹"
                {...damages.props}
              />
              <NumberField
                label="Other recoveries"
                prefix="₹"
                hint="Power, water, material issued"
                {...other.props}
              />
            </div>
            <FigureActions onClear={clear}>
              <Checkbox
                checked={hasGstTds}
                onChange={(event) => setHasGstTds(event.target.checked)}
                label={`Deduct ${GST_TDS}% GST at source (contract above ₹2.5 lakh)`}
              />
            </FigureActions>
          </>
        }
        results={
          paid ? (
            <>
              <ResultHero
                label="Net payable"
                value={rupees(paid.net)}
                tone={paid.net < 0 ? "bad" : "default"}
                note={`${rupees(paid.returns)} of the deductions come back later, as released retention or tax credit`}
              />
              <ResultRows rows={rows} />
              <CheckList checks={checks} />
              <CopyButton
                label="Copy the bill"
                value={[
                  ...rows.map(({ label, value }) => `${label}: ${value}`),
                  `Net payable: ${rupees(paid.net)}`,
                ].join("\n")}
              />
            </>
          ) : (
            <ResultEmpty>Enter the work done, GST and retention</ResultEmpty>
          )
        }
      />
      {paid && (
        <Working
          steps={[
            {
              label: "Work in this bill = to date − earlier bills",
              sum: `${rupees(toDate.number!)} − ${rupees(earlier.number ?? 0)}`,
              result: rupees(paid.value),
            },
            {
              label: "Bill with GST",
              sum: `${rupees(paid.value)} + ${rupees(paid.gst)}`,
              result: rupees(paid.gross),
            },
            {
              label: "Net payable = bill − deductions",
              sum: `${rupees(paid.gross)} − ${rupees(paid.deducted)}`,
              result: rupees(paid.net),
            },
          ]}
        />
      )}
    </div>
  );
};

export default ContractorBillCalculator;
