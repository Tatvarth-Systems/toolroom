"use client";

import { useMemo, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/text-field";
import { formatNumber } from "@/lib/money";

import { PickRow } from "../_kit/pick-row";
import { balance, checkBalance, writeEquation } from "./logic";

const PICKS = [
  { label: "Rusting", value: "Fe + O2 = Fe2O3" },
  { label: "Burning propane", value: "C3H8 + O2 = CO2 + H2O" },
  {
    label: "Permanganate and iron",
    value: "MnO4^- + Fe^2+ + H+ = Mn^2+ + Fe^3+ + H2O",
  },
  {
    label: "Dichromate and iron",
    value: "K2Cr2O7 + FeSO4 + H2SO4 = Fe2(SO4)3 + Cr2(SO4)3 + K2SO4 + H2O",
  },
  { label: "Half reaction", value: "Cr2O7^2- + H+ + e- = Cr^3+ + H2O" },
];

/** Chemical equation balancer that counts atoms and charge on both sides. */
const ChemicalEquationBalancer = () => {
  const [text, setText] = useState("Fe + O2 = Fe2O3");
  const {
    equation,
    answers = [],
    isTyped,
    error,
  } = useMemo(() => balance(text), [text]);
  const [answer] = answers;
  const hasChoice = answers.length > 1;

  return (
    <CalculatorLayout
      inputs={
        <>
          <TextField
            label="Equation"
            value={text}
            onChange={setText}
            error={error}
            hint="Use + between substances, and = or -> between the sides. Charges as in SO4^2-"
            spellCheck={false}
            autoCapitalize="off"
            maxLength={400}
            rows={2}
          />
          <PickRow label="Examples" picks={PICKS} onPick={setText} />
          <FigureActions onClear={() => setText("")} />
        </>
      }
      results={
        equation && answer ? (
          <>
            <div
              role="status"
              className="space-y-2 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
            >
              <p className="text-sm text-muted">
                {hasChoice ? "Smallest numbers that fit" : "Balanced equation"}
              </p>
              <p className="text-xl leading-relaxed font-semibold wrap-anywhere">
                {writeEquation(equation, answer)}
              </p>
            </div>
            {hasChoice && (
              <div className="space-y-2 text-sm">
                <p className="text-warning">
                  More than one set of numbers balances this. Atoms alone
                  can&apos;t tell which one happens. If you know the right
                  numbers, type them in front of the formulas.
                </p>
                <ul className="space-y-1.5">
                  {answers.slice(1).map((other) => (
                    <li key={other.join()} className="wrap-anywhere">
                      {writeEquation(equation, other)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {isTyped && (
              <p className="text-sm text-muted">
                Your numbers balance and are kept. Other sets of numbers would
                balance this equation as well.
              </p>
            )}
            <ResultRows
              rows={[...equation.left, ...equation.right].map(
                (substance, index) => ({
                  label: substance.pretty,
                  value: formatNumber(answer[index]),
                }),
              )}
            />
            <CopyButton
              value={writeEquation(equation, answer, "text")}
              label="Copy the equation"
            />
          </>
        ) : (
          <ResultEmpty>
            {error
              ? "Correct the equation to see it balanced"
              : "Type an equation to balance it"}
          </ResultEmpty>
        )
      }
      working={
        equation &&
        answer && (
          <FigureTable
            caption="Atoms on both sides"
            head={["", "Left", "Right"]}
            rows={checkBalance(equation, answer).map((row) => [
              row.name,
              formatNumber(row.left, 4),
              formatNumber(row.right, 4),
            ])}
            note="Both columns have to agree. A charge is counted in the same way as an element."
          />
        )
      }
    />
  );
};

export default ChemicalEquationBalancer;
