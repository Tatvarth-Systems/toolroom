"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatPercent, formatRupees, readNumber } from "@/lib/money";

import {
  calculateCommission,
  COMMISSION_TDS,
  COMMISSION_TDS_LIMIT,
  slabsRise,
  type Slab,
  type SlabMethod,
} from "./logic";

const PLANS = [
  { value: "flat", label: "One rate" },
  { value: "slabs", label: "Slabs" },
] as const;

const METHODS = [
  { value: "portion", label: "Each slab's rate on sales in that slab" },
  { value: "whole", label: "Top slab reached sets the rate for all sales" },
] as const;

const EXAMPLE = { sales: "8,00,000", rate: "5", fixedPay: "15,000" };

/** A slab as typed; `upTo` is unused in the last one. */
type SlabRow = { id: number; upTo: string; rate: string };

const EXAMPLE_SLABS: readonly SlabRow[] = [
  { id: 1, upTo: "3,00,000", rate: "2" },
  { id: 2, upTo: "6,00,000", rate: "3" },
  { id: 3, upTo: "", rate: "5" },
];

const MAX_SLABS = 8;

/** Commission calculator UI: flat or slab commission, with fixed pay and TDS. */
const CommissionCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE);
  const [plan, setPlan] = useState<"flat" | "slabs">("slabs");
  const [method, setMethod] = useState<SlabMethod>("portion");
  const [rows, setRows] = useState(EXAMPLE_SLABS);
  const [tds, setTds] = useState(false);

  const sales = figure("sales");
  const rate = figure("rate", { max: 100 });
  const fixedPay = figure("fixedPay");

  /** Changes one slab. */
  const setRow = (id: number, patch: Partial<SlabRow>) =>
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );

  /** Adds a slab just before the open-ended last one. */
  const addRow = () =>
    setRows((current) => [
      ...current.slice(0, -1),
      {
        id: Math.max(...current.map((row) => row.id)) + 1,
        upTo: "",
        rate: "",
      },
      ...current.slice(-1),
    ]);

  const read = rows.map((row, index) => ({
    upTo:
      index === rows.length - 1
        ? { value: Infinity, error: undefined }
        : readNumber(row.upTo, { exclusiveMin: true }),
    rate: readNumber(row.rate, { max: 100 }),
  }));
  const slabs: Slab[] = read.flatMap(({ upTo, rate: slabRate }) =>
    upTo.value === undefined || slabRate.value === undefined
      ? []
      : [{ upTo: upTo.value, rate: slabRate.value }],
  );
  const complete = slabs.length === rows.length;
  const outOfOrder = plan === "slabs" && complete && !slabsRise(slabs);

  const used: Slab[] | undefined =
    plan === "slabs"
      ? complete && !outOfOrder
        ? slabs
        : undefined
      : rate.number !== undefined
        ? [{ upTo: Infinity, rate: rate.number }]
        : undefined;
  const result =
    sales.number !== undefined && used
      ? calculateCommission(sales.number, used, method)
      : undefined;
  const held = result && tds ? (result.commission * COMMISSION_TDS) / 100 : 0;
  const total = result && result.commission - held + (fixedPay.number ?? 0);

  const resultRows =
    result && total !== undefined
      ? [
          {
            label: "Commission as a share of sales",
            value: formatPercent(result.effectiveRate),
          },
          ...(tds
            ? [
                {
                  label: `TDS at ${COMMISSION_TDS}%`,
                  value: `− ${formatRupees(held)}`,
                },
              ]
            : []),
          ...(fixedPay.number
            ? [{ label: "Fixed pay", value: formatRupees(fixedPay.number) }]
            : []),
          ...(tds || fixedPay.number
            ? [
                {
                  label: "Total to receive",
                  value: formatRupees(total),
                  strong: true,
                },
              ]
            : []),
        ]
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Sales in the period"
              prefix="₹"
              hint="Usually before GST"
              {...sales.props}
            />
            <NumberField
              label="Fixed pay"
              prefix="₹"
              hint="Optional"
              {...fixedPay.props}
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Commission plan</p>
            <SegmentedControl
              label="Commission plan"
              options={PLANS}
              value={plan}
              onChange={setPlan}
            />
          </div>
          {plan === "flat" ? (
            <NumberField label="Commission rate" suffix="%" {...rate.props} />
          ) : (
            <div className="space-y-3">
              {rows.map((row, index) => {
                const last = index === rows.length - 1;
                return (
                  <fieldset
                    key={row.id}
                    className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] items-start gap-2"
                  >
                    <legend className="sr-only">Slab {index + 1}</legend>
                    {last ? (
                      <p className="pt-8 text-sm text-muted">
                        {index === 0 ? "All sales" : "Anything above that"}
                      </p>
                    ) : (
                      <NumberField
                        label="Sales up to"
                        prefix="₹"
                        value={row.upTo}
                        error={read[index].upTo.error}
                        onChange={(upTo) => setRow(row.id, { upTo })}
                      />
                    )}
                    <NumberField
                      label="Rate"
                      suffix="%"
                      value={row.rate}
                      error={read[index].rate.error}
                      onChange={(value) => setRow(row.id, { rate: value })}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="mt-6.5"
                      aria-label={`Remove slab ${index + 1}`}
                      disabled={last}
                      onClick={() =>
                        setRows((current) =>
                          current.filter((other) => other.id !== row.id),
                        )
                      }
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </fieldset>
                );
              })}
              {outOfOrder && (
                <p role="alert" className="text-sm text-danger">
                  Each slab&apos;s limit must be higher than the one before it.
                </p>
              )}
              <Button
                variant="secondary"
                size="sm"
                disabled={rows.length >= MAX_SLABS}
                onClick={addRow}
              >
                <Plus aria-hidden="true" />
                Add slab
              </Button>
              <SelectField
                label="How the slabs work"
                value={method}
                onChange={(value) => setMethod(value as SlabMethod)}
                options={METHODS}
              />
            </div>
          )}
          <FigureActions
            onClear={() => {
              clear();
              setRows((current) =>
                current.map((row) => ({ ...row, upTo: "", rate: "" })),
              );
            }}
          >
            <Checkbox
              label="Take off 2% TDS (for agents, not employees)"
              checked={tds}
              onChange={(event) => setTds(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="Commission earned"
              value={formatRupees(result.commission)}
              note={`on sales of ${formatRupees(sales.number ?? 0)}`}
            />
            <ResultRows rows={resultRows} />
            {tds && result.commission <= COMMISSION_TDS_LIMIT && (
              <p className="text-sm leading-relaxed text-muted">
                TDS starts once one payer&apos;s commission to you crosses
                ₹20,000 in a tax year. This payment alone doesn&apos;t.
              </p>
            )}
            <CopyButton
              value={[
                `Sales: ${formatRupees(sales.number ?? 0)}`,
                `Commission: ${formatRupees(result.commission)}`,
                ...resultRows.map((row) => `${row.label}: ${row.value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {plan === "slabs"
              ? "Enter the sales and fill in every slab"
              : "Enter the sales and a commission rate"}
          </ResultEmpty>
        )
      }
      working={
        result && (
          <Working
            steps={[
              ...result.shares.map((share) => ({
                label:
                  result.shares.length === 1
                    ? "All sales"
                    : `${formatRupees(share.from)} to ${formatRupees(share.to)}`,
                sum: `${formatRupees(share.sales)} × ${formatPercent(share.rate)}`,
                result: formatRupees(share.commission),
              })),
              ...(result.shares.length > 1
                ? [
                    {
                      label: "Add the slabs",
                      sum: result.shares
                        .map((share) => formatRupees(share.commission))
                        .join(" + "),
                      result: formatRupees(result.commission),
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default CommissionCalculator;
