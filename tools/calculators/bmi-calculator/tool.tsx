"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";

import { BodyFields, BodyUnitPicker, useBody } from "../_kit/body";
import {
  bandFor,
  bandsOf,
  bandText,
  bodyMassIndex,
  healthyWeights,
  SCALES,
  type ScaleId,
} from "./logic";

/** Body mass index calculator with South Asian and international bands. */
const BmiCalculator = () => {
  const body = useBody({ cm: "170", kg: "68" });
  const [scale, setScale] = useState<ScaleId>("asian");
  const { height, weight, showWeight } = body;

  const answer =
    height !== undefined && weight !== undefined
      ? {
          height,
          weight,
          bmi: bodyMassIndex(height, weight),
          healthy: healthyWeights(height, scale),
        }
      : undefined;
  const band = answer && bandFor(answer.bmi, scale);
  const away =
    answer &&
    (answer.weight > answer.healthy.high
      ? answer.weight - answer.healthy.high
      : answer.weight < answer.healthy.low
        ? answer.healthy.low - answer.weight
        : 0);
  const range =
    answer &&
    `${showWeight(answer.healthy.low)} to ${showWeight(answer.healthy.high)}`;

  return (
    <CalculatorLayout
      inputs={
        <>
          <BodyUnitPicker body={body} />
          <div className="grid gap-4 sm:grid-cols-2">
            <BodyFields body={body} />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Compare with</p>
            <SegmentedControl
              label="Compare with"
              options={SCALES}
              value={scale}
              onChange={setScale}
            />
            <p className="text-xs text-muted">
              Indian guidelines use lower limits, because health risks begin at
              a lower BMI.
            </p>
          </div>
          <FigureActions onClear={body.clear} />
        </>
      }
      results={
        answer && band && range ? (
          <>
            <ResultHero
              label="Your BMI"
              value={formatNumber(answer.bmi, 1)}
              note={band}
              tone={band === "Healthy weight" ? "good" : "default"}
            />
            <ResultRows
              rows={[
                { label: "Healthy weight at your height", value: range },
                ...(away && band !== "Healthy weight"
                  ? [
                      {
                        label:
                          band === "Underweight"
                            ? "Below that range by"
                            : "Above that range by",
                        value: showWeight(away),
                      },
                    ]
                  : []),
              ]}
            />
            <div>
              <p className="mb-1 text-sm font-medium">Bands</p>
              <ResultRows
                rows={bandsOf(scale).map(({ name }, index) => ({
                  label: name,
                  value: bandText(scale, index),
                  strong: name === band,
                }))}
              />
            </div>
            <p className="text-xs leading-relaxed text-muted">
              For adults of 18 and over, and not for pregnancy. BMI is a
              screening figure, not a diagnosis.
            </p>
            <CopyButton
              value={`BMI: ${formatNumber(answer.bmi, 1)} (${band})\nHealthy weight: ${range}`}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter your height and weight</ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={[
              {
                label: "Height in metres, squared",
                sum: `${formatNumber(answer.height / 100, 3)} × ${formatNumber(answer.height / 100, 3)}`,
                result: formatNumber((answer.height / 100) ** 2, 3),
              },
              {
                label: "Weight in kilograms, divided by that",
                sum: `${formatNumber(answer.weight, 1)} ÷ ${formatNumber((answer.height / 100) ** 2, 3)}`,
                result: formatNumber(answer.bmi, 1),
              },
            ]}
          />
        )
      }
    />
  );
};

export default BmiCalculator;
