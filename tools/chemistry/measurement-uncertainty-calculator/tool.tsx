"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import { formatFigures, formatFixed } from "../_kit/amounts";
import {
  combine,
  KINDS,
  needsValue,
  reportOf,
  type Kind,
  type Model,
} from "./logic";

type SourceRow = {
  name: string;
  value: string;
  uncertainty: string;
  scale: "same" | "percent";
  kind: Kind;
  repeats: string;
};

const BLANK: SourceRow = {
  name: "",
  value: "",
  uncertainty: "",
  scale: "same",
  kind: "deviation",
  repeats: "",
};

const EXAMPLE: SourceRow[] = [
  {
    ...BLANK,
    name: "Purity of the metal",
    value: "0.9999",
    uncertainty: "0.0001",
    kind: "rectangular",
  },
  { ...BLANK, name: "Mass, in mg", value: "100.28", uncertainty: "0.05" },
  {
    ...BLANK,
    name: "Volume of the flask, in mL",
    value: "100",
    uncertainty: "0.07",
  },
];

const MODELS = [
  { value: "product", label: "Multiplied or divided" },
  { value: "sum", label: "Added or subtracted" },
] as const;

const SCALES = [
  { value: "same", label: "Same unit" },
  { value: "percent", label: "%" },
] as const;

const MeasurementUncertaintyCalculator = () => {
  const [model, setModel] = useState<Model>("product");
  const [unit, setUnit] = useState("mg/L");
  const { figure, clear } = useFigures({ result: "1002.7", coverage: "2" });
  const list = useRows<SourceRow>(EXAMPLE, BLANK, 15);

  const result = figure("result", { min: -Infinity });
  const coverage = figure("coverage", { exclusiveMin: true, max: 10 });
  const read = list.rows.map((row) => {
    const value = readNumber(row.value, { min: -Infinity });
    const uncertainty = readNumber(row.uncertainty);
    const repeats = readNumber(row.repeats, { min: 1, integer: true });
    const isNeeded = needsValue(model, row.scale === "percent");
    return {
      row,
      isNeeded,
      uncertainty,
      repeats,
      value: {
        ...value,
        error:
          value.error ??
          (isNeeded && value.value === 0 ? "Can't be zero" : undefined),
      },
    };
  });
  const started = read.filter(
    ({ row }) => row.uncertainty.trim() || row.value.trim(),
  );
  const isWrong = started.some(
    ({ value, uncertainty, repeats, isNeeded }) =>
      Boolean(value.error ?? uncertainty.error ?? repeats.error) ||
      uncertainty.value === undefined ||
      (isNeeded && value.value === undefined),
  );
  const budget =
    result.number !== undefined && coverage.number && !isWrong
      ? combine(
          result.number,
          started.map(({ row, value, uncertainty, repeats }, index) => ({
            name: row.name.trim() || `Source ${index + 1}`,
            value: value.value,
            uncertainty: uncertainty.value ?? 0,
            kind: row.kind,
            isPercent: row.scale === "percent",
            repeats: repeats.value,
          })),
          model,
          coverage.number,
        )
      : undefined;
  const isDone =
    budget &&
    budget.expanded > 0 &&
    !(model === "product" && result.number === 0);
  const suffix = unit.trim() && ` ${unit.trim()}`;
  const report = isDone && reportOf(result.number ?? 0, budget.expanded);
  const statement =
    report &&
    `${formatFixed(report.result, report.decimals)} ± ${formatFixed(report.expanded, report.decimals)}${suffix}`;
  const largest =
    isDone &&
    budget.parts.reduce((most, part) =>
      part.share > most.share ? part : most,
    );

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField label="Your result" {...result.props} />
            <TextField
              label="Unit"
              value={unit}
              onChange={setUnit}
              maxLength={20}
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">
              In the formula, the values are
            </p>
            <SegmentedControl
              label="How the values are combined"
              options={MODELS}
              value={model}
              onChange={setModel}
            />
          </div>
          <ol className="space-y-3">
            {read.map(
              ({ row, value, uncertainty, repeats, isNeeded }, index) => (
                <RowCard
                  key={row.id}
                  title={`Source ${index + 1}`}
                  onRemove={
                    list.rows.length > 1 ? () => list.remove(row.id) : undefined
                  }
                >
                  <div className="grid items-start gap-3 sm:grid-cols-2">
                    <TextField
                      label="Name"
                      value={row.name}
                      onChange={(name) => list.change(row.id, { name })}
                      maxLength={60}
                    />
                    <NumberField
                      label={isNeeded ? "Value" : "Value (not needed)"}
                      value={row.value}
                      onChange={(next) => list.change(row.id, { value: next })}
                      error={value.error}
                    />
                    <NumberField
                      label="Uncertainty ±"
                      value={row.uncertainty}
                      onChange={(next) =>
                        list.change(row.id, { uncertainty: next })
                      }
                      error={uncertainty.error}
                    />
                    <SelectField
                      label="Given in"
                      value={row.scale}
                      onChange={(scale) =>
                        list.change(row.id, {
                          scale: scale as SourceRow["scale"],
                        })
                      }
                      options={SCALES}
                    />
                    <SelectField
                      label="What the figure is"
                      value={row.kind}
                      onChange={(kind) =>
                        list.change(row.id, { kind: kind as Kind })
                      }
                      options={KINDS}
                    />
                    {row.kind === "deviation" && (
                      <NumberField
                        label="Readings in the mean"
                        value={row.repeats}
                        onChange={(next) =>
                          list.change(row.id, { repeats: next })
                        }
                        error={repeats.error}
                        placeholder="1"
                      />
                    )}
                  </div>
                </RowCard>
              ),
            )}
          </ol>
          <AddRow disabled={list.full} onClick={() => list.add()}>
            Add a source
          </AddRow>
          <NumberField
            label="Coverage factor, k"
            {...coverage.props}
            hint="2 stands for about 95% confidence"
          />
          <FigureActions
            onClear={() => {
              clear();
              list.clear(2);
            }}
          />
        </>
      }
      results={
        isDone && statement && largest ? (
          <>
            <ResultHero
              label="Report as"
              value={statement}
              note={`Expanded uncertainty, k = ${formatNumber(coverage.number ?? 2, 2)}`}
            />
            <CopyButton
              value={`${statement} (k = ${formatNumber(coverage.number ?? 2, 2)})`}
            />
            <ResultRows
              rows={[
                {
                  label: "Combined standard uncertainty",
                  value: `${formatFigures(budget.combined, 3)}${suffix}`,
                },
                {
                  label: "Expanded uncertainty, U",
                  value: `${formatFigures(budget.expanded, 3)}${suffix}`,
                },
                ...(result.number
                  ? [
                      {
                        label: "U relative to the result",
                        value: `${formatFigures((budget.expanded / Math.abs(result.number)) * 100, 3)}%`,
                      },
                    ]
                  : []),
                {
                  label: "Largest source",
                  value: `${largest.name}, ${formatNumber(largest.share, 0)}%`,
                },
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            {isWrong
              ? "Finish or correct each source to see the uncertainty"
              : model === "product" && result.number === 0
                ? "A result of zero has no relative uncertainty. Choose added or subtracted"
                : "Enter your result and at least one source of uncertainty"}
          </ResultEmpty>
        )
      }
      working={
        isDone && (
          <div className="space-y-5">
            <FigureTable
              caption="Uncertainty budget"
              head={["Source", "Share", "In the result", "Standard u"]}
              rows={budget.parts.map(
                ({ name, standard, contribution, share }, index) => [
                  name,
                  `${formatNumber(share, 1)}%`,
                  `${formatFigures(contribution, 3)}${suffix}`,
                  `${formatFigures(standard, 3)}${started[index].row.scale === "percent" ? "%" : ""}`,
                ],
              )}
              note="The share is the part of the combined variance."
            />
            <Working
              steps={[
                {
                  label: "Combined: root of the sum of squares",
                  sum: `√(${budget.parts
                    .slice(0, 5)
                    .map(
                      ({ contribution }) =>
                        `${formatFigures(contribution, 3)}²`,
                    )
                    .join(" + ")}${budget.parts.length > 5 ? " + …" : ""})`,
                  result: `${formatFigures(budget.combined, 3)}${suffix}`,
                },
                {
                  label: "Expanded",
                  sum: `${formatNumber(coverage.number ?? 2, 2)} × ${formatFigures(budget.combined, 3)}`,
                  result: `${formatFigures(budget.expanded, 3)}${suffix}`,
                },
              ]}
            />
          </div>
        )
      }
    />
  );
};

export default MeasurementUncertaintyCalculator;
