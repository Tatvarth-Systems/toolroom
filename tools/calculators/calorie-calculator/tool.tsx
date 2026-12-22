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
import { formatNumber } from "@/lib/money";

import { BodyFields, BodyUnitPicker, useBody } from "../_kit/body";
import {
  ACTIVITIES,
  caloriesFor,
  LOWEST_KCAL,
  restingCalories,
  type Sex,
} from "./logic";

const SEXES = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
] as const;

const GOALS = [
  { label: "Lose 0.5 kg a week", change: -0.5 },
  { label: "Lose 0.25 kg a week", change: -0.25 },
  { label: "Keep your weight", change: 0 },
  { label: "Gain 0.25 kg a week", change: 0.25 },
  { label: "Gain 0.5 kg a week", change: 0.5 },
] as const;

/** Below this index, eating less isn't suggested. */
const UNDERWEIGHT = 18.5;

/** Writes a daily amount to the nearest 10, since the estimate is no finer than that. */
const kcal = (value: number): string =>
  `${formatNumber(Math.round(value / 10) * 10)} kcal`;

/** Estimates daily calories at rest, in ordinary life and for a change in weight. */
const CalorieCalculator = () => {
  const body = useBody({ cm: "160", kg: "60" });
  const [sex, setSex] = useState<Sex>("female");
  const [activity, setActivity] = useState<string>("1.375");
  const { figure, clear } = useFigures({ age: "30" });
  const age = figure("age", { min: 18, max: 100 });
  const { height, weight } = body;

  const resting =
    height !== undefined && weight !== undefined && age.number !== undefined
      ? restingCalories(sex, age.number, height, weight)
      : undefined;
  // Extreme mixes of figures can push the equation to nonsense.
  const answer =
    resting !== undefined && resting > 500
      ? { resting, daily: resting * Number(activity) }
      : undefined;
  const light =
    height !== undefined &&
    weight !== undefined &&
    weight / (height / 100) ** 2 < UNDERWEIGHT;
  const level =
    ACTIVITIES.find(({ value }) => value === activity) ?? ACTIVITIES[0];
  const goals = answer
    ? GOALS.map(({ label, change }) => ({
        label,
        change,
        amount: caloriesFor(answer.daily, change),
      }))
    : [];
  const usable = goals.filter(
    ({ change, amount }) =>
      change >= 0 || (!light && amount >= LOWEST_KCAL[sex]),
  );
  const rows = usable.map(({ label, change, amount }) => ({
    label,
    value: kcal(amount),
    strong: change === 0,
  }));

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl
              label="Sex"
              options={SEXES}
              value={sex}
              onChange={setSex}
            />
            <BodyUnitPicker body={body} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <BodyFields body={body} />
            <NumberField label="Age" suffix="years" {...age.props} />
            <Field id="activity" label="Activity" hint={level.detail}>
              <Select
                id="activity"
                value={activity}
                onChange={(event) => setActivity(event.target.value)}
                className="h-10 w-full"
                aria-describedby="activity-message"
              >
                {ACTIVITIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <FigureActions
            onClear={() => {
              clear();
              body.clear();
            }}
          />
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label="Calories a day to keep your weight"
              value={kcal(answer.daily)}
              note={`About ${kcal(answer.resting)} of it is what your body uses at rest (BMR)`}
            />
            <ResultRows rows={rows} />
            {usable.length < goals.length && (
              <p className="text-sm text-muted">
                {light
                  ? "Weight loss isn't shown because this weight is already below the healthy range."
                  : `Plans under ${formatNumber(LOWEST_KCAL[sex])} kcal a day aren't shown. Speak to a doctor before eating that little.`}
              </p>
            )}
            <p className="text-xs leading-relaxed text-muted">
              An estimate for adults, not for pregnancy or breastfeeding. Ask a
              doctor or dietitian if you have a health condition.
            </p>
            <CopyButton
              value={[
                `At rest (BMR): ${kcal(answer.resting)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter your age, height and weight</ResultEmpty>
        )
      }
      working={
        answer &&
        height !== undefined &&
        weight !== undefined && (
          <Working
            steps={[
              {
                label: "Calories at rest (Mifflin-St Jeor)",
                sum: `10 × ${formatNumber(weight, 1)} + 6.25 × ${formatNumber(height, 1)} − 5 × ${age.number} ${sex === "male" ? "+ 5" : "− 161"}`,
                result: formatNumber(answer.resting, 0),
              },
              {
                label: "Multiply by your activity",
                sum: `${formatNumber(answer.resting, 0)} × ${activity}`,
                result: formatNumber(answer.daily, 0),
              },
            ]}
          />
        )
      }
    />
  );
};

export default CalorieCalculator;
