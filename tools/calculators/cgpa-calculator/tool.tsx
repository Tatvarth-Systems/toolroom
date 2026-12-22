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
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber } from "@/lib/money";

import { AddRow, RowCard, useRows } from "../_kit/rows";
import { gradeAverage, GRADES, neededAverage } from "./logic";

const MODES = [
  { value: "sgpa", label: "SGPA from subjects" },
  { value: "cgpa", label: "CGPA from semesters" },
] as const;

const ENTRY = [
  { value: "letters", label: "Letter grades" },
  { value: "points", label: "Grade points" },
] as const;

type Subject = { name: string; credits: string; points: string };
type Semester = { credits: string; sgpa: string };

/** Works out an SGPA from subjects or a CGPA from semesters, and the SGPA needed for a target. */
const CgpaCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("sgpa");
  const [entry, setEntry] =
    useState<(typeof ENTRY)[number]["value"]>("letters");
  const subjects = useRows<Subject>(
    [
      { name: "Mathematics", credits: "4", points: "9" },
      { name: "Physics", credits: "4", points: "8" },
      { name: "Programming", credits: "3", points: "10" },
      { name: "English", credits: "2", points: "7" },
      { name: "Physics lab", credits: "1", points: "9" },
    ],
    { name: "", credits: "", points: "" },
    20,
  );
  const semesters = useRows<Semester>(
    [
      { credits: "20", sgpa: "7.8" },
      { credits: "22", sgpa: "8.1" },
      { credits: "24", sgpa: "8.4" },
    ],
    { credits: "", sgpa: "" },
    14,
  );
  const { figure, clear } = useFigures({ left: "94", target: "8.5" });
  const left = figure("left", { exclusiveMin: true, max: 1000 });
  const target = figure("target", { max: 10 });

  const bySubject = mode === "sgpa";
  const list = bySubject
    ? subjects.rows.map((row, index) => ({
        name: row.name.trim() || `Subject ${index + 1}`,
        credits: readNumber(row.credits, { max: 100 }),
        points: readNumber(row.points, { max: 10 }),
      }))
    : semesters.rows.map((row, index) => ({
        name: `Semester ${index + 1}`,
        credits: readNumber(row.credits, { max: 100 }),
        points: readNumber(row.sgpa, { max: 10 }),
      }));
  // Rows still being filled in are left out and counted in a note.
  const ready = list.flatMap(({ name, credits, points }) =>
    credits.value !== undefined && points.value !== undefined
      ? [{ name, credits: credits.value, points: points.value }]
      : [],
  );
  const skipped = list.length - ready.length;
  const answer = gradeAverage(ready);
  const failed = bySubject
    ? ready.filter(({ credits, points }) => points === 0 && credits > 0).length
    : 0;
  const needed =
    !bySubject &&
    answer &&
    left.number !== undefined &&
    target.number !== undefined
      ? neededAverage(answer, left.number, target.number)
      : undefined;
  const label = bySubject ? "SGPA" : "CGPA";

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
          {bySubject ? (
            <div className="space-y-3">
              <SegmentedControl
                label="How grades are entered"
                options={ENTRY}
                value={entry}
                onChange={setEntry}
              />
              <ul className="space-y-3">
                {subjects.rows.map((row, index) => (
                  <RowCard
                    key={row.id}
                    title={list[index].name}
                    onRemove={
                      subjects.rows.length > 1
                        ? () => subjects.remove(row.id)
                        : undefined
                    }
                  >
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1.4fr]">
                      <TextField
                        label="Subject"
                        className="col-span-2 sm:col-span-1"
                        value={row.name}
                        maxLength={60}
                        onChange={(name) => subjects.change(row.id, { name })}
                      />
                      <NumberField
                        label="Credits"
                        value={row.credits}
                        error={list[index].credits.error}
                        onChange={(credits) =>
                          subjects.change(row.id, { credits })
                        }
                      />
                      {entry === "letters" ? (
                        <Field id={`grade-${row.id}`} label="Grade">
                          <Select
                            id={`grade-${row.id}`}
                            value={row.points}
                            onChange={(event) =>
                              subjects.change(row.id, {
                                points: event.target.value,
                              })
                            }
                            className="h-10 w-full"
                          >
                            <option value="">Choose</option>
                            {GRADES.map(({ letter, points }) => (
                              <option key={letter} value={points}>
                                {letter} ({points})
                              </option>
                            ))}
                            {row.points !== "" &&
                              !GRADES.some(
                                ({ points }) => String(points) === row.points,
                              ) && (
                                <option value={row.points}>{row.points}</option>
                              )}
                          </Select>
                        </Field>
                      ) : (
                        <NumberField
                          label="Grade point"
                          value={row.points}
                          error={list[index].points.error}
                          onChange={(points) =>
                            subjects.change(row.id, { points })
                          }
                        />
                      )}
                    </div>
                  </RowCard>
                ))}
              </ul>
              <AddRow disabled={subjects.full} onClick={() => subjects.add()}>
                Add a subject
              </AddRow>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <ul className="space-y-3">
                  {semesters.rows.map((row, index) => (
                    <RowCard
                      key={row.id}
                      title={list[index].name}
                      onRemove={
                        semesters.rows.length > 1
                          ? () => semesters.remove(row.id)
                          : undefined
                      }
                    >
                      <div className="grid grid-cols-2 gap-3">
                        <NumberField
                          label="SGPA"
                          value={row.sgpa}
                          error={list[index].points.error}
                          onChange={(sgpa) =>
                            semesters.change(row.id, { sgpa })
                          }
                        />
                        <NumberField
                          label="Credits"
                          value={row.credits}
                          error={list[index].credits.error}
                          onChange={(credits) =>
                            semesters.change(row.id, { credits })
                          }
                        />
                      </div>
                    </RowCard>
                  ))}
                </ul>
                <AddRow
                  disabled={semesters.full}
                  onClick={() => semesters.add()}
                >
                  Add a semester
                </AddRow>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField
                  label="Target CGPA"
                  hint="Optional"
                  {...target.props}
                />
                <NumberField
                  label="Credits still to come"
                  hint="Optional, for all the semesters left"
                  {...left.props}
                />
              </div>
            </>
          )}
          <FigureActions
            onClear={() => {
              clear();
              subjects.clear(5);
              semesters.clear(2);
            }}
          />
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label={label}
              value={formatNumber(answer.average)}
              note={
                skipped > 0 &&
                `${skipped} unfinished ${bySubject ? "subject" : "semester"}${skipped === 1 ? "" : "s"} left out`
              }
            />
            <ResultRows
              rows={[
                { label: "Credits", value: formatNumber(answer.credits) },
                { label: "Credit points", value: formatNumber(answer.earned) },
                ...(needed === undefined
                  ? []
                  : [
                      {
                        label: `Average SGPA needed for ${target.number}`,
                        value:
                          needed > 10
                            ? "Out of reach"
                            : needed <= 0
                              ? "Already safe"
                              : formatNumber(needed),
                        strong: true,
                      },
                    ]),
              ]}
            />
            {failed > 0 && (
              <p className="text-sm text-muted">
                {failed === 1
                  ? "A failed subject counts"
                  : "Failed subjects count"}{" "}
                as 0 here. Many universities leave the SGPA blank until it is
                cleared.
              </p>
            )}
            <CopyButton
              value={[
                `${label}: ${formatNumber(answer.average)}`,
                ...ready.map(
                  ({ name, credits, points }) =>
                    `${name}: ${points} (${credits} credits)`,
                ),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {bySubject
              ? "Enter credits and a grade for each subject"
              : "Enter the SGPA and credits of each semester"}
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={[
              {
                label: "Credits × grade points, added up",
                sum: ready
                  .map(({ credits, points }) => `${credits} × ${points}`)
                  .join(" + "),
                result: formatNumber(answer.earned),
              },
              {
                label: "Divide by the credits",
                sum: `${formatNumber(answer.earned)} ÷ ${formatNumber(answer.credits)}`,
                result: formatNumber(answer.average),
              },
              ...(needed === undefined
                ? []
                : [
                    {
                      label: "Average needed from here",
                      sum: `(${target.number} × ${formatNumber(answer.credits + (left.number ?? 0))} − ${formatNumber(answer.earned)}) ÷ ${left.number}`,
                      result: formatNumber(needed),
                    },
                  ]),
            ]}
          />
        )
      }
    />
  );
};

export default CgpaCalculator;
