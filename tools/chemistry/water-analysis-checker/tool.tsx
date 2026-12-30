"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { formatFixed } from "../_kit/amounts";
import {
  againstConductivity,
  IONS,
  readBalance,
  sumIons,
  type IonId,
} from "./logic";

const EXAMPLE = {
  calcium: "62",
  magnesium: "18",
  sodium: "45",
  potassium: "4",
  ammonium: "",
  alkalinity: "190",
  chloride: "58",
  sulfate: "42",
  nitrate: "12",
  fluoride: "0.8",
  conductivity: "650",
  solids: "395",
};

const SIDES = [
  { side: "cation", title: "Cations" },
  { side: "anion", title: "Anions" },
] as const;

const WaterAnalysisChecker = () => {
  const [forms, setForms] = useState<Partial<Record<IonId, string>>>({});
  const { figure, clear } = useFigures(EXAMPLE);
  const fields = IONS.map((ion) => ({ ion, field: figure(ion.id) }));
  const conductivity = figure("conductivity", { exclusiveMin: true });
  const solids = figure("solids", { exclusiveMin: true });

  /** Tells in which form an ion was reported. */
  const formOf = (id: IonId) =>
    forms[id] ?? IONS.find((ion) => ion.id === id)!.forms[0].value;

  const hasError = fields.some(({ field }) => field.error);
  const sums = sumIons(
    fields.flatMap(({ ion, field }) =>
      field.number
        ? [{ id: ion.id, form: formOf(ion.id), value: field.number }]
        : [],
    ),
  );
  const { cations, anions } = sums;
  const isReady = !hasError && cations > 0 && anions > 0;
  const balance = readBalance(cations, anions);
  const ec = conductivity.number;
  const tds = solids.number;
  const ratios = ec && {
    cations: againstConductivity(cations, ec),
    anions: againstConductivity(anions, ec),
  };

  /** Points to the side that fits the conductivity worse, when the sides disagree. */
  const findSuspect = (): string => {
    if (!ratios)
      return cations > anions
        ? "Too few anions, or too many cations. Add the conductivity to see which side is more likely."
        : "Too few cations, or too many anions. Add the conductivity to see which side is more likely.";
    const [offCations, offAnions] = [ratios.cations, ratios.anions].map(
      (ratio) => Math.abs(ratio - 1),
    );
    if (Math.abs(offCations - offAnions) < 0.03)
      return "Both sides are equally far from the conductivity, so check that reading too.";
    const isCations = offCations > offAnions;
    const isHigh = (isCations ? ratios.cations : ratios.anions) > 1;
    return `The ${isCations ? "cations" : "anions"} look too ${isHigh ? "high" : "low"} for the conductivity, so check them first.`;
  };

  /** Judges one side against the conductivity. */
  const checkSide = (side: "Cations" | "Anions", ratio: number): Check => ({
    level: ratio >= 0.8 && ratio <= 1.2 ? "good" : "advice",
    text: `${side} are ${formatFixed(ratio, 2)} times what the conductivity suggests. Usual is 0.8 to 1.2.`,
  });

  const checks: Check[] = isReady
    ? [
        ...(balance.fits
          ? []
          : [{ level: "missing", text: findSuspect() } as const]),
        ...(ratios
          ? [
              checkSide("Cations", ratios.cations),
              checkSide("Anions", ratios.anions),
            ]
          : []),
        ...(tds && ec
          ? [
              {
                level: tds / ec >= 0.55 && tds / ec <= 0.7 ? "good" : "advice",
                text: `TDS ÷ conductivity is ${formatFixed(tds / ec, 2)}. Usual for drinking water is 0.55 to 0.70.`,
              } as const,
            ]
          : []),
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          {SIDES.map(({ side, title }) => (
            <fieldset key={side} className="space-y-3">
              <legend className="mb-3 text-sm font-medium">{title}</legend>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                {fields
                  .filter(({ ion }) => ion.side === side)
                  .map(({ ion, field }) =>
                    ion.forms.length > 1 ? (
                      <div
                        key={ion.id}
                        className="grid grid-cols-[minmax(0,1fr)_8rem] items-start gap-2"
                      >
                        <NumberField
                          label={ion.label}
                          {...field.props}
                          hint="mg/L"
                        />
                        <SelectField
                          label="Reported"
                          value={formOf(ion.id)}
                          onChange={(value) =>
                            setForms((current) => ({
                              ...current,
                              [ion.id]: value,
                            }))
                          }
                          options={ion.forms}
                        />
                      </div>
                    ) : (
                      <NumberField
                        key={ion.id}
                        label={ion.label}
                        {...field.props}
                        suffix="mg/L"
                      />
                    ),
                  )}
              </div>
            </fieldset>
          ))}
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">
              To compare with (optional)
            </legend>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Conductivity"
                {...conductivity.props}
                suffix="µS/cm"
                hint="At 25°C. 1 mS/cm is 1,000 µS/cm"
              />
              <NumberField
                label="Measured TDS"
                {...solids.props}
                suffix="mg/L"
                hint="Dried and weighed, not from a meter"
              />
            </div>
          </fieldset>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        isReady ? (
          <>
            <ResultHero
              label="Ion balance"
              value={`${balance.percent > 0 ? "+" : ""}${formatFixed(balance.percent, 2)}%`}
              note={`${balance.fits ? "Within" : "Outside"} the ±${formatNumber(balance.limit, 1)}${balance.unit === "%" ? "%" : " meq/L"} allowed for this water`}
              tone={balance.fits ? "good" : "bad"}
            />
            <ResultRows
              rows={[
                { label: "Cations", value: `${formatFixed(cations, 2)} meq/L` },
                { label: "Anions", value: `${formatFixed(anions, 2)} meq/L` },
                {
                  label: "Difference",
                  value: `${formatFixed(cations - anions, 2)} meq/L`,
                },
                {
                  label: "Calculated TDS",
                  value: `${formatNumber(sums.solids, 0)} mg/L`,
                },
                ...(tds
                  ? [
                      {
                        label: "Measured ÷ calculated TDS",
                        value: formatFixed(tds / sums.solids, 2),
                      },
                    ]
                  : []),
              ]}
            />
            <CheckList checks={checks} />
          </>
        ) : (
          <ResultEmpty>
            {hasError
              ? "Correct the marked figures"
              : "Enter at least one cation and one anion"}
          </ResultEmpty>
        )
      }
      working={
        isReady && (
          <FigureTable
            caption="Charge of each ion"
            head={["Ion", "mg/L", "meq/L", "Share of its side"]}
            rows={sums.lines.map(({ label, side, value, charge }) => [
              label,
              formatNumber(value, 3),
              formatFixed(charge, 3),
              `${formatFixed((charge / (side === "cation" ? cations : anions)) * 100, 1)}%`,
            ])}
            note="meq/L is mg/L divided by the equivalent weight. The balance is (cations − anions) ÷ (cations + anions)."
          />
        )
      }
    />
  );
};

export default WaterAnalysisChecker;
