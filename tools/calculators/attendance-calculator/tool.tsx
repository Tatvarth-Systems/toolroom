"use client";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { formatNumber, formatPercent } from "@/lib/money";

import { checkAttendance, planTerm } from "./logic";

/** Writes a number of classes. */
const classes = (count: number): string =>
  `${formatNumber(count)} ${count === 1 ? "class" : "classes"}`;

/** Shows how many classes can be missed, or must be attended, to keep to a required attendance. */
const AttendanceCalculator = () => {
  const { figure, clear } = useFigures(
    { attended: "42", held: "60", required: "75", left: "30" },
    { required: "75" },
  );
  const held = figure("held", { min: 1, max: 10_000, integer: true });
  const attended = figure("attended", {
    max: held.number ?? 10_000,
    integer: true,
  });
  const required = figure("required", { exclusiveMin: true, max: 100 });
  const left = figure("left", { max: 10_000, integer: true });

  const answer =
    held.number !== undefined &&
    attended.number !== undefined &&
    required.number !== undefined
      ? {
          held: held.number,
          attended: attended.number,
          required: required.number,
          ...checkAttendance(attended.number, held.number, required.number),
        }
      : undefined;
  const plan =
    answer && left.number
      ? {
          left: left.number,
          ...planTerm(
            answer.attended,
            answer.held,
            left.number,
            answer.required,
          ),
        }
      : undefined;

  const message =
    answer &&
    (answer.ok
      ? answer.canMiss > 0
        ? `You can miss the next ${classes(answer.canMiss)} and stay at ${answer.required}% or above`
        : `You are just at the limit. Missing the next class takes you below ${answer.required}%`
      : answer.mustAttend === undefined
        ? "100% can't be reached once a class is missed"
        : `Attend the next ${classes(answer.mustAttend)} without a miss to reach ${answer.required}%`);
  const rows = plan && [
    { label: "Classes left this term", value: formatNumber(plan.left) },
    ...(plan.possible
      ? [
          {
            label: "Of these, attend at least",
            value: formatNumber(plan.attend),
            strong: true,
          },
          {
            label: "You can miss",
            value: formatNumber(plan.miss),
            strong: true,
          },
        ]
      : []),
    { label: "If you attend them all", value: formatPercent(plan.best) },
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Classes attended" {...attended.props} />
            <NumberField label="Classes held so far" {...held.props} />
            <NumberField
              label="Attendance required"
              suffix="%"
              {...required.props}
            />
            <NumberField
              label="Classes left this term"
              hint="Optional"
              {...left.props}
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label="Your attendance"
              value={formatPercent(answer.percent)}
              note={message}
              tone={answer.ok ? "good" : "bad"}
            />
            {rows && <ResultRows rows={rows} />}
            {plan && !plan.possible && (
              <p className="text-sm text-muted">
                {`Even with every class left you would end at ${formatPercent(plan.best)}. Ask your college early about medical or other relief.`}
              </p>
            )}
            <CopyButton
              value={[
                `Attendance: ${formatPercent(answer.percent)} (${answer.attended} of ${answer.held})`,
                message,
                ...(rows ?? []).map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the classes held and attended</ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={[
              {
                label: "Attendance so far",
                sum: `${answer.attended} ÷ ${answer.held} × 100`,
                result: formatPercent(answer.percent),
              },
              ...(answer.ok
                ? [
                    {
                      label: "Classes you can miss in a row, rounded down",
                      sum: `${answer.attended} × 100 ÷ ${answer.required} − ${answer.held}`,
                      result: classes(answer.canMiss),
                    },
                  ]
                : answer.mustAttend === undefined
                  ? []
                  : [
                      {
                        label: "Classes to attend in a row, rounded up",
                        sum: `(${answer.required} × ${answer.held} − 100 × ${answer.attended}) ÷ (100 − ${answer.required})`,
                        result: classes(answer.mustAttend),
                      },
                    ]),
              ...(plan?.possible
                ? [
                    {
                      label: "Classes to attend by the end of term, rounded up",
                      sum: `${answer.required}% × ${answer.held + plan.left} − ${answer.attended}`,
                      result: classes(plan.attend),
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

export default AttendanceCalculator;
