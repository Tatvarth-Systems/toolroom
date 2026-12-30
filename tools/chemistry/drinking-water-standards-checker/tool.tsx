"use client";

import { useState } from "react";
import { X } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";

import { formatFigures } from "../_kit/amounts";
import { SafetyNote } from "../_kit/safety-note";
import {
  parameterOf,
  PARAMETERS,
  STANDARDS,
  type Parameter,
  type StandardId,
} from "./limits";
import {
  compareGroups,
  compareReading,
  formsOf,
  readReading,
  toLimitUnit,
  writeLimit,
  type Finding,
  type Reading,
} from "./logic";

type Row = { id: string; text: string; form?: string };

const EXAMPLE: readonly Row[] = [
  { id: "ph", text: "7.6" },
  { id: "tds", text: "820" },
  { id: "hardness", text: "310" },
  { id: "chloride", text: "140" },
  { id: "fluoride", text: "1.8" },
  { id: "nitrate", text: "38" },
  { id: "arsenic", text: "<0.005" },
  { id: "ecoli", text: "0" },
];

/** Writes a limit with its unit. */
const withUnit = (parameter: Parameter, standard: StandardId): string => {
  const limit = writeLimit(parameter, standard);
  return parameter.unit && parameter.unit !== "in 100 mL"
    ? `${limit} ${parameter.unit}`
    : limit;
};

/** Writes a reading in the unit of the limits. */
const writeReading = ({ value, isBelow }: Reading): string =>
  `${isBelow ? "<" : ""}${formatFigures(value, 4)}`;

const DrinkingWaterStandardsChecker = () => {
  const [standard, setStandard] = useState<StandardId>("is");
  const [rows, setRows] = useState(EXAMPLE);

  /** Changes one row. */
  const change = (id: string, patch: Partial<Row>) =>
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );

  const read = rows.map((row) => {
    const parameter = parameterOf(row.id);
    const forms = formsOf(parameter);
    const form = forms.find(({ value }) => value === row.form) ?? forms[0];
    const { reading, error } = readReading(row.text);
    return {
      row,
      parameter,
      forms,
      form,
      error,
      reading: reading && toLimitUnit(reading, form.size),
    };
  });
  const entries = read.flatMap(({ parameter, reading }) =>
    reading ? [{ id: parameter.id, parameter, reading }] : [],
  );
  const magnesium = entries.find(({ id }) => id === "magnesium")?.reading.value;
  const results = entries.map((entry) => ({
    ...entry,
    finding: compareReading(
      entry.parameter,
      standard,
      entry.reading,
      magnesium,
    ),
  }));
  const groups = compareGroups(entries, standard);
  /** Counts the findings of one kind. */
  const count = (finding: Finding) =>
    results.filter((result) => result.finding === finding).length;
  const outside = count("outside");
  const relaxed = count("relaxed");
  const unknown = count("unknown");
  const compared = results.length - count("none");
  const rest = PARAMETERS.filter(
    ({ id }) => !rows.some((row) => row.id === id),
  );

  /** Puts a finding into words; figures within the limit need none. */
  const describe = (parameter: Parameter, finding: Finding): Check[] => {
    const limit = withUnit(parameter, standard);
    if (finding === "outside")
      return [
        {
          level: "missing",
          text: `${parameter.label} is outside the limit: ${limit}`,
        },
      ];
    if (finding === "relaxed")
      return [
        {
          level: "advice",
          text: `${parameter.label} is above the acceptable limit. It is tolerated only where there is no other source`,
        },
      ];
    if (finding === "unknown")
      return [
        {
          level: "advice",
          text: `${parameter.label}: the detection limit is too high to compare with ${limit}`,
        },
      ];
    if (finding === "none")
      return [
        {
          level: "advice",
          text: `${parameter.label}: this list gives no single figure for it`,
        },
      ];
    return [];
  };
  const checks: Check[] = [
    ...results.flatMap(({ parameter, finding }) =>
      describe(parameter, finding),
    ),
    ...groups.map((text): Check => ({ level: "missing", text })),
  ].sort(
    (a, b) => Number(b.level === "missing") - Number(a.level === "missing"),
  );
  const notes = results.flatMap(({ parameter }) => {
    const note = parameter.limits[standard]?.note;
    return note ? [{ label: parameter.label, note }] : [];
  });

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <SelectField
              label="Compare with"
              value={standard}
              onChange={(value) => setStandard(value as StandardId)}
              options={STANDARDS}
            />
            <ul className="space-y-3">
              {read.map(({ row, parameter, forms, form, error }) => (
                <li
                  key={row.id}
                  className="grid grid-cols-[minmax(0,1fr)_7.5rem_2.25rem] items-start gap-2"
                >
                  <NumberField
                    label={parameter.label}
                    value={row.text}
                    onChange={(text) => change(row.id, { text })}
                    error={error}
                    hint={
                      parameter.limits[standard]
                        ? `Limit: ${withUnit(parameter, standard)}`
                        : "No single figure in this list"
                    }
                    // "<" has to be typed too, so the plain keyboard is needed.
                    allowNegative
                  />
                  {forms.length > 1 ? (
                    <SelectField
                      label="Unit"
                      value={form.value}
                      onChange={(value) => change(row.id, { form: value })}
                      options={forms}
                    />
                  ) : (
                    <p className="mt-9 text-sm text-muted">{parameter.unit}</p>
                  )}
                  {rows.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="mt-7"
                      aria-label={`Remove ${parameter.label}`}
                      onClick={() =>
                        setRows((current) =>
                          current.filter(({ id }) => id !== row.id),
                        )
                      }
                    >
                      <X aria-hidden="true" />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            {rest.length > 0 && (
              <SelectField
                label="Add a test"
                value=""
                onChange={(id) =>
                  id && setRows((current) => [...current, { id, text: "" }])
                }
                options={[
                  { value: "", label: `Choose from ${rest.length} more` },
                  ...rest.map(({ id, label }) => ({ value: id, label })),
                ]}
              />
            )}
            <FigureActions
              onClear={() =>
                setRows((current) =>
                  current.map((row) => ({ ...row, text: "" })),
                )
              }
            />
          </>
        }
        results={
          compared > 0 ? (
            <>
              <ResultHero
                label={STANDARDS.find(({ value }) => value === standard)!.label}
                value={
                  outside + groups.length > 0
                    ? outside
                      ? `${outside} of ${compared} outside`
                      : "Outside together"
                    : relaxed
                      ? `${relaxed} of ${compared} above acceptable`
                      : unknown
                        ? `${unknown} of ${compared} unclear`
                        : `All ${compared} within`
                }
                note={
                  relaxed && outside
                    ? `${relaxed} more only where there is no other source`
                    : "Of the figures you entered"
                }
                tone={
                  outside + groups.length > 0
                    ? "bad"
                    : relaxed || unknown
                      ? "default"
                      : "good"
                }
              />
              <CheckList title="What to look at" checks={checks} />
              {notes.length > 0 && (
                <section
                  aria-label="Notes on these limits"
                  className="space-y-2"
                >
                  <h2 className="font-sans text-sm font-medium tracking-normal">
                    Notes on these limits
                  </h2>
                  <ul className="space-y-1.5 text-sm leading-relaxed text-muted">
                    {notes.map(({ label, note }) => (
                      <li key={label}>
                        <span className="font-medium">{label}:</span> {note}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <SafetyNote>
                This compares numbers. It can&apos;t tell that water is safe to
                drink, because a germ or poison that nobody tested for
                doesn&apos;t show here. Ask your lab or health authority.
              </SafetyNote>
            </>
          ) : (
            <ResultEmpty>
              {results.length > 0
                ? "This list has no limit for these tests"
                : "Enter the figures from your lab report"}
            </ResultEmpty>
          )
        }
      />
      {results.length > 0 && (
        <FigureTable
          caption="All four lists side by side"
          head={["Test", "Yours", ...STANDARDS.map(({ short }) => short)]}
          rows={results.map(({ parameter, reading }) => [
            `${parameter.label}${parameter.unit && parameter.unit !== "in 100 mL" ? `, ${parameter.unit}` : ""}`,
            writeReading(reading),
            ...STANDARDS.map(({ value }) => writeLimit(parameter, value)),
          ])}
          note="A figure in brackets is India's limit where there is no other source. A dash means that the list sets no limit."
        />
      )}
    </div>
  );
};

export default DrinkingWaterStandardsChecker;
