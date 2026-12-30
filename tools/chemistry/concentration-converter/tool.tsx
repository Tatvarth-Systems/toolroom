"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
} from "@/components/tool/calculator";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { formatFigures } from "../_kit/amounts";
import { PickRow } from "../_kit/pick-row";
import { readSubstance } from "../_kit/substance";
import { SubstanceField } from "../_kit/substance-field";
import { CONCENTRATION_UNITS, concentrationUnit, convertAll } from "./logic";

const OPTIONS = CONCENTRATION_UNITS.map(({ value, label, name }) => ({
  value,
  label: value === "fraction" ? name : `${label}: ${name}`,
}));

const PICKS = [
  { label: "Sodium chloride", value: "NaCl" },
  { label: "Calcium carbonate", value: "CaCO3" },
  { label: "Hydrochloric acid", value: "HCl" },
  { label: "Glucose", value: "C6H12O6" },
];

/** Writes a value with the short name of its unit. */
const withUnit = (value: number, id: string): string => {
  const { label } = concentrationUnit(id);
  return id === "fraction"
    ? formatFigures(value)
    : `${formatFigures(value)}${label.startsWith("%") ? "" : " "}${label}`;
};

const ConcentrationConverter = () => {
  const [text, setText] = useState("NaCl");
  const [from, setFrom] = useState("wv");
  const [to, setTo] = useState("M");
  const { figure, clear } = useFigures({
    amount: "0.9",
    density: "1",
    equivalents: "1",
  });

  const substance = readSubstance(text);
  const amount = figure("amount", {
    exclusiveMin: true,
    ...(from === "fraction" && { max: 1 }),
  });
  const density = figure("density", { min: 0.5, max: 5 });
  const equivalents = figure("equivalents", {
    min: 1,
    max: 100,
    integer: true,
  });
  const solution = {
    mass: substance.mass ?? NaN,
    density: density.number ?? 1,
    equivalents: equivalents.number ?? 1,
  };
  const needsMass = !Number.isFinite(
    concentrationUnit(from).toGrams(1, solution),
  );
  const isReady = amount.number && !density.error && !equivalents.error;
  const results =
    isReady && amount.number && !needsMass
      ? convertAll(amount.number, from, solution)
      : undefined;
  const isImpossible = Boolean(isReady && !needsMass && !results);
  const answer = results?.find(({ unit }) => unit.value === to);
  const grams = results?.find(({ unit }) => unit.value === "gL")?.value;

  return (
    <CalculatorLayout
      inputs={
        <>
          <NumberField
            label="Concentration"
            {...amount.props}
            error={
              amount.error ??
              (isImpossible
                ? "That is more substance than the solution can hold"
                : undefined)
            }
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <SelectField
              label="From"
              value={from}
              onChange={setFrom}
              options={OPTIONS}
            />
            <SelectField
              label="To"
              value={to}
              onChange={setTo}
              options={OPTIONS}
            />
          </div>
          <SubstanceField
            label="Dissolved substance"
            value={text}
            onChange={setText}
            substance={substance}
          />
          <PickRow label="Common ones" picks={PICKS} onPick={setText} />
          <div className="grid grid-cols-2 items-start gap-3">
            <NumberField
              label="Density of the solution"
              {...density.props}
              placeholder="1"
              suffix="g/mL"
              hint="1 is fine for dilute water solutions"
            />
            <NumberField
              label="Equivalents per mole"
              {...equivalents.props}
              placeholder="1"
              hint="For N and meq/L, such as 2 for Ca²⁺"
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        answer && amount.number ? (
          <ResultHero
            label={answer.unit.name}
            value={withUnit(answer.value, to)}
            note={`${withUnit(amount.number, from)} of ${substance.name}`}
          />
        ) : (
          <ResultEmpty>
            {amount.number && !isImpossible
              ? "This conversion needs the substance or its molar mass"
              : "Enter a concentration to convert"}
          </ResultEmpty>
        )
      }
      working={
        results &&
        grams !== undefined &&
        amount.number && (
          <div className="space-y-5">
            <FigureTable
              caption="In every unit"
              head={["Unit", "Value"]}
              rows={results.map(({ unit, value }) => [
                unit.name,
                withUnit(value, unit.value),
              ])}
              note="ppm and ppb are by weight here. In dilute water they equal mg/L and µg/L."
            />
            {answer && (
              <Working
                steps={[
                  {
                    label: "First to grams per litre",
                    sum: withUnit(amount.number, from),
                    result: `${formatFigures(grams)} g/L`,
                  },
                  {
                    label: "Then to the unit you want",
                    sum: `${formatFigures(grams)} g/L${substance.mass ? `, ${formatNumber(substance.mass, 3)} g/mol` : ""}, ${formatNumber(solution.density, 3)} g/mL`,
                    result: withUnit(answer.value, to),
                  },
                ]}
              />
            )}
          </div>
        )
      }
    />
  );
};

export default ConcentrationConverter;
