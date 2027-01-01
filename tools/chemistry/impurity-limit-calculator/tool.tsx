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
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import { formatFigures } from "../_kit/amounts";
import { DURATIONS, INTAKES, SOLVENTS } from "./limits";
import { dailyExposure, exposureToPpm, intakeToPpm, totalShare } from "./logic";

type Mode = "nitrosamine" | "solvent" | "other";

const MODES = [
  { value: "nitrosamine", label: "Nitrosamines" },
  { value: "solvent", label: "Residual solvents" },
  { value: "other", label: "Any daily limit" },
] as const;

const SOLVENT_OPTIONS = SOLVENTS.map(({ name, solventClass }) => ({
  value: name,
  label: `${name} (class ${solventClass})`,
}));

/** Writes a limit in ppm, or in ppb when it is small. */
const writePpm = (ppm: number): string =>
  ppm < 1
    ? `${formatFigures(ppm * 1000, 3)} ppb`
    : `${formatFigures(ppm, 4)} ppm`;

/** Limits for one or more nitrosamines from the daily dose. */
const Nitrosamines = () => {
  const [duration, setDuration] = useState<string>("life");
  const { figure, clear } = useFigures({ dose: "300" });
  const list = useRows(
    [
      { kind: "ndma", own: "", found: "38" },
      { kind: "ndea", own: "", found: "44" },
    ],
    { kind: "ndma", own: "", found: "" },
    8,
  );
  const dose = figure("dose", { exclusiveMin: true });
  const factor = DURATIONS.find(({ value }) => value === duration)?.factor ?? 1;
  const read = list.rows.map((row, index) => {
    const own = readNumber(row.own, { exclusiveMin: true });
    const found = readNumber(row.found);
    const known = INTAKES.find(({ value }) => value === row.kind);
    const lifetime = known?.intake ?? own.value;
    const limit =
      lifetime && dose.number
        ? intakeToPpm(lifetime * factor, dose.number)
        : undefined;
    return {
      row,
      own,
      found,
      lifetime,
      limit,
      name: `${index + 1}. ${known?.label.split(",")[0] ?? "Nitrosamine"}`,
      share:
        limit && found.value !== undefined
          ? found.value / 10 / limit
          : undefined,
    };
  });
  const limits = read.flatMap(({ limit }) => (limit ? [limit] : []));
  const strictest = limits.length ? Math.min(...limits) : undefined;
  const shares = read.flatMap(({ share }) =>
    share === undefined ? [] : [share],
  );
  const isWhole =
    read.length > 0 &&
    read.every(
      ({ limit, share, found }) => limit && share !== undefined && !found.error,
    );
  const total = totalShare(shares);
  const isSeveral = read.length > 1;
  const isOver = total.all > 100;
  const checks: Check[] = read.flatMap(({ share, name }) =>
    share === undefined
      ? []
      : [
          {
            level: share > 100 ? ("missing" as const) : ("good" as const),
            text: `${name}: ${formatNumber(share, 1)}% of its limit`,
          },
        ],
  );
  if (isSeveral && isWhole && isOver && total.counted <= 100)
    checks.push({
      level: "advice",
      text: `Without those below 10% of their own limit, the total is ${formatNumber(total.counted, 1)}%. EMA lets you leave them out.`,
    });

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Highest daily dose"
              {...dose.props}
              suffix="mg"
              hint="Of the drug, as the product information gives it"
            />
            <SelectField
              label="Length of treatment"
              value={duration}
              onChange={setDuration}
              options={DURATIONS}
            />
          </div>
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">Nitrosamines</legend>
            <ol className="space-y-3">
              {read.map(({ row, own, found, name }) => (
                <RowCard
                  key={row.id}
                  title={name}
                  onRemove={
                    list.rows.length > 1 ? () => list.remove(row.id) : undefined
                  }
                >
                  <div className="grid items-start gap-3 sm:grid-cols-2">
                    <SelectField
                      label="Acceptable intake a day"
                      value={row.kind}
                      onChange={(kind) => list.change(row.id, { kind })}
                      options={INTAKES}
                    />
                    <NumberField
                      label="Found (optional)"
                      value={row.found}
                      onChange={(next) => list.change(row.id, { found: next })}
                      error={found.error}
                      suffix="ppb"
                    />
                    {row.kind === "own" && (
                      <NumberField
                        label="Intake from the list"
                        value={row.own}
                        onChange={(next) => list.change(row.id, { own: next })}
                        error={own.error}
                        suffix="ng/d"
                      />
                    )}
                  </div>
                </RowCard>
              ))}
            </ol>
            <AddRow disabled={list.full} onClick={() => list.add()}>
              Add a nitrosamine
            </AddRow>
          </fieldset>
          <FigureActions
            onClear={() => {
              clear();
              list.clear(1);
            }}
          />
        </>
      }
      results={
        strictest ? (
          <>
            <ResultHero
              label={isSeveral ? "Strictest single limit" : "Limit"}
              value={writePpm(strictest)}
              note={`${formatFigures(strictest, 3)} ppm, for ${formatFigures(dose.number ?? 0)} mg a day`}
            />
            <ResultRows
              rows={[
                ...read.flatMap(({ limit, name }) =>
                  limit
                    ? [{ label: name, value: writePpm(limit), strong: true }]
                    : [],
                ),
                ...(isSeveral && isWhole
                  ? [
                      {
                        label: "Total of the shares, at most 100%",
                        value: `${formatNumber(total.all, 1)}%`,
                        strong: true,
                      },
                    ]
                  : []),
              ]}
            />
            <CheckList title="What was found" checks={checks} />
            {isSeveral && isWhole && (
              <CheckList
                title="All together"
                checks={[
                  {
                    level: isOver ? "missing" : "good",
                    text: isOver
                      ? "The shares add up to more than 100%, so the total is too high."
                      : "The shares add up to no more than 100%.",
                  },
                ]}
              />
            )}
            {factor > 1 && (
              <p className="text-sm leading-relaxed text-muted">
                The factor for short treatments isn&apos;t automatic. It must
                fit the approved use, and the authority decides.
              </p>
            )}
          </>
        ) : (
          <ResultEmpty>
            Enter the daily dose and choose an acceptable intake
          </ResultEmpty>
        )
      }
      working={
        strictest && (
          <Working
            steps={read.flatMap(({ limit, lifetime, name }) =>
              limit && lifetime
                ? [
                    {
                      label: name,
                      sum: `${formatFigures(lifetime)} ng${factor > 1 ? ` × ${factor}` : ""} ÷ ${formatFigures(dose.number ?? 0)} mg`,
                      result: `${formatFigures(limit, 4)} ppm`,
                    },
                  ]
                : [],
            )}
          />
        )
      }
    />
  );
};

/** Limits for a residual solvent, with the exposure from each component. */
const Solvents = () => {
  const [name, setName] = useState("Acetonitrile");
  const list = useRows(
    [
      { part: "Drug substance", grams: "0.3", ppm: "800" },
      { part: "Excipient 1", grams: "0.9", ppm: "400" },
      { part: "Excipient 2", grams: "3.8", ppm: "800" },
    ],
    { part: "", grams: "", ppm: "" },
    12,
  );
  const solvent = SOLVENTS.find((entry) => entry.name === name) ?? SOLVENTS[0];
  const read = list.rows.map((row) => ({
    row,
    grams: readNumber(row.grams, { exclusiveMin: true }),
    ppm: readNumber(row.ppm),
  }));
  const isDosed = read.every(({ grams }) => grams.value);
  const isTested = isDosed && read.every(({ ppm }) => ppm.value !== undefined);
  const day = dailyExposure(
    read.map(({ grams, ppm }) => ({
      grams: grams.value ?? 0,
      ppm: ppm.value ?? 0,
    })),
  );
  const { exposure, solventClass } = solvent;
  const byDose =
    isDosed && exposure ? exposureToPpm(exposure, day.grams) : undefined;
  const isLarge = isDosed && day.grams > 10;
  const overFirst = read.filter(
    ({ ppm }) => ppm.value !== undefined && ppm.value > solvent.ppm,
  ).length;
  // A tiny margin, because 4.1 mg can come out as 4.1000000001.
  const isOver = exposure
    ? day.milligrams > exposure * (1 + 1e-9)
    : overFirst > 0;
  const checks: Check[] = isTested
    ? [
        {
          // Class 1 has no daily exposure to fall back on.
          level: !overFirst ? "good" : exposure ? "advice" : "missing",
          text: overFirst
            ? `${overFirst} of ${read.length} above the fixed limit of ${formatNumber(solvent.ppm)} ppm.`
            : `All at or below the fixed limit of ${formatNumber(solvent.ppm)} ppm.`,
        },
        ...(exposure
          ? [
              {
                level: isOver ? ("missing" as const) : ("good" as const),
                text: `A day's dose holds ${formatFigures(day.milligrams, 3)} mg. The permitted daily exposure is ${formatFigures(exposure)} mg.`,
              },
            ]
          : []),
      ]
    : [];
  if (isLarge)
    checks.push({
      level: "advice",
      text: "The fixed limit assumes no more than 10 g a day. For this dose, use the limit from the exposure.",
    });

  return (
    <CalculatorLayout
      inputs={
        <>
          <SelectField
            label="Solvent"
            value={name}
            onChange={setName}
            options={SOLVENT_OPTIONS}
          />
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">
              The product, or each part of it
            </legend>
            <ol className="space-y-3">
              {read.map(({ row, grams, ppm }, index) => (
                <RowCard
                  key={row.id}
                  title={row.part.trim() || `Part ${index + 1}`}
                  onRemove={
                    list.rows.length > 1 ? () => list.remove(row.id) : undefined
                  }
                >
                  <div className="grid items-start gap-3 sm:grid-cols-3">
                    <TextField
                      label="Name (optional)"
                      value={row.part}
                      onChange={(part) => list.change(row.id, { part })}
                    />
                    <NumberField
                      label="Taken in a day"
                      value={row.grams}
                      onChange={(next) => list.change(row.id, { grams: next })}
                      error={grams.error}
                      suffix="g"
                    />
                    <NumberField
                      label="Solvent found"
                      value={row.ppm}
                      onChange={(next) => list.change(row.id, { ppm: next })}
                      error={ppm.error}
                      suffix="ppm"
                    />
                  </div>
                </RowCard>
              ))}
            </ol>
            <AddRow disabled={list.full} onClick={() => list.add()}>
              Add a part
            </AddRow>
          </fieldset>
          <FigureActions onClear={() => list.clear(1)} />
        </>
      }
      results={
        <>
          <ResultHero
            label={`Fixed limit for ${name}`}
            value={`${formatNumber(solvent.ppm)} ppm`}
            note={
              solventClass === 1
                ? "Class 1: avoid it. The limit holds where it can't be avoided"
                : solventClass === 2
                  ? "Class 2: limited. Holds for up to 10 g a day"
                  : "Class 3: low toxicity. This is 0.5%, and more needs a reason"
            }
          />
          <ResultRows
            rows={[
              ...(exposure
                ? [
                    {
                      label: "Permitted daily exposure",
                      value: `${formatFigures(exposure)} mg`,
                    },
                  ]
                : []),
              ...(byDose
                ? [
                    {
                      label: `Limit for ${formatFigures(day.grams)} g a day`,
                      value: `${formatFigures(byDose, 3)} ppm`,
                      strong: true,
                    },
                  ]
                : []),
              ...(isTested
                ? [
                    {
                      label: "Found in the product",
                      value: `${formatFigures(day.ppm, 4)} ppm`,
                    },
                    {
                      label: "Found in a day's dose",
                      value: `${formatFigures(day.milligrams, 3)} mg`,
                    },
                  ]
                : []),
            ]}
          />
          <CheckList checks={checks} />
        </>
      }
      working={
        byDose &&
        exposure && (
          <Working
            steps={[
              {
                label: "Limit for the dose",
                sum: `1000 × ${formatFigures(exposure)} mg ÷ ${formatFigures(day.grams)} g`,
                result: `${formatFigures(byDose, 3)} ppm`,
              },
              ...(isTested
                ? [
                    {
                      label: "Solvent in a day's dose",
                      sum: `(${read.map(({ grams, ppm }) => `${formatFigures(grams.value ?? 0)} × ${formatFigures(ppm.value ?? 0)}`).join(" + ")}) ÷ 1000`,
                      result: `${formatFigures(day.milligrams, 3)} mg`,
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

/** Turns any limit per day into a limit in the product. */
const AnyLimit = () => {
  const { figure, clear } = useFigures({
    intake: "1.5",
    dose: "500",
    found: "",
  });
  const intake = figure("intake", { exclusiveMin: true });
  const dose = figure("dose", { exclusiveMin: true });
  const found = figure("found");
  const limit =
    intake.number && dose.number
      ? intakeToPpm(intake.number * 1000, dose.number)
      : undefined;
  const isOver = Boolean(limit && found.number && found.number > limit);

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Most that is allowed in a day"
              {...intake.props}
              suffix="µg"
              hint="1.5 µg is the general threshold for mutagenic impurities"
            />
            <NumberField
              label="Highest daily dose"
              {...dose.props}
              suffix="mg"
            />
            <NumberField
              label="Found (optional)"
              {...found.props}
              suffix="ppm"
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        limit ? (
          <>
            <ResultHero
              label="Limit in the drug"
              value={writePpm(limit)}
              tone={
                found.number === undefined ? "default" : isOver ? "bad" : "good"
              }
              note={
                found.number === undefined
                  ? undefined
                  : isOver
                    ? "What you found is above it"
                    : "What you found is not above it"
              }
            />
            <ResultRows
              rows={[
                {
                  label: "As a percentage",
                  value: `${formatFigures(limit / 10000, 3)}%`,
                },
                {
                  label: "In ppb",
                  value: formatFigures(limit * 1000, 4),
                },
              ]}
            />
          </>
        ) : (
          <ResultEmpty>Enter the daily limit and the dose</ResultEmpty>
        )
      }
      working={
        limit && (
          <Working
            steps={[
              {
                label: "Limit",
                sum: `${formatFigures(intake.number ?? 0)} µg × 1000 ÷ ${formatFigures(dose.number ?? 0)} mg`,
                result: `${formatFigures(limit, 4)} ppm`,
              },
            ]}
          />
        )
      }
    />
  );
};

const ImpurityLimitCalculator = () => {
  const [mode, setMode] = useState<Mode>("nitrosamine");
  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Kind of impurity"
        className="flex-wrap"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      {mode === "nitrosamine" && <Nitrosamines />}
      {mode === "solvent" && <Solvents />}
      {mode === "other" && <AnyLimit />}
    </div>
  );
};

export default ImpurityLimitCalculator;
