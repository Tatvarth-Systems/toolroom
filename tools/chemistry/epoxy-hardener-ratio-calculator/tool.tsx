"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import { formatFigures, formatMass } from "../_kit/amounts";
import { SafetyNote } from "../_kit/safety-note";
import {
  amineEquivalent,
  mixEew,
  partsByVolume,
  partsPerHundred,
  splitBatch,
} from "./logic";

type Source = "known" | "amine";

const SOURCES = [
  { value: "known", label: "Hardener by AHEW" },
  { value: "amine", label: "Hardener is a pure amine" },
] as const;

type Row = { name: string; parts: string; eew: string };

const EpoxyHardenerRatioCalculator = () => {
  const [source, setSource] = useState<Source>("known");
  const { figure, clear } = useFigures(
    {
      ahew: "60",
      mass: "170.3",
      hydrogens: "4",
      share: "100",
      batch: "500",
      resinDensity: "",
      hardenerDensity: "",
    },
    { share: "100" },
  );
  const list = useRows<Row>(
    [{ name: "Liquid epoxy resin", parts: "100", eew: "190" }],
    { name: "", parts: "", eew: "" },
    8,
  );

  const ahew = figure("ahew", { exclusiveMin: true });
  const mass = figure("mass", { exclusiveMin: true });
  const hydrogens = figure("hydrogens", { min: 1, max: 50, integer: true });
  const share = figure("share", { min: 50, max: 150 });
  const batch = figure("batch", { exclusiveMin: true });
  const resinDensity = figure("resinDensity", { exclusiveMin: true, max: 5 });
  const hardenerDensity = figure("hardenerDensity", {
    exclusiveMin: true,
    max: 5,
  });

  const read = list.rows.map((row) => ({
    row,
    parts: readNumber(row.parts, { exclusiveMin: true }),
    eew: readNumber(row.eew, { exclusiveMin: true }),
  }));
  const isWrong = read.some(
    ({ row, parts, eew }) =>
      Boolean(parts.error || eew.error) || (row.eew.trim() && !parts.value),
  );
  const components = read.flatMap(({ parts, eew }) =>
    parts.value ? [{ parts: parts.value, eew: eew.value }] : [],
  );
  const mix = mixEew(components);
  const equivalent =
    source === "known"
      ? ahew.number
      : mass.number && hydrogens.number
        ? amineEquivalent(mass.number, hydrogens.number)
        : undefined;
  const parts =
    !isWrong && mix.eew && equivalent && share.number
      ? partsPerHundred(equivalent, mix.eew, share.number)
      : undefined;
  const split = parts && batch.number && splitBatch(batch.number, parts);
  const volume =
    parts &&
    resinDensity.number &&
    hardenerDensity.number &&
    partsByVolume(parts, resinDensity.number, hardenerDensity.number);
  const isMix = components.length > 1;
  const resin = isMix ? "resin mix" : "resin";

  return (
    <CalculatorLayout
      inputs={
        <>
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">Resin side</legend>
            <ol className="space-y-3">
              {read.map(({ row, parts: weight, eew }, index) => (
                <RowCard
                  key={row.id}
                  title={row.name.trim() || `Part ${index + 1}`}
                  onRemove={
                    list.rows.length > 1 ? () => list.remove(row.id) : undefined
                  }
                >
                  <div className="grid items-start gap-3 sm:grid-cols-3">
                    <TextField
                      label="Name (optional)"
                      value={row.name}
                      onChange={(name) => list.change(row.id, { name })}
                    />
                    <NumberField
                      label="Parts by weight"
                      value={row.parts}
                      onChange={(next) => list.change(row.id, { parts: next })}
                      error={weight.error}
                    />
                    <NumberField
                      label="EEW"
                      value={row.eew}
                      onChange={(next) => list.change(row.id, { eew: next })}
                      error={eew.error}
                      hint="Blank for a filler"
                    />
                  </div>
                </RowCard>
              ))}
            </ol>
            <AddRow disabled={list.full} onClick={() => list.add()}>
              Add a resin, diluent or filler
            </AddRow>
          </fieldset>
          <SegmentedControl
            label="Hardener"
            options={SOURCES}
            value={source}
            onChange={setSource}
          />
          {source === "known" ? (
            <NumberField
              label="AHEW of the hardener"
              {...ahew.props}
              suffix="g/eq"
              hint="Amine hydrogen equivalent weight, from its data sheet"
            />
          ) : (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField label="Molar mass" {...mass.props} suffix="g/mol" />
              <NumberField
                label="Active hydrogens"
                {...hydrogens.props}
                hint="H on nitrogen: 2 for each NH₂, 1 for each NH"
              />
            </div>
          )}
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Share of the exact amount"
              {...share.props}
              suffix="%"
              hint="100 unless the maker advises another"
            />
            <NumberField
              label="Batch, both together"
              {...batch.props}
              suffix="g"
            />
            <NumberField
              label="Density, resin (optional)"
              {...resinDensity.props}
              suffix="g/mL"
              hint="Of the finished mix"
            />
            <NumberField
              label="Density, hardener (optional)"
              {...hardenerDensity.props}
              suffix="g/mL"
              hint="Both give the ratio by volume"
            />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              list.clear(1);
            }}
          />
        </>
      }
      results={
        parts && mix.eew && equivalent ? (
          <>
            <ResultHero
              label={`Hardener for 100 parts of ${resin}`}
              value={`${formatFigures(parts, 4)} parts`}
              note={
                isMix
                  ? "By weight. The parts are of the whole mix, fillers included"
                  : "By weight, also called phr"
              }
            />
            <ResultRows
              rows={[
                ...(split
                  ? [
                      {
                        label: `${isMix ? "Resin mix" : "Resin"} for the batch`,
                        value: formatMass(split.resin, 4),
                        strong: true,
                      },
                      {
                        label: "Hardener for the batch",
                        value: formatMass(split.hardener, 4),
                        strong: true,
                      },
                    ]
                  : []),
                ...(volume
                  ? [
                      {
                        label: "By volume, for 100 of resin",
                        value: formatFigures(volume, 4),
                      },
                    ]
                  : []),
                ...(isMix
                  ? [
                      {
                        label: "EEW of the mix",
                        value: `${formatFigures(mix.eew, 4)} g/eq`,
                      },
                    ]
                  : []),
                {
                  label: "Epoxy value",
                  value: `${formatFigures(100 / mix.eew, 3)} eq/100 g`,
                },
                ...(source === "amine"
                  ? [
                      {
                        label: "AHEW of the amine",
                        value: `${formatFigures(equivalent, 4)} g/eq`,
                      },
                    ]
                  : []),
              ]}
            />
            <SafetyNote>
              A large pot of mixed epoxy heats itself and can smoke or catch
              fire. Mix small batches and spread them soon. Keep resin and
              hardener off your skin, as both can cause an allergy for life.
            </SafetyNote>
          </>
        ) : (
          <ResultEmpty>
            Enter the parts and EEW of a resin, and the hardener
          </ResultEmpty>
        )
      }
      working={
        parts &&
        mix.eew &&
        equivalent && (
          <Working
            steps={[
              ...(isMix
                ? [
                    {
                      label: "EEW of the mix",
                      sum: `${formatFigures(mix.total)} ÷ (${components
                        .filter(({ eew }) => eew)
                        .map(
                          (part) =>
                            `${formatFigures(part.parts)} ÷ ${formatFigures(part.eew ?? 0)}`,
                        )
                        .join(" + ")})`,
                      result: formatFigures(mix.eew, 4),
                    },
                  ]
                : []),
              ...(source === "amine"
                ? [
                    {
                      label: "AHEW",
                      sum: `${formatFigures(mass.number ?? 0)} ÷ ${hydrogens.number}`,
                      result: formatFigures(equivalent, 4),
                    },
                  ]
                : []),
              {
                label: `Parts for 100 parts of ${resin}`,
                sum: `${formatFigures(equivalent, 4)} × ${formatNumber(share.number ?? 0, 1)} ÷ ${formatFigures(mix.eew, 4)}`,
                result: formatFigures(parts, 4),
              },
              ...(split
                ? [
                    {
                      label: `${isMix ? "Resin mix" : "Resin"} for the batch`,
                      sum: `${formatFigures(batch.number ?? 0)} g × 100 ÷ (100 + ${formatFigures(parts, 4)})`,
                      result: `${formatFigures(split.resin, 4)} g`,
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

export default EpoxyHardenerRatioCalculator;
