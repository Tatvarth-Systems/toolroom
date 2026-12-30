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
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import { formatFigures, formatFixed } from "../_kit/amounts";
import {
  planSample,
  readBod,
  readBottle,
  readCod,
  seedCorrection,
} from "./logic";

type Mode = "bod" | "cod" | "plan";

const MODES = [
  { value: "bod", label: "BOD" },
  { value: "cod", label: "COD" },
  { value: "plan", label: "Plan BOD bottles" },
] as const;

const TESTS = [
  { value: "five", label: "5 days at 20°C (BOD₅)" },
  { value: "three", label: "3 days at 27°C (IS 3025 Part 44)" },
] as const;

const WATERS = [
  { value: "plain", label: "Not seeded" },
  { value: "seeded", label: "Seeded" },
] as const;

const STATES = {
  fine: "Counts",
  little: "Under 2 mg/L used",
  empty: "Under 1 mg/L left",
} as const;

const BLANK_BOTTLE = { sample: "", start: "", end: "" };

/** Writes BOD as IS 3025 asks: one decimal up to 10, whole numbers above. */
const writeBod = (value: number): string =>
  formatNumber(value, value <= 10 ? 1 : 0);

const BodCodCalculator = () => {
  const [mode, setMode] = useState<Mode>("bod");
  const [test, setTest] = useState<"five" | "three">("five");
  const [water, setWater] = useState<"plain" | "seeded">("plain");
  const { figure, clear } = useFigures(
    {
      volume: "300",
      controlUsed: "3.0",
      controlSeed: "15",
      bottleSeed: "3",
      strength: "0.1",
      sample: "20",
      dilution: "1",
      blank: "24.80",
      titre: "18.35",
      second: "18.45",
      expected: "200",
      oxygen: "8.0",
    },
    { volume: "300", dilution: "1" },
  );
  const list = useRows(
    [
      { sample: "3", start: "8.55", end: "6.45" },
      { sample: "6", start: "8.52", end: "4.26" },
      { sample: "12", start: "8.50", end: "0.35" },
    ],
    BLANK_BOTTLE,
    10,
  );

  const volume = figure("volume", { exclusiveMin: true });
  const controlUsed = figure("controlUsed");
  const controlSeed = figure("controlSeed", { exclusiveMin: true });
  const bottleSeed = figure("bottleSeed");
  const strength = figure("strength", { exclusiveMin: true });
  const sample = figure("sample", { exclusiveMin: true });
  const dilution = figure("dilution", { min: 1 });
  const blank = figure("blank", { exclusiveMin: true });
  const titre = figure("titre");
  const second = figure("second");
  const expected = figure("expected", { exclusiveMin: true });
  const oxygen = figure("oxygen", { min: 3, max: 15 });

  const read = list.rows.map((row) => {
    const start = readNumber(row.start, { max: 20 });
    const end = readNumber(row.end, { max: 20 });
    const isRising =
      start.value !== undefined &&
      end.value !== undefined &&
      end.value > start.value;
    return {
      row,
      sample: readNumber(row.sample, {
        exclusiveMin: true,
        max: volume.number,
      }),
      start,
      end: {
        ...end,
        error:
          end.error ??
          (isRising ? "Can't be more than at the start" : undefined),
      },
      isRising,
    };
  });
  const bottles = read.flatMap(({ sample: used, start, end, isRising }) =>
    used.value &&
    start.value !== undefined &&
    end.value !== undefined &&
    !isRising
      ? [{ sample: used.value, start: start.value, end: end.value }]
      : [],
  );
  const correction =
    water === "plain"
      ? 0
      : controlUsed.number !== undefined &&
          controlSeed.number &&
          bottleSeed.number !== undefined
        ? seedCorrection(
            controlUsed.number,
            controlSeed.number,
            bottleSeed.number,
          )
        : undefined;
  const size = volume.number;
  const bod =
    size && correction !== undefined && bottles.length > 0
      ? readBod(bottles, size, correction)
      : undefined;
  const isStuck =
    Boolean(size) &&
    correction !== undefined &&
    bottles.length > 0 &&
    (!bod || bod.value < 0);
  const firstFine =
    size && correction !== undefined
      ? bottles
          .map((bottle) => ({
            ...bottle,
            ...readBottle(bottle, size, correction),
          }))
          .find(({ state }) => state === "fine")
      : undefined;

  const isTitreHigh =
    blank.number !== undefined &&
    Math.max(titre.number ?? 0, second.number ?? 0) > blank.number;
  const titres = [titre.number, second.number].filter(
    (value) => value !== undefined,
  );
  const meanTitre =
    titres.reduce((sum, value) => sum + value, 0) / titres.length;
  const cod =
    blank.number &&
    strength.number &&
    sample.number &&
    dilution.number &&
    titres.length &&
    !titre.error &&
    !second.error &&
    !isTitreHigh
      ? readCod(
          blank.number,
          meanTitre,
          strength.number,
          sample.number,
          dilution.number,
        )
      : undefined;

  const plan =
    expected.number && size && oxygen.number
      ? planSample(expected.number, size, oxygen.number)
      : undefined;
  const days = test === "five" ? "BOD₅ at 20°C" : "BOD, 3 days at 27°C";

  /** The size of the bottles, which two modes ask for. */
  const bottleField = (
    <NumberField label="Size of the bottle" {...volume.props} suffix="mL" />
  );

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to work out"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          {mode === "bod" && (
            <>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <SelectField
                  label="Test"
                  value={test}
                  onChange={(value) => setTest(value as typeof test)}
                  options={TESTS}
                />
                {bottleField}
              </div>
              <SelectField
                label="Dilution water"
                value={water}
                onChange={(value) => setWater(value as typeof water)}
                options={WATERS}
              />
              {water === "seeded" && (
                <div className="grid items-start gap-3 sm:grid-cols-3">
                  <NumberField
                    label="Oxygen used in the seed control"
                    {...controlUsed.props}
                    suffix="mg/L"
                  />
                  <NumberField
                    label="Seed in the control"
                    {...controlSeed.props}
                    suffix="mL"
                  />
                  <NumberField
                    label="Seed in each bottle"
                    {...bottleSeed.props}
                    suffix="mL"
                  />
                </div>
              )}
              <ul className="space-y-3">
                {read.map(({ row, sample: used, start, end }, index) => (
                  <RowCard
                    key={row.id}
                    title={`Bottle ${index + 1}`}
                    onRemove={
                      read.length > 1 ? () => list.remove(row.id) : undefined
                    }
                  >
                    <div className="grid items-start gap-3 sm:grid-cols-3">
                      <NumberField
                        label="Sample"
                        value={row.sample}
                        onChange={(value) =>
                          list.change(row.id, { sample: value })
                        }
                        error={used.error}
                        suffix="mL"
                      />
                      <NumberField
                        label="Oxygen at the start"
                        value={row.start}
                        onChange={(value) =>
                          list.change(row.id, { start: value })
                        }
                        error={start.error}
                        suffix="mg/L"
                      />
                      <NumberField
                        label="Oxygen at the end"
                        value={row.end}
                        onChange={(value) =>
                          list.change(row.id, { end: value })
                        }
                        error={end.error}
                        suffix="mg/L"
                      />
                    </div>
                  </RowCard>
                ))}
              </ul>
              <AddRow disabled={list.full} onClick={() => list.add()}>
                Add a bottle
              </AddRow>
            </>
          )}
          {mode === "cod" && (
            <>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <NumberField
                  label="Strength of the FAS"
                  {...strength.props}
                  suffix="N"
                  hint="Ferrous ammonium sulphate; N and M are the same here"
                />
                <NumberField
                  label="Sample taken"
                  {...sample.props}
                  suffix="mL"
                />
                <NumberField
                  label="FAS for the blank"
                  {...blank.props}
                  suffix="mL"
                />
                <NumberField
                  label="Sample was diluted"
                  {...dilution.props}
                  suffix="times"
                  hint="1 if you took it undiluted"
                />
                <NumberField
                  label="FAS for the sample"
                  {...titre.props}
                  error={
                    titre.error ??
                    (isTitreHigh ? "Can't be more than the blank" : undefined)
                  }
                  suffix="mL"
                />
                <NumberField
                  label="FAS for the duplicate (optional)"
                  {...second.props}
                  suffix="mL"
                />
              </div>
            </>
          )}
          {mode === "plan" && (
            <>
              <NumberField
                label="BOD you expect"
                {...expected.props}
                suffix="mg/L"
                hint="From earlier results. It can't be more than the COD"
              />
              <div className="grid items-start gap-3 sm:grid-cols-2">
                {bottleField}
                <NumberField
                  label="Oxygen at the start"
                  {...oxygen.props}
                  suffix="mg/L"
                />
              </div>
            </>
          )}
          <FigureActions
            onClear={() => {
              clear();
              list.clear(2);
            }}
          />
        </>
      }
      results={
        mode === "bod" ? (
          bod && bod.value >= 0 ? (
            <>
              <ResultHero
                label={days}
                value={`${bod.sign ? `${bod.sign} ` : ""}${writeBod(bod.value)} mg/L`}
                note={
                  bod.sign === "<"
                    ? "Too little oxygen was used. Take more sample"
                    : bod.sign === ">"
                      ? "The oxygen ran out. Take less sample"
                      : `Mean of ${bod.count} ${bod.count === 1 ? "bottle" : "bottles"} that ${bod.count === 1 ? "counts" : "count"}`
                }
              />
              {bod.count > 0 && bod.count < bottles.length && (
                <p className="text-sm leading-relaxed text-muted">
                  A bottle counts when it used at least 2 mg/L of oxygen and had
                  at least 1 mg/L left.
                </p>
              )}
            </>
          ) : (
            <ResultEmpty>
              {isStuck
                ? "No bottle can be used: check the readings and the seed"
                : "Enter a bottle with its oxygen readings"}
            </ResultEmpty>
          )
        ) : mode === "cod" ? (
          cod !== undefined ? (
            <>
              <ResultHero
                label="COD"
                value={`${formatNumber(cod, 0)} mg/L`}
                note="As oxygen, O₂"
              />
              {titres.length > 1 &&
                strength.number &&
                sample.number &&
                blank.number && (
                  <ResultRows
                    rows={titres.map((value, index) => ({
                      label: index ? "Duplicate" : "Sample",
                      value: `${formatNumber(readCod(blank.number!, value, strength.number!, sample.number!, dilution.number), 0)} mg/L`,
                    }))}
                  />
                )}
            </>
          ) : (
            <ResultEmpty>Enter both titres to see the COD</ResultEmpty>
          )
        ) : plan ? (
          <>
            <ResultHero
              label="Sample for each bottle"
              value={
                plan.isClean
                  ? "Fill it with sample"
                  : `${formatFigures(plan.least, 2)} to ${formatFigures(plan.most, 2)} mL`
              }
              note={
                plan.isClean
                  ? "This water is too clean to dilute, and may read under 2 mg/L"
                  : "Uses at least 2 mg/L of oxygen and leaves at least 1"
              }
            />
            {!plan.isClean && (
              <ResultRows
                rows={[
                  {
                    label: "First bottle",
                    value: `${formatFigures(plan.least * 1.2 > plan.most ? plan.least : plan.least * 1.2, 2)} mL`,
                  },
                  {
                    label: "Second bottle",
                    value: `${formatFigures(Math.sqrt(plan.least * plan.most), 2)} mL`,
                  },
                  {
                    label: "Third bottle",
                    value: `${formatFigures(Math.max(plan.most * 0.85, plan.least), 2)} mL`,
                  },
                ]}
              />
            )}
            <p className="text-sm leading-relaxed text-muted">
              If you know little about the water, spread the volumes wider and
              set up more bottles.
            </p>
          </>
        ) : (
          <ResultEmpty>
            Enter the BOD you expect to plan the bottles
          </ResultEmpty>
        )
      }
      working={
        mode === "bod" && size && correction !== undefined && bottles.length ? (
          <div className="space-y-5">
            <FigureTable
              caption="Every bottle"
              head={["Sample", "Oxygen used", "BOD", "Use it?"]}
              rows={bottles.map((bottle) => {
                const {
                  used,
                  bod: value,
                  state,
                } = readBottle(bottle, size, correction);
                return [
                  `${formatFigures(bottle.sample, 4)} mL`,
                  `${formatFixed(used, 2)} mg/L`,
                  `${formatNumber(value, 1)} mg/L`,
                  STATES[state],
                ];
              })}
            />
            {firstFine && (
              <Working
                steps={[
                  ...(water === "seeded"
                    ? [
                        {
                          label: "Oxygen used by the seed",
                          sum: `${formatNumber(controlUsed.number ?? 0, 2)} ÷ ${formatNumber(controlSeed.number ?? 0, 2)} mL × ${formatNumber(bottleSeed.number ?? 0, 2)} mL`,
                          result: `${formatFixed(correction, 2)} mg/L`,
                        },
                      ]
                    : []),
                  {
                    label: "Oxygen used by the sample",
                    sum: `${formatNumber(firstFine.start, 2)} − ${formatNumber(firstFine.end, 2)}${correction ? ` − ${formatFixed(correction, 2)}` : ""}`,
                    result: `${formatFixed(firstFine.used - correction, 2)} mg/L`,
                  },
                  {
                    label: "Times the dilution",
                    sum: `${formatFixed(firstFine.used - correction, 2)} × ${formatNumber(size, 1)} ÷ ${formatNumber(firstFine.sample, 2)} mL`,
                    result: `${formatNumber(firstFine.bod, 1)} mg/L`,
                  },
                ]}
              />
            )}
          </div>
        ) : (
          mode === "cod" &&
          cod !== undefined && (
            <Working
              steps={[
                {
                  label: "FAS saved by the sample",
                  sum: `${formatFixed(blank.number ?? 0, 2, 3)} − ${formatFixed(meanTitre, 2, 3)}${titres.length > 1 ? " (mean)" : ""}`,
                  result: `${formatFixed((blank.number ?? 0) - meanTitre, 2, 3)} mL`,
                },
                {
                  label: "COD",
                  sum: `${formatFixed((blank.number ?? 0) - meanTitre, 2, 3)} × ${formatNumber(strength.number ?? 0, 5)} N × 8000 ÷ ${formatNumber(sample.number ?? 0, 2)} mL${dilution.number === 1 ? "" : ` × ${formatNumber(dilution.number ?? 1, 2)}`}`,
                  result: `${formatNumber(cod, 1)} mg/L`,
                },
              ]}
            />
          )
        )
      }
    />
  );
};

export default BodCodCalculator;
