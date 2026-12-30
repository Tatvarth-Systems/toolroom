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
import { Working, type WorkingStep } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { formatFigures } from "../_kit/amounts";
import {
  FRACTIONS,
  horwitz,
  isUncertaintyLarge,
  judge,
  judgeEn,
  uncertaintyScore,
  zPrime,
  zScore,
  type Verdict,
} from "./logic";

type Basis = "given" | "percent" | "horwitz";

const BASES = [
  { value: "given", label: "Stated in the report" },
  { value: "percent", label: "A percentage of the assigned value" },
  { value: "horwitz", label: "Estimated with Horwitz" },
] as const;

const WORDS: Record<Verdict, string> = {
  good: "Satisfactory",
  warning: "Questionable: look for a cause",
  action: "Unsatisfactory: take action",
};

const LEVELS: Record<Verdict, Check["level"]> = {
  good: "good",
  warning: "advice",
  action: "missing",
};

/** Writes a score with its sign and two decimals. */
const write = (score: number): string =>
  `${score > 0 ? "+" : ""}${formatNumber(score, 2)}`;

const ProficiencyTestScoreCalculator = () => {
  const [basis, setBasis] = useState<Basis>("given");
  const [fraction, setFraction] = useState("ppm");
  const { figure, clear } = useFigures({
    result: "10.62",
    assigned: "10.05",
    sigma: "0.25",
    percent: "5",
    assignedU: "0.12",
    ownU: "0.40",
  });

  const result = figure("result");
  const assigned = figure("assigned", { exclusiveMin: true });
  const given = figure("sigma", { exclusiveMin: true });
  const percent = figure("percent", { exclusiveMin: true, max: 100 });
  const assignedU = figure("assignedU");
  const ownU = figure("ownU");
  const { size } =
    FRACTIONS.find(({ value }) => value === fraction) ?? FRACTIONS[1];
  const isTooMuch = basis === "horwitz" && (assigned.number ?? 0) * size > 1;

  /** Finds the standard deviation that the scheme uses. */
  const findSigma = (): number | undefined => {
    if (basis === "given") return given.number;
    if (!assigned.number || isTooMuch) return undefined;
    return basis === "percent"
      ? percent.number && (assigned.number * percent.number) / 100
      : horwitz(assigned.number * size) / size;
  };
  const sigma = findSigma();
  // Certificates and reports state expanded uncertainties with k = 2.
  const standardU = assignedU.number && assignedU.number / 2;
  const [x, a] = [result.number, assigned.number];
  const isReady = x !== undefined && a !== undefined && Boolean(sigma);
  const difference = isReady ? Number((x - a).toPrecision(12)) : 0;

  const scores: {
    name: string;
    score: number;
    verdict: Verdict;
    step: WorkingStep;
  }[] = [];
  /** Adds a score with its verdict and its sum. */
  const push = (
    name: string,
    score: number,
    bottom: string,
    verdict = judge(score),
  ) =>
    scores.push({
      name,
      score,
      verdict,
      step: {
        label: name,
        sum: `${formatFigures(difference, 5)} ÷ ${bottom}`,
        result: write(score),
      },
    });
  if (isReady && sigma) {
    push("z score", zScore(x, a, sigma), formatFigures(sigma, 4));
    if (standardU)
      push(
        "z′ score",
        zPrime(x, a, sigma, standardU),
        `√(${formatFigures(sigma, 4)}² + ${formatFigures(standardU, 4)}²)`,
      );
    if (standardU && ownU.number) {
      const own = ownU.number / 2;
      push(
        "Zeta score",
        uncertaintyScore(x, a, own, standardU),
        `√(${formatFigures(own, 4)}² + ${formatFigures(standardU, 4)}²)`,
      );
      const en = uncertaintyScore(x, a, ownU.number, assignedU.number ?? 0);
      push(
        "En number",
        en,
        `√(${formatFigures(ownU.number, 4)}² + ${formatFigures(assignedU.number ?? 0, 4)}²)`,
        judgeEn(en),
      );
    }
  }
  const isLarge = Boolean(
    sigma && standardU && isUncertaintyLarge(sigma, standardU),
  );
  const main = scores[isLarge ? 1 : 0];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField label="Your result" {...result.props} />
            <NumberField label="Assigned value" {...assigned.props} />
          </div>
          <SelectField
            label="Standard deviation of the scheme, σ"
            value={basis}
            onChange={(value) => setBasis(value as Basis)}
            options={BASES}
          />
          {basis === "given" && (
            <NumberField label="Value of σ" {...given.props} />
          )}
          {basis === "percent" && (
            <NumberField label="Percentage" {...percent.props} suffix="%" />
          )}
          {basis === "horwitz" && (
            <SelectField
              label="Unit of the values"
              value={fraction}
              onChange={setFraction}
              options={FRACTIONS}
              hint={
                isTooMuch
                  ? "The assigned value is above 100% in this unit"
                  : "The estimate depends on the concentration"
              }
            />
          )}
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="U of the assigned value (optional)"
              {...assignedU.props}
              hint="Expanded, k = 2"
            />
            <NumberField
              label="U of your result (optional)"
              {...ownU.props}
              hint="Expanded, k = 2"
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        main && sigma && a ? (
          <>
            <ResultHero
              label={main.name}
              value={write(main.score)}
              note={WORDS[main.verdict]}
            />
            {isLarge && (
              <p className="text-sm leading-relaxed text-muted">
                The uncertainty of the assigned value is above 0.3 σ, so z′ is
                the fairer score here.
              </p>
            )}
            <CheckList
              title="All scores"
              checks={scores.map(({ name, score, verdict }) => ({
                level: LEVELS[verdict],
                text: `${name} ${write(score)}, ${WORDS[verdict].split(":")[0].toLowerCase()}`,
              }))}
            />
            <ResultRows
              rows={[
                { label: "Difference", value: formatFigures(difference, 4) },
                {
                  label: "Difference in percent",
                  value: `${formatNumber((difference / a) * 100, 2)}%`,
                },
                { label: "σ used", value: formatFigures(sigma, 4) },
                {
                  label: "Satisfactory from",
                  value: `${formatFigures(a - 2 * sigma, 4)} to ${formatFigures(a + 2 * sigma, 4)}`,
                },
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            Enter your result, the assigned value and σ to see the score
          </ResultEmpty>
        )
      }
      working={main && <Working steps={scores.map(({ step }) => step)} />}
    />
  );
};

export default ProficiencyTestScoreCalculator;
