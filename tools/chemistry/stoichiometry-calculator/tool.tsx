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
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, formatPercent, readNumber } from "@/lib/money";

import { formatFigures, formatMass, formatMoles } from "../_kit/amounts";
import { PickRow } from "../_kit/pick-row";
import { balance, writeEquation } from "../chemical-equation-balancer/logic";
import { AMOUNT_UNITS, react, toMoles, type AmountUnit } from "./logic";

const PICKS = [
  { label: "Neutralisation", value: "NaOH + H2SO4 = Na2SO4 + H2O" },
  { label: "Lime from limestone", value: "CaCO3 = CaO + CO2" },
  { label: "Aspirin", value: "C7H6O3 + C4H6O3 = C9H8O4 + C2H4O2" },
  { label: "Burning propane", value: "C3H8 + O2 = CO2 + H2O" },
];

type Entry = { amount: string; unit: AmountUnit; purity: string };

const BLANK: Entry = { amount: "", unit: "g", purity: "" };

/** Amounts are kept per formula, so they survive changes elsewhere in the equation. */
const EXAMPLE: Readonly<Record<string, Entry>> = {
  C7H6O3: { amount: "2", unit: "g", purity: "" },
  C4H6O3: { amount: "5", unit: "g", purity: "" },
};

/** Stoichiometry calculator: limiting reagent, products, leftovers and percent yield. */
const StoichiometryCalculator = () => {
  const [text, setText] = useState(PICKS[2].value);
  const [entries, setEntries] =
    useState<Readonly<Record<string, Entry>>>(EXAMPLE);
  const [target, setTarget] = useState("");
  const [actual, setActual] = useState("1.8");
  const {
    equation,
    answers = [],
    error,
  } = useMemo(() => balance(text), [text]);
  const answer = answers.length === 1 ? answers[0] : undefined;

  /** Changes what was typed for one starting material. */
  const change = (key: string, patch: Partial<Entry>) =>
    setEntries((current) => ({
      ...current,
      [key]: { ...(current[key] ?? BLANK), ...patch },
    }));

  const fields =
    equation && answer
      ? equation.left.map((substance) => {
          const entry = entries[substance.text] ?? BLANK;
          return {
            substance,
            entry,
            amount: readNumber(entry.amount, { exclusiveMin: true }),
            purity: readNumber(entry.purity, { exclusiveMin: true, max: 100 }),
          };
        })
      : [];
  const isWrong = fields.some(
    ({ amount, purity }) => amount.error || purity.error,
  );
  const hasElectron = Boolean(
    equation &&
    [...equation.left, ...equation.right].some(
      ({ counts }) => !Object.keys(counts).length,
    ),
  );
  const preview =
    equation && answer && !hasElectron
      ? react(
          equation,
          answer,
          equation.left.map(() => 1),
        )
      : undefined;
  const outcome =
    equation && answer && preview && !isWrong
      ? react(
          equation,
          answer,
          fields.map(({ entry, amount, purity }, index) =>
            amount.value === undefined
              ? undefined
              : toMoles(
                  amount.value,
                  entry.unit,
                  preview.reactants[index].mass,
                  purity.value,
                ),
          ),
        )
      : undefined;
  const product =
    outcome?.products.find(({ substance }) => substance.text === target) ??
    outcome?.products[0];
  const yielded = readNumber(actual);
  const theory = product ? product.moles * product.mass : 0;
  const limiting =
    outcome?.reactants.filter(({ isLimiting }) => isLimiting) ?? [];
  const percent =
    yielded.value !== undefined && theory
      ? (yielded.value / theory) * 100
      : undefined;
  const first = limiting[0];
  const enough = outcome
    ? outcome.reactants.every(({ given }) => given !== undefined)
    : false;

  return (
    <CalculatorLayout
      inputs={
        <>
          <TextField
            label="Reaction"
            value={text}
            onChange={setText}
            error={
              error ??
              (answers.length > 1
                ? "More than one set of numbers balances this. Type the right numbers in front of the formulas."
                : hasElectron
                  ? "Use the full reaction without electrons."
                  : undefined)
            }
            hint={
              equation && answer
                ? writeEquation(equation, answer)
                : "It is balanced for you. Such as NaOH + HCl = NaCl + H2O"
            }
            spellCheck={false}
            autoCapitalize="off"
            maxLength={400}
          />
          <PickRow
            label="Examples"
            picks={PICKS}
            onPick={(value) => {
              setText(value);
              setActual("");
            }}
          />
          {!hasElectron && fields.length > 0 && (
            <fieldset className="space-y-3">
              <legend className="mb-1 text-sm font-medium">
                What you start with
              </legend>
              {fields.map(({ substance, entry, amount, purity }) => (
                <div
                  key={substance.text}
                  className="grid grid-cols-[minmax(0,1fr)_5.5rem_6rem] items-start gap-3"
                >
                  <NumberField
                    label={substance.pretty}
                    value={entry.amount}
                    onChange={(value) =>
                      change(substance.text, { amount: value })
                    }
                    error={amount.error}
                    placeholder="Plenty"
                  />
                  <SelectField
                    label="Unit"
                    value={entry.unit}
                    onChange={(value) =>
                      change(substance.text, { unit: value as AmountUnit })
                    }
                    options={AMOUNT_UNITS}
                  />
                  <NumberField
                    label="Purity"
                    value={entry.purity}
                    onChange={(value) =>
                      change(substance.text, { purity: value })
                    }
                    error={purity.error}
                    placeholder="100"
                    suffix="%"
                  />
                </div>
              ))}
              <p className="text-xs text-muted">
                Leave an amount empty when there is more than enough of it.
              </p>
            </fieldset>
          )}
          {outcome && product && (
            <div className="grid grid-cols-2 items-start gap-3">
              <SelectField
                label="Product"
                value={product.substance.text}
                onChange={setTarget}
                options={outcome.products.map(({ substance }) => ({
                  value: substance.text,
                  label: substance.pretty,
                }))}
              />
              <NumberField
                label="What you got (optional)"
                value={actual}
                onChange={setActual}
                error={yielded.error}
                suffix="g"
              />
            </div>
          )}
          <FigureActions
            onClear={() => {
              setEntries({});
              setActual("");
            }}
          />
        </>
      }
      results={
        outcome && product ? (
          <>
            <ResultHero
              label={`Theoretical yield of ${product.substance.pretty}`}
              value={formatMass(theory)}
              note={
                enough && limiting.length < outcome.reactants.length
                  ? `${limiting.map(({ substance }) => substance.pretty).join(" and ")} runs out first and limits the reaction`
                  : enough
                    ? "Everything is used up together"
                    : "With plenty of the other starting materials"
              }
            />
            {percent !== undefined && (
              <ResultHero
                label="Percent yield"
                value={formatPercent(percent)}
                note={
                  percent > 100
                    ? "Above 100% usually means the product is still wet or not pure"
                    : `${formatMass(yielded.value ?? 0)} of ${formatMass(theory)}`
                }
                tone={percent > 100 ? "bad" : "default"}
              />
            )}
            <ResultRows
              rows={outcome.reactants.flatMap(({ substance, left, mass }) =>
                left
                  ? [
                      {
                        label: `${substance.pretty} left over`,
                        value: formatMass(left * mass),
                      },
                    ]
                  : [],
              )}
            />
          </>
        ) : (
          <ResultEmpty>
            {answer && !hasElectron
              ? "Enter the amount of at least one starting material"
              : "Type a reaction to begin"}
          </ResultEmpty>
        )
      }
      working={
        outcome &&
        product &&
        first && (
          <div className="space-y-5">
            <FigureTable
              caption="Every substance"
              head={["Substance", "Number", "g/mol", "Moles", "Mass"]}
              rows={[
                ...outcome.reactants.map((row) => [
                  `${row.substance.pretty} used`,
                  formatNumber(row.number),
                  formatNumber(row.mass, 3),
                  formatMoles(row.used),
                  formatMass(row.used * row.mass),
                ]),
                ...outcome.products.map((row) => [
                  `${row.substance.pretty} made`,
                  formatNumber(row.number),
                  formatNumber(row.mass, 3),
                  formatMoles(row.moles),
                  formatMass(row.moles * row.mass),
                ]),
              ]}
              note="The masses used and made add up to the same total."
            />
            <Working
              steps={[
                ...outcome.reactants.flatMap(({ substance, given, number }) =>
                  given === undefined
                    ? []
                    : [
                        {
                          label: `How far ${substance.pretty} would go`,
                          sum: `${formatFigures(given)} mol ÷ ${number}`,
                          result: `${formatFigures(given / number)} mol`,
                        },
                      ],
                ),
                {
                  label: `${product.substance.pretty} from the smallest of these`,
                  sum: `${formatFigures(outcome.extent)} × ${product.number} × ${formatNumber(product.mass, 3)} g/mol`,
                  result: formatMass(theory),
                },
                ...(percent !== undefined && yielded.value !== undefined
                  ? [
                      {
                        label: "Percent yield",
                        sum: `${formatFigures(yielded.value)} g ÷ ${formatFigures(theory)} g × 100`,
                        result: formatPercent(percent),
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

export default StoichiometryCalculator;
