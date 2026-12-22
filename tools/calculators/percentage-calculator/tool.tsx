"use client";

import { useId, useState } from "react";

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
import { Select } from "@/components/ui/select";

import { MODES, solvePercentage, type PercentageMode } from "./logic";

const ANY_NUMBER = { min: -1e15, max: 1e15 };
/** Which box holds a percentage in each kind of question. */
const PERCENT_BOX: Partial<Record<PercentageMode, "a" | "b">> = {
  of: "a",
  adjust: "b",
  whole: "b",
  before: "b",
};

/** Percentage calculator with one form for each of the six questions people ask. */
const PercentageCalculator = () => {
  const modeId = useId();
  const [mode, setMode] = useState<PercentageMode>("of");
  const { figure, clear } = useFigures({ a: "18", b: "2500" });
  const a = figure("a", ANY_NUMBER);
  const b = figure("b", ANY_NUMBER);

  const labels = MODES.find((item) => item.value === mode) ?? MODES[0];
  const solved =
    a.number !== undefined && b.number !== undefined
      ? solvePercentage(mode, a.number, b.number)
      : {};
  const { answer } = solved;

  return (
    <CalculatorLayout
      inputs={
        <>
          <Field id={modeId} label="What do you want to find?">
            <Select
              id={modeId}
              value={mode}
              onChange={(event) =>
                setMode(event.target.value as PercentageMode)
              }
              className="h-10 w-full"
            >
              {MODES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label={labels.first}
              suffix={PERCENT_BOX[mode] === "a" ? "%" : undefined}
              allowNegative
              {...a.props}
            />
            <NumberField
              label={labels.second}
              suffix={PERCENT_BOX[mode] === "b" ? "%" : undefined}
              allowNegative
              {...b.props}
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label={answer.label}
              value={answer.value}
              note={answer.note}
            />
            <ResultRows rows={answer.rows} />
            <CopyButton value={answer.value} label="Copy answer" />
          </>
        ) : (
          <ResultEmpty>
            {solved.error ?? "Enter both numbers to see the answer"}
          </ResultEmpty>
        )
      }
      working={answer && <Working steps={answer.steps} />}
    />
  );
};

export default PercentageCalculator;
