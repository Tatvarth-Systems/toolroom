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
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, formatPercent, roundTo } from "@/lib/money";

import { asDecimal, divide, parseRational } from "../_kit/rational";
import {
  parseRatio,
  shareAmount,
  showRational,
  simplifyRatio,
  solveProportion,
  type ProportionKey,
} from "./logic";

const MODES = [
  { value: "simplify", label: "Simplify" },
  { value: "share", label: "Share an amount" },
  { value: "solve", label: "Find a missing number" },
] as const;

const GAPS: readonly { key: ProportionKey; label: string }[] = [
  { key: "a", label: "First" },
  { key: "b", label: "Second" },
  { key: "c", label: "Third" },
  { key: "d", label: "Fourth" },
];

/** Form that finds the missing number in a : b = c : d. */
const ProportionForm = () => {
  const [fields, setFields] = useState({ a: "2", b: "3", c: "10", d: "" });
  const read = {
    a: parseRational(fields.a),
    b: parseRational(fields.b),
    c: parseRational(fields.c),
    d: parseRational(fields.d),
  };
  const broken = GAPS.some(({ key }) => read[key].error);
  const solved = broken
    ? {}
    : solveProportion({
        a: read.a.value,
        b: read.b.value,
        c: read.c.value,
        d: read.d.value,
      });
  const answer = solved.value && showRational(solved.value);
  /** Writes one side of the ratio, with the found number in its place. */
  const side = (key: ProportionKey): string =>
    (key === solved.missing && answer) || fields[key].trim();

  return (
    <CalculatorLayout
      inputs={
        <>
          <p className="text-sm text-muted">
            First : Second = Third : Fourth. Leave the one you want blank.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {GAPS.map(({ key, label }) => (
              <TextField
                key={key}
                label={label}
                value={fields[key]}
                inputMode="decimal"
                placeholder="?"
                error={read[key].error}
                onChange={(value) =>
                  setFields((current) => ({ ...current, [key]: value }))
                }
              />
            ))}
          </div>
          <FigureActions
            onClear={() => setFields({ a: "", b: "", c: "", d: "" })}
          />
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label="Missing number"
              value={answer}
              note={`${side("a")} : ${side("b")} = ${side("c")} : ${side("d")}`}
            />
            <CopyButton value={answer} label="Copy answer" />
          </>
        ) : (
          <ResultEmpty>
            {solved.error ?? "Fill in three numbers and leave one blank"}
          </ResultEmpty>
        )
      }
      working={solved.steps && <Working steps={solved.steps} />}
    />
  );
};

/** Ratio calculator that simplifies, shares an amount or finds a missing number. */
const RatioCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("simplify");
  const [text, setText] = useState("1.5 : 2 : 0.5");
  const { figure, clear } = useFigures({ total: "12000" });
  const total = figure("total", { max: 1e15 });

  const ratio = parseRatio(text);
  const simple = ratio.terms && simplifyRatio(ratio.terms);
  const shares = ratio.terms && shareAmount(total.number ?? 0, ratio.terms);
  const answer = simple?.whole.join(" : ");

  return (
    <div className="space-y-5">
      <SegmentedControl
        label="What do you want to do?"
        options={MODES}
        value={mode}
        onChange={setMode}
        className="grid w-full sm:inline-flex sm:w-auto"
      />
      {mode === "solve" ? (
        <ProportionForm />
      ) : (
        <CalculatorLayout
          inputs={
            <>
              <TextField
                label="Ratio"
                value={text}
                onChange={setText}
                error={ratio.error}
                hint="Two or more numbers with colons, such as 4:6 or 1.5 : 2 : 3"
                spellCheck={false}
              />
              {mode === "share" && (
                <NumberField
                  label="Amount to share"
                  hint="Money, weight or anything else you can divide"
                  {...total.props}
                />
              )}
              <FigureActions
                onClear={() => {
                  setText("");
                  clear();
                }}
              />
            </>
          }
          results={
            simple &&
            shares &&
            answer &&
            (mode === "simplify" || total.number !== undefined) ? (
              mode === "simplify" ? (
                <>
                  <ResultHero label="Simplest form" value={answer} />
                  <ResultRows
                    rows={[
                      ...shares.map(({ percent }, index) => ({
                        label: `Part ${index + 1} of the whole`,
                        value: formatPercent(percent),
                      })),
                      ...(ratio.terms?.length === 2
                        ? [
                            {
                              label: "First ÷ second",
                              value: asDecimal(
                                divide(ratio.terms[0], ratio.terms[1]),
                              ),
                            },
                          ]
                        : []),
                    ]}
                  />
                  <CopyButton value={answer} label="Copy ratio" />
                </>
              ) : (
                <>
                  <ResultHero
                    label={`${formatNumber(total.number ?? 0)} shared ${answer}`}
                    value={shares
                      .map(({ part }) => formatNumber(roundTo(part)))
                      .join(" + ")}
                  />
                  <ResultRows
                    rows={shares.map(({ part, percent }, index) => ({
                      label: `Share ${index + 1} (${formatPercent(percent)})`,
                      value: formatNumber(roundTo(part)),
                    }))}
                  />
                  <CopyButton
                    value={shares.map(({ part }) => roundTo(part)).join("\n")}
                    label="Copy shares"
                  />
                </>
              )
            ) : (
              <ResultEmpty>
                {mode === "share"
                  ? "Enter a ratio and an amount"
                  : "Enter a ratio to simplify it"}
              </ResultEmpty>
            )
          }
          working={
            simple &&
            shares &&
            (mode === "simplify"
              ? simple.steps.length > 0 && <Working steps={simple.steps} />
              : total.number !== undefined && (
                  <Working
                    steps={[
                      ...simple.steps,
                      {
                        label: "Add up the parts",
                        sum: simple.whole.join(" + "),
                        result: String(
                          simple.whole.reduce((sum, term) => sum + term),
                        ),
                      },
                      ...shares.map(({ part }, index) => ({
                        label: `Share ${index + 1}`,
                        sum: `${formatNumber(total.number ?? 0)} × ${simple.whole[index]} ÷ ${simple.whole.reduce((sum, term) => sum + term)}`,
                        result: formatNumber(roundTo(part)),
                      })),
                    ]}
                  />
                ))
          }
        />
      )}
    </div>
  );
};

export default RatioCalculator;
