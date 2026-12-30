"use client";

import { useMemo, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, formatPercent, readNumber } from "@/lib/money";

import { formatFigures, formatMass, formatMoles } from "../_kit/amounts";
import { PickRow } from "../_kit/pick-row";
import {
  AMOUNT_UNITS,
  toMoles,
  type AmountUnit,
} from "../stoichiometry-calculator/logic";
import { calculateMass } from "./logic";

const PICKS = [
  { label: "H₂SO₄", value: "H2SO4" },
  { label: "NaOH", value: "NaOH" },
  { label: "CuSO₄·5H₂O", value: "CuSO4·5H2O" },
  { label: "Ca(OH)₂", value: "Ca(OH)2" },
  { label: "EDTA disodium", value: "EDTA disodium salt" },
  { label: "KHP", value: "KHP" },
];

/** Molar mass calculator with the share of each element and a converter between grams and moles. */
const MolarMassCalculator = () => {
  const [text, setText] = useState("CuSO4·5H2O");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState<AmountUnit>("g");
  const result = useMemo(() => calculateMass(text), [text]);
  const { formula, reagent, mass, shares = [], unstable = [], error } = result;
  const typed = readNumber(amount);
  const moles =
    mass && typed.value ? toMoles(typed.value, unit, mass) : undefined;

  return (
    <CalculatorLayout
      inputs={
        <>
          <TextField
            label="Formula or name"
            value={text}
            onChange={setText}
            error={error}
            hint={
              formula
                ? `Read as ${formula.pretty}`
                : "Such as Al2(SO4)3, CuSO4.5H2O or caustic soda"
            }
            spellCheck={false}
            autoCapitalize="off"
            maxLength={200}
          />
          <PickRow label="Examples" picks={PICKS} onPick={setText} />
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
            <NumberField
              label="Amount to convert (optional)"
              value={amount}
              onChange={setAmount}
              error={typed.error}
              hint="Grams to moles, or moles to grams"
              placeholder="25"
            />
            <SelectField
              label="Unit"
              value={unit}
              onChange={(value) => setUnit(value as AmountUnit)}
              options={AMOUNT_UNITS}
            />
          </div>
          <FigureActions
            onClear={() => {
              setText("");
              setAmount("");
            }}
          />
        </>
      }
      results={
        mass && formula ? (
          <>
            <ResultHero
              label={
                formula.coefficient === 1
                  ? "Molar mass"
                  : `Mass of ${formatNumber(formula.coefficient, 3)} moles`
              }
              value={`${formatNumber(mass, 3)} ${formula.coefficient === 1 ? "g/mol" : "g"}`}
              note={
                reagent ? `${reagent.name}, CAS ${reagent.cas}` : formula.pretty
              }
            />
            {moles !== undefined && (
              <ResultRows
                rows={[
                  { label: "Moles", value: formatMoles(moles), strong: true },
                  { label: "Mass", value: formatMass(moles * mass) },
                  {
                    label: "Molecules or formula units",
                    value: formatFigures(moles * 6.02214076e23, 4),
                  },
                ]}
              />
            )}
            {unstable.length > 0 && (
              <p className="text-sm text-warning">
                {unstable.join(" and ")} has no stable isotope and no standard
                weight. The mass number of one isotope is used.
              </p>
            )}
            <CopyButton value={formatNumber(mass, 3)} label="Copy the mass" />
          </>
        ) : (
          <ResultEmpty>Type a formula to see its molar mass</ResultEmpty>
        )
      }
      working={
        mass &&
        formula && (
          <div className="space-y-5">
            <FigureTable
              caption="Share of each element"
              head={["Element", "Atoms", "Atomic weight", "Mass", "Share"]}
              rows={shares.map((share) => [
                `${share.symbol} ${share.name}`,
                formatNumber(share.count, 4),
                formatNumber(share.weight, 4),
                formatNumber(share.mass, 3),
                formatPercent(share.percent),
              ])}
              note="IUPAC standard atomic weights, with the 2024 changes."
            />
            <Working
              steps={[
                {
                  label: "Multiply each atomic weight by its atoms and add up",
                  sum: shares
                    .map(
                      ({ weight, count }) =>
                        `${formatNumber(weight, 4)}${count === 1 ? "" : ` × ${formatNumber(count, 4)}`}`,
                    )
                    .join(" + "),
                  result: `${formatNumber(mass, 3)} g/mol`,
                },
                ...(moles !== undefined && typed.value
                  ? [
                      unit === "mol" || unit === "mmol"
                        ? {
                            label: "Moles to grams",
                            sum: `${formatFigures(moles)} mol × ${formatNumber(mass, 3)} g/mol`,
                            result: formatMass(moles * mass),
                          }
                        : {
                            label: "Grams to moles",
                            sum: `${formatFigures(moles * mass)} g ÷ ${formatNumber(mass, 3)} g/mol`,
                            result: formatMoles(moles),
                          },
                    ]
                  : []),
              ]}
            />
          </div>
        )
      }
    />
  );
};

export default MolarMassCalculator;
