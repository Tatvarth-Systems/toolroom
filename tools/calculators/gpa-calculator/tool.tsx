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
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber } from "@/lib/money";

import { gradeAverage, neededAverage } from "../_kit/grade-average";
import { AddRow, RowCard, useRows } from "../_kit/rows";
import {
  cumulativeGpa,
  formatGpa,
  gradePoints,
  GRADES,
  LEVELS,
  NOT_COUNTED,
  weightedPoints,
  type LevelId,
} from "./logic";

const MODES = [
  { value: "college", label: "College" },
  { value: "school", label: "High school" },
] as const;

const LEVEL_OPTIONS = LEVELS.map(({ id, name, bonus }) => ({
  value: id,
  label: bonus ? `${name} (+${bonus.toFixed(1)})` : name,
}));

type Course = { name: string; credits: string; grade: string; level: LevelId };

const COLLEGE: readonly Course[] = [
  { name: "Calculus I", credits: "4", grade: "A-", level: "regular" },
  { name: "Chemistry", credits: "4", grade: "B+", level: "regular" },
  { name: "English", credits: "3", grade: "A", level: "regular" },
  { name: "World History", credits: "3", grade: "B", level: "regular" },
  { name: "Chemistry lab", credits: "1", grade: "A", level: "regular" },
];

const SCHOOL: readonly Course[] = [
  { name: "AP Biology", credits: "1", grade: "A", level: "ap" },
  { name: "Honors English", credits: "1", grade: "B", level: "honors" },
  { name: "Algebra II", credits: "1", grade: "A", level: "regular" },
  { name: "US History", credits: "1", grade: "B", level: "regular" },
  { name: "Spanish", credits: "1", grade: "A-", level: "regular" },
];

/** Works out a US GPA for a term, joins it with earlier credits and plans for a target. */
const GpaCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("college");
  const [topIs43, setTopIs43] = useState(false);
  const college = useRows<Course>(
    COLLEGE,
    { name: "", credits: "3", grade: "", level: "regular" },
    20,
  );
  const school = useRows<Course>(
    SCHOOL,
    { name: "", credits: "1", grade: "", level: "regular" },
    20,
  );
  const { figure, clear } = useFigures({
    before: "3.2",
    done: "45",
    target: "3.5",
    left: "60",
  });
  const top = topIs43 ? 4.3 : 4;
  const before = figure("before", { max: top });
  const done = figure("done", { max: 1000 });
  const target = figure("target", { max: top });
  const left = figure("left", { exclusiveMin: true, max: 1000 });

  const isCollege = mode === "college";
  const courses = isCollege ? college : school;
  const list = courses.rows.map((row, index) => ({
    name: row.name.trim() || `Class ${index + 1}`,
    grade: row.grade,
    level: row.level,
    credits: readNumber(row.credits, { max: 100 }),
    points: gradePoints(row.grade, topIs43),
  }));
  const ready = list.flatMap(({ name, grade, level, credits, points }) =>
    credits.value !== undefined && points !== undefined
      ? [{ name, grade, level, credits: credits.value, points }]
      : [],
  );
  const excluded = list.filter(({ grade }) => grade === NOT_COUNTED).length;
  const unfinished = list.length - ready.length - excluded;

  const term = gradeAverage(ready);
  const weighted = isCollege
    ? undefined
    : gradeAverage(
        ready.map(({ credits, points, level }) => ({
          credits,
          points: weightedPoints(points, level),
        })),
      );
  const total =
    isCollege &&
    term &&
    before.number !== undefined &&
    done.number !== undefined &&
    done.number > 0
      ? cumulativeGpa(term, { credits: done.number, gpa: before.number })
      : undefined;
  const base = total ?? term;
  const needed =
    isCollege &&
    base &&
    target.number !== undefined &&
    left.number !== undefined
      ? neededAverage(base, left.number, target.number)
      : undefined;
  const neededText =
    needed === undefined
      ? ""
      : needed > top
        ? "Out of reach"
        : needed <= 0
          ? "Already safe"
          : formatGpa(needed);

  const rows = term
    ? [
        ...(weighted
          ? [{ label: "Weighted GPA", value: formatGpa(weighted.average) }]
          : []),
        ...(total
          ? [
              {
                label: "Cumulative GPA after this term",
                value: formatGpa(total.average),
                strong: true,
              },
            ]
          : []),
        {
          label: isCollege ? "Credits this term" : "Credits counted",
          value: formatNumber(term.credits),
        },
        { label: "Quality points", value: formatNumber(term.earned) },
        ...(neededText
          ? [
              {
                label: `GPA needed from here for ${target.number}`,
                value: neededText,
                strong: true,
              },
            ]
          : []),
      ]
    : [];
  const heroLabel = isCollege ? "Term GPA" : "Unweighted GPA";
  const notes = [
    excluded > 0 && `${excluded} not counted`,
    unfinished > 0 && `${unfinished} unfinished left out`,
  ].filter(Boolean);

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Where you study"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="space-y-3">
            <ul className="space-y-3">
              {courses.rows.map((row, index) => (
                <RowCard
                  key={row.id}
                  title={list[index].name}
                  onRemove={
                    courses.rows.length > 1
                      ? () => courses.remove(row.id)
                      : undefined
                  }
                >
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <TextField
                      label="Class"
                      className={
                        isCollege ? "col-span-2" : "col-span-2 sm:col-span-1"
                      }
                      value={row.name}
                      maxLength={60}
                      onChange={(name) => courses.change(row.id, { name })}
                    />
                    {!isCollege && (
                      <SelectField
                        label="Level"
                        className="col-span-2 sm:col-span-1"
                        options={LEVEL_OPTIONS}
                        value={row.level}
                        onChange={(level) =>
                          courses.change(row.id, { level: level as LevelId })
                        }
                      />
                    )}
                    <NumberField
                      label="Credits"
                      value={row.credits}
                      error={list[index].credits.error}
                      onChange={(credits) =>
                        courses.change(row.id, { credits })
                      }
                    />
                    <SelectField
                      label="Grade"
                      value={row.grade}
                      onChange={(grade) => courses.change(row.id, { grade })}
                      options={[
                        { value: "", label: "Choose" },
                        ...GRADES.map(({ letter }) => ({
                          value: letter,
                          label: `${letter} (${gradePoints(letter, topIs43)?.toFixed(1)})`,
                        })),
                        { value: NOT_COUNTED, label: "P, W or I" },
                      ]}
                    />
                  </div>
                </RowCard>
              ))}
            </ul>
            <AddRow disabled={courses.full} onClick={() => courses.add()}>
              Add a class
            </AddRow>
          </div>
          {isCollege && (
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="GPA before this term"
                hint="Optional"
                {...before.props}
              />
              <NumberField
                label="Credits before this term"
                hint="Optional, only graded credits"
                {...done.props}
              />
              <NumberField
                label="Target GPA"
                hint="Optional"
                {...target.props}
              />
              <NumberField
                label="Credits still to take"
                hint="After this term"
                {...left.props}
              />
            </div>
          )}
          <FigureActions
            onClear={() => {
              clear();
              courses.clear(4);
            }}
          >
            <Checkbox
              label="A+ is worth 4.3 at my school"
              checked={topIs43}
              onChange={(event) => setTopIs43(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        term ? (
          <>
            <ResultHero
              label={heroLabel}
              value={formatGpa(term.average)}
              note={notes.length > 0 && notes.join(", ")}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `${heroLabel}: ${formatGpa(term.average)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
                ...ready.map(
                  ({ name, grade, credits }) =>
                    `${name}: ${grade} (${credits} credits)`,
                ),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter credits and a grade for each class</ResultEmpty>
        )
      }
      working={
        term && (
          <Working
            steps={[
              {
                label: "Credits × grade points, added up",
                sum: ready
                  .map(({ credits, points }) => `${credits} × ${points}`)
                  .join(" + "),
                result: formatNumber(term.earned),
              },
              {
                label: "Divide by the credits",
                sum: `${formatNumber(term.earned)} ÷ ${formatNumber(term.credits)}`,
                result: formatGpa(term.average),
              },
              ...(weighted
                ? [
                    {
                      label: "The same with bonus points",
                      sum: `${formatNumber(weighted.earned)} ÷ ${formatNumber(weighted.credits)}`,
                      result: formatGpa(weighted.average),
                    },
                  ]
                : []),
              ...(total
                ? [
                    {
                      label: "With the credits from before",
                      sum: `(${formatNumber(term.earned)} + ${done.number} × ${before.number}) ÷ ${formatNumber(total.credits)}`,
                      result: formatGpa(total.average),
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

export default GpaCalculator;
