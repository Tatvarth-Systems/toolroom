"use client";

import { useId, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";

import {
  add,
  compare,
  decide,
  multiply,
  readDecimal,
  roundDecimal,
  toBinary,
  writeDecimal,
  type Outcome,
  type Rounding,
} from "./logic";

const MOST_RESULTS = 200;

const ROUNDINGS = [
  { value: "up", label: "Exact 5 goes up (USP)" },
  { value: "even", label: "Exact 5 goes to the even digit (IS 2, ASTM E29)" },
  { value: "none", label: "Don't round, compare as it is" },
] as const;

const PLACES = [
  { value: "limit", label: "As in the limit" },
  ...["0", "1", "2", "3", "4", "5"].map((value) => ({ value, label: value })),
];

const RULES = [
  { value: "simple", label: "Simple: at the limit" },
  { value: "guard", label: "Guard band: pass or fail" },
  { value: "conditional", label: "Guard band with conditional results" },
] as const;

const FACTORS = [
  { value: "1", label: "1 × U (under 2.5% risk)" },
  { value: "0.83", label: "0.83 × U (under 5% risk)" },
  { value: "1.5", label: "1.5 × U (under 0.16% risk)" },
] as const;

const WORDS: Record<Outcome, string> = {
  pass: "Pass",
  "conditional-pass": "Conditional pass",
  "conditional-fail": "Conditional fail",
  fail: "Fail",
};

/** Reads an optional figure for a field, with its message. */
const readOptional = (text: string) => {
  if (!text.trim()) return {};
  const value = readDecimal(text);
  return value ? { value } : { error: "Enter a number" };
};

const ResultRoundingAndLimitChecker = () => {
  const id = useId();
  const [text, setText] = useState("97.96\n97.95\n97.92\n101.46\n101.55");
  const [lower, setLower] = useState("98.0");
  const [upper, setUpper] = useState("101.5");
  const [rounding, setRounding] = useState<Rounding>("up");
  const [places, setPlaces] = useState("limit");
  const [rule, setRule] = useState<(typeof RULES)[number]["value"]>("simple");
  const [uncertainty, setUncertainty] = useState("0.3");
  const [factor, setFactor] = useState("1");

  const low = readOptional(lower);
  const high = readOptional(upper);
  const stated = readOptional(uncertainty);
  const isNegative = Boolean(
    stated.value && compare(stated.value, readDecimal("0")!) < 0,
  );
  const guard =
    rule !== "simple" && stated.value && !isNegative
      ? multiply(stated.value, readDecimal(factor)!)
      : undefined;
  const isCrossed = Boolean(
    low.value && high.value && compare(low.value, high.value) > 0,
  );
  const acceptLow = low.value && guard ? add(low.value, guard) : low.value;
  const acceptHigh =
    high.value && guard ? add(high.value, guard, -1) : high.value;
  const isGuardWide = Boolean(
    !isCrossed &&
    guard &&
    acceptLow &&
    acceptHigh &&
    compare(acceptLow, acceptHigh) > 0,
  );
  const entries = text.split(/[\s;]+/).filter(Boolean);
  const wrong = entries.filter((entry) => !readDecimal(entry));
  const listError = wrong.length
    ? `Not a number: ${wrong.slice(0, 3).join(", ")}`
    : entries.length > MOST_RESULTS
      ? `Up to ${MOST_RESULTS} results at a time`
      : undefined;
  const isReady =
    !listError &&
    entries.length > 0 &&
    Boolean(low.value ?? high.value) &&
    !low.error &&
    !high.error &&
    !isCrossed &&
    (rule === "simple" || Boolean(guard));
  const digits =
    places === "limit"
      ? Math.max(low.value?.places ?? 0, high.value?.places ?? 0)
      : Number(places);
  const rows = isReady
    ? entries.map((entry) => {
        const value = readDecimal(entry)!;
        const rounded = roundDecimal(value, digits, rounding);
        const outcome = decide(rounded, {
          lower: low.value,
          upper: high.value,
          guard,
        });
        return {
          value: writeDecimal(value),
          rounded: writeDecimal(rounded),
          outcome: rule === "guard" ? toBinary(outcome) : outcome,
        };
      })
    : [];
  const passed = rows.filter(({ outcome }) => outcome === "pass").length;
  const one = rows.length === 1 ? rows[0] : undefined;

  return (
    <CalculatorLayout
      inputs={
        <>
          <Field
            id={`${id}-results`}
            label="Results"
            error={listError}
            hint="With all digits you have. One in each line, or separated by spaces"
          >
            <Textarea
              id={`${id}-results`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              spellCheck={false}
              aria-invalid={Boolean(listError)}
              aria-describedby={`${id}-results-message`}
              className="min-h-28 font-mono text-sm"
            />
          </Field>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Not less than"
              value={lower}
              onChange={setLower}
              error={
                low.error ??
                (isCrossed ? "Must be below the upper limit" : undefined)
              }
              hint="As written: 98.0 is not 98"
            />
            <NumberField
              label="Not more than"
              value={upper}
              onChange={setUpper}
              error={high.error}
              hint="Leave one empty if there is none"
            />
          </div>
          <SelectField
            label="Rounding"
            value={rounding}
            onChange={(value) => setRounding(value as Rounding)}
            options={ROUNDINGS}
          />
          {rounding !== "none" && (
            <SelectField
              label="Decimal places"
              value={places}
              onChange={setPlaces}
              options={PLACES}
            />
          )}
          <SelectField
            label="Decision rule"
            value={rule}
            onChange={(value) => setRule(value as typeof rule)}
            options={RULES}
          />
          {rule !== "simple" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Expanded uncertainty, U"
                value={uncertainty}
                onChange={setUncertainty}
                error={
                  stated.error ?? (isNegative ? "Can't be negative" : undefined)
                }
                hint="In the unit of the results"
              />
              <SelectField
                label="Guard band"
                value={factor}
                onChange={setFactor}
                options={FACTORS}
              />
            </div>
          )}
          <FigureActions
            onClear={() => {
              setText("");
              setLower("");
              setUpper("");
              setUncertainty("");
            }}
          />
        </>
      }
      results={
        rows.length > 0 ? (
          <>
            <ResultHero
              label={
                one
                  ? `${rounding === "none" ? "Result" : "Rounded"}: ${one.rounded}`
                  : "Results that pass"
              }
              value={one ? WORDS[one.outcome] : `${passed} of ${rows.length}`}
              note={
                rounding === "none"
                  ? "Compared without rounding"
                  : `Rounded to ${digits} decimal place${digits === 1 ? "" : "s"}`
              }
            />
            {isGuardWide && (
              <p className="text-sm leading-relaxed text-danger">
                The guard bands are wider than the space between the limits, so
                nothing can pass. This method isn&apos;t exact enough for them.
              </p>
            )}
            <ResultRows
              rows={[
                ...(acceptLow
                  ? [{ label: "Passes from", value: writeDecimal(acceptLow) }]
                  : []),
                ...(acceptHigh
                  ? [{ label: "Passes up to", value: writeDecimal(acceptHigh) }]
                  : []),
                ...(guard
                  ? [{ label: "Guard band", value: writeDecimal(guard) }]
                  : []),
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            {listError
              ? "Correct the list of results"
              : rule !== "simple" && !guard
                ? "Enter the expanded uncertainty to use a guard band"
                : "Enter results and at least one limit to check them"}
          </ResultEmpty>
        )
      }
      working={
        rows.length > 0 && (
          <FigureTable
            caption="Every result"
            head={["Result", "Compared as", "Decision"]}
            rows={rows.map(({ value, rounded, outcome }) => [
              value,
              rounded,
              WORDS[outcome],
            ])}
            note={
              guard && rounding !== "none"
                ? "Rounded first, then compared with the limits moved inwards by the guard band."
                : undefined
            }
          />
        )
      }
    />
  );
};

export default ResultRoundingAndLimitChecker;
