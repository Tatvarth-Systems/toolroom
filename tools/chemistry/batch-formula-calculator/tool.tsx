"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import { formatFigures, formatFixed, formatMass } from "../_kit/amounts";
import { planBatch } from "./logic";

type Row = { name: string; share: string; purity: string; price: string };

const BASES = [
  { value: "percent", label: "Shares in %" },
  { value: "parts", label: "Shares in parts" },
] as const;

const EXAMPLE: Row[] = [
  { name: "SLES", share: "10", purity: "70", price: "110" },
  { name: "CAPB", share: "3", purity: "30", price: "85" },
  { name: "Glycerine", share: "2", purity: "99.5", price: "95" },
  { name: "Salt", share: "1.5", purity: "", price: "12" },
  { name: "Preservative and perfume", share: "0.7", purity: "", price: "900" },
  { name: "Water", share: "", purity: "", price: "0.5" },
];

const BatchFormulaCalculator = () => {
  const [basis, setBasis] = useState<"percent" | "parts">("percent");
  const { figure, clear } = useFigures(
    { size: "250", yield: "98" },
    { yield: "100" },
  );
  const list = useRows<Row>(
    EXAMPLE,
    { name: "", share: "", purity: "", price: "" },
    30,
  );
  const size = figure("size", { exclusiveMin: true });
  const output = figure("yield", { exclusiveMin: true, max: 100 });

  const read = list.rows.map((row, index) => ({
    row,
    name: row.name.trim() || `Ingredient ${index + 1}`,
    share: readNumber(row.share),
    purity: readNumber(row.purity, { exclusiveMin: true, max: 100 }),
    price: readNumber(row.price),
  }));
  // An empty card at the end isn't an ingredient yet.
  const used = read.filter(
    ({ row }) => row.name.trim() || row.share.trim() || row.price.trim(),
  );
  const isWrong = used.some(
    ({ share, purity, price }) => share.error || purity.error || price.error,
  );
  const kilograms =
    size.number && output.number
      ? (size.number * 100) / output.number
      : undefined;
  const plan =
    kilograms && used.length && !isWrong
      ? planBatch(
          used.map(({ name, share, purity, price }) => ({
            name,
            share: share.value,
            purity: purity.value ?? 100,
            price: price.value,
          })),
          kilograms,
          basis,
        )
      : undefined;
  const batch = typeof plan === "object" ? plan : undefined;
  const sum = used.reduce((total, { share }) => total + (share.value ?? 0), 0);
  const hasFiller = used.some(({ share }) => share.value === undefined);
  const isShort = basis === "percent" && !hasFiller && sum < 100 - 1e-6;
  const excess = batch && kilograms ? batch.total - kilograms : 0;
  // Without an ingredient that fills up, impure ones make the batch heavier than asked for.
  const heavier = batch && kilograms ? Math.max(1, batch.total / kilograms) : 1;
  const finished = (size.number ?? 0) * heavier;
  const hasPrice = Boolean(batch && batch.unpriced < batch.lines.length);
  const checks: Check[] = [];
  if (isShort)
    checks.push({
      level: "missing",
      text: `The shares add up to ${formatFigures(sum)}%. Add what is missing, or leave one share blank to fill up.`,
    });
  if (batch && !isShort && excess > kilograms! * 1e-6)
    checks.push({
      level: "advice",
      text: `Impure ingredients add ${formatMass(excess * 1000, 4)} to the batch. ${basis === "percent" ? "Leave the share of water or solvent blank and it is taken off there." : "With shares in percent, one can stay blank and is reduced by that amount."}`,
    });
  if (batch && hasPrice && batch.unpriced)
    checks.push({
      level: "advice",
      text: `${batch.unpriced} of ${batch.lines.length} ingredients have no price, so the cost is too low.`,
    });
  const head = [
    "Ingredient",
    "Weigh in",
    "In the batch",
    ...(hasPrice ? ["Cost"] : []),
  ];
  const rows = (batch?.lines ?? []).map((line) => [
    line.name,
    formatMass(line.weigh * 1000),
    `${formatFigures(line.percent, 4)}%`,
    ...(hasPrice
      ? [line.cost === undefined ? "–" : formatFixed(line.cost, 2)]
      : []),
  ]);

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Finished product wanted"
                {...size.props}
                suffix="kg"
              />
              <NumberField
                label="Usual yield"
                {...output.props}
                suffix="%"
                hint="100 if nothing is lost in vessels and filling"
              />
            </div>
            <SegmentedControl
              label="How the formula is written"
              options={BASES}
              value={basis}
              onChange={setBasis}
            />
            <fieldset className="space-y-3">
              <legend className="mb-1 text-sm font-medium">Formula</legend>
              <p className="mb-3 text-sm text-muted">
                {basis === "percent"
                  ? "Shares are of the pure substance. Leave one share blank, such as water, and it fills the batch up to 100%."
                  : "Shares are of the pure substance and can add up to anything."}
              </p>
              <ol className="space-y-3">
                {read.map(({ row, name, share, purity, price }) => (
                  <RowCard
                    key={row.id}
                    title={name}
                    onRemove={
                      list.rows.length > 1
                        ? () => list.remove(row.id)
                        : undefined
                    }
                  >
                    <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-4">
                      <TextField
                        label="Name"
                        value={row.name}
                        onChange={(next) => list.change(row.id, { name: next })}
                      />
                      <NumberField
                        label="Share"
                        value={row.share}
                        onChange={(next) =>
                          list.change(row.id, { share: next })
                        }
                        error={share.error}
                        suffix={basis === "percent" ? "%" : undefined}
                        placeholder={basis === "percent" ? "rest" : undefined}
                      />
                      <NumberField
                        label="Purity"
                        value={row.purity}
                        onChange={(next) =>
                          list.change(row.id, { purity: next })
                        }
                        error={purity.error}
                        suffix="%"
                        placeholder="100"
                      />
                      <NumberField
                        label="Price per kg"
                        value={row.price}
                        onChange={(next) =>
                          list.change(row.id, { price: next })
                        }
                        error={price.error}
                      />
                    </div>
                  </RowCard>
                ))}
              </ol>
              <AddRow disabled={list.full} onClick={() => list.add()}>
                Add an ingredient
              </AddRow>
            </fieldset>
            <FigureActions
              onClear={() => {
                clear();
                list.clear(2);
              }}
            />
          </>
        }
        results={
          batch && kilograms ? (
            <>
              <ResultHero
                label="Weigh in altogether"
                value={formatMass(batch.total * 1000)}
                note={`Gives about ${formatMass(finished * 1000)} of finished product`}
              />
              {hasPrice && (
                <ResultRows
                  rows={[
                    {
                      label: "Cost of the ingredients",
                      value: formatNumber(batch.cost, 2),
                      strong: true,
                    },
                    {
                      label: "For each kg of finished product",
                      value: formatNumber(batch.cost / finished, 2),
                      strong: true,
                    },
                  ]}
                />
              )}
              <CheckList checks={checks} />
            </>
          ) : (
            <>
              <ResultEmpty>
                {typeof plan === "string"
                  ? plan
                  : "Enter the batch size and the ingredients"}
              </ResultEmpty>
              <CheckList checks={checks} />
            </>
          )
        }
      />
      {batch && (
        <>
          <FigureTable
            caption="Batch sheet"
            head={head}
            rows={rows}
            note="Weights are of the goods as supplied, corrected for purity. The share is of the pure substance."
          />
          <CopyButton
            label="Copy for a spreadsheet"
            value={[
              [
                "Ingredient",
                "Weigh in (kg)",
                "In the batch (%)",
                ...(hasPrice ? ["Cost"] : []),
              ],
              ...batch.lines.map(({ name, weigh, percent, cost }) => [
                name,
                String(Number(weigh.toPrecision(7))),
                String(Number(percent.toPrecision(6))),
                ...(hasPrice
                  ? [cost === undefined ? "" : cost.toFixed(2)]
                  : []),
              ]),
            ]
              .map((cells) => cells.join("\t"))
              .join("\n")}
          />
        </>
      )}
    </div>
  );
};

export default BatchFormulaCalculator;
