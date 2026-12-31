"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { formatFigures, formatFixed } from "../_kit/amounts";
import { AreaField, readAreas } from "../_kit/area-field";
import { spreadOf } from "../_kit/statistics";
import {
  contentOf,
  onDriedBasis,
  roundLike,
  standardStrength,
  strengthOf,
  type Solution,
} from "./logic";

type Product = "raw" | "tablet" | "liquid";

const PRODUCTS = [
  { value: "raw", label: "Raw material" },
  { value: "tablet", label: "Tablets, capsules" },
  { value: "liquid", label: "Liquids" },
] as const;

const EXAMPLES: Record<Product, { areas: string; amount: string }> = {
  raw: { areas: "2929104 2929463", amount: "50.75" },
  tablet: { areas: "2901134 2897463", amount: "58.75" },
  liquid: { areas: "2901134 2897463", amount: "2" },
};

/** Puts the four figures of a solution together; undefined while something is missing. */
const toSolution = (
  amount?: number,
  flask?: number,
  taken?: number,
  into?: number,
): Solution | undefined =>
  amount && flask && Boolean(taken) === Boolean(into)
    ? { amount, flask, taken, into }
    : undefined;

/** Writes a dilution as part of a sum. */
const writeDilution = ({ flask, taken, into }: Solution): string =>
  `${formatFigures(flask)}${taken && into ? ` × ${formatFigures(taken)} ÷ ${formatFigures(into)}` : ""}`;

const HplcAssayCalculator = () => {
  const [product, setProduct] = useState<Product>("raw");
  const [standardAreas, setStandardAreas] = useState(
    "2953606 2921057 2920293 2936718 2928947",
  );
  const [typedAreas, setTypedAreas] = useState<string>();
  const { figure, clear } = useFigures(
    {
      standardWeight: "50.55",
      purity: "99.5",
      standardWater: "",
      standardFlask: "100",
      standardTaken: "5",
      standardInto: "50",
      raw: EXAMPLES.raw.amount,
      tablet: EXAMPLES.tablet.amount,
      liquid: EXAMPLES.liquid.amount,
      flask: "100",
      taken: "5",
      into: "50",
      loss: "0.12",
      average: "295",
      claim: "250",
      liquidClaim: "125",
      per: "5",
      low: "",
      high: "",
    },
    { per: "5" },
  );
  const positive = { exclusiveMin: true };
  const percent = { max: 100, exclusiveMax: true };
  const standardWeight = figure("standardWeight", positive);
  const purity = figure("purity", { ...positive, max: 110 });
  const standardWater = figure("standardWater", percent);
  const standardFlask = figure("standardFlask", positive);
  const standardTaken = figure("standardTaken", positive);
  const standardInto = figure("standardInto", positive);
  const amount = figure(product, positive);
  const flask = figure("flask", positive);
  const taken = figure("taken", positive);
  const into = figure("into", positive);
  const loss = figure("loss", percent);
  const average = figure("average", positive);
  const claim = figure("claim", positive);
  const liquidClaim = figure("liquidClaim", positive);
  const per = figure("per", positive);
  const low = figure("low", positive);
  const high = figure("high", positive);

  const isRaw = product === "raw";
  const isTablet = product === "tablet";
  const sampleAreas = typedAreas ?? EXAMPLES[product].areas;
  const standardRead = readAreas(standardAreas);
  const sampleRead = readAreas(sampleAreas);
  const standardSpread = spreadOf(standardRead.areas);
  const sampleSpread = spreadOf(sampleRead.areas);
  const standard = toSolution(
    standardWeight.number,
    standardFlask.number,
    standardTaken.number,
    standardInto.number,
  );
  const sample = toSolution(
    amount.number,
    flask.number,
    taken.number,
    into.number,
  );
  const hasWrong = [
    standardWater,
    standardTaken,
    standardInto,
    taken,
    into,
    loss,
  ].some(({ error }) => error);
  const strength =
    standard && purity.number
      ? standardStrength(standard, purity.number, standardWater.number)
      : undefined;
  const content =
    !hasWrong && strength && sample && standardSpread && sampleSpread
      ? contentOf(sampleSpread.mean, standardSpread.mean, strength, sample)
      : undefined;
  // The unit that the label speaks of: one tablet, or so many mL.
  const unit = isTablet ? average.number : per.number;
  const labelled = isTablet ? claim.number : liquidClaim.number;
  const found = !isRaw && content && unit ? content * unit : undefined;
  const asIs =
    content && isRaw
      ? content * 100
      : found && labelled
        ? (found * 100) / labelled
        : undefined;
  const isDried = isRaw && Boolean(loss.number);
  const result = asIs && isDried ? onDriedBasis(asIs, loss.number ?? 0) : asIs;
  const isBelow = Boolean(
    result && low.number && roundLike(result, low.props.value) < low.number,
  );
  const isAbove = Boolean(
    result && high.number && roundLike(result, high.props.value) > high.number,
  );
  const hasLimit = Boolean(low.number || high.number);
  const isBadLimit = Boolean(
    low.number && high.number && low.number > high.number,
  );
  const amountUnit = product === "liquid" ? "mL" : "mg";
  const ratio =
    standardSpread && sampleSpread
      ? sampleSpread.mean / standardSpread.mean
      : undefined;

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What was tested"
            className="flex-wrap"
            options={PRODUCTS}
            value={product}
            onChange={setProduct}
          />
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">Standard</legend>
            <AreaField
              label="Peak areas of the standard"
              value={standardAreas}
              onChange={setStandardAreas}
              error={standardRead.error}
            />
            <div className="grid items-start gap-3 sm:grid-cols-3">
              <NumberField
                label="Weight"
                {...standardWeight.props}
                suffix="mg"
              />
              <NumberField
                label="Purity or potency"
                {...purity.props}
                suffix="%"
              />
              <NumberField
                label="Water (optional)"
                {...standardWater.props}
                suffix="%"
                hint="If the purity is on the dried basis and you didn't dry it"
              />
              <NumberField
                label="First flask"
                {...standardFlask.props}
                suffix="mL"
              />
              <NumberField
                label="Taken from it"
                {...standardTaken.props}
                suffix="mL"
                hint="Blank if you didn't dilute further"
              />
              <NumberField
                label="Diluted to"
                {...standardInto.props}
                suffix="mL"
              />
            </div>
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">Sample</legend>
            <AreaField
              label="Peak areas of the sample"
              value={sampleAreas}
              onChange={setTypedAreas}
              error={sampleRead.error}
            />
            <div className="grid items-start gap-3 sm:grid-cols-3">
              <NumberField
                label={product === "liquid" ? "Volume taken" : "Weight taken"}
                {...amount.props}
                suffix={amountUnit}
              />
              {isRaw && (
                <NumberField
                  label="Loss or water (optional)"
                  {...loss.props}
                  suffix="%"
                  hint="Gives the dried basis"
                />
              )}
              {isTablet && (
                <>
                  <NumberField
                    label="Average weight"
                    {...average.props}
                    suffix="mg"
                    hint="Of a tablet, or of a capsule's content"
                  />
                  <NumberField
                    label="Label claim"
                    {...claim.props}
                    suffix="mg"
                    hint="In each tablet or capsule"
                  />
                </>
              )}
              {product === "liquid" && (
                <>
                  <NumberField
                    label="Label claim"
                    {...liquidClaim.props}
                    suffix="mg"
                  />
                  <NumberField label="In each" {...per.props} suffix="mL" />
                </>
              )}
            </div>
            <div className="grid items-start gap-3 sm:grid-cols-3">
              <NumberField
                label="Sample, first flask"
                {...flask.props}
                suffix="mL"
              />
              <NumberField label="Sample, taken" {...taken.props} suffix="mL" />
              <NumberField
                label="Sample, diluted to"
                {...into.props}
                suffix="mL"
              />
            </div>
          </fieldset>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Lower limit (optional)"
              {...low.props}
              suffix="%"
            />
            <NumberField
              label="Upper limit (optional)"
              {...high.props}
              suffix="%"
              error={
                high.error ?? (isBadLimit ? "Below the lower limit" : undefined)
              }
            />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setStandardAreas("");
              setTypedAreas("");
            }}
          />
        </>
      }
      results={
        result && asIs && content ? (
          <>
            <ResultHero
              label={
                isRaw
                  ? isDried
                    ? "Assay on the dried basis"
                    : "Assay as is"
                  : "Assay, of the label claim"
              }
              value={`${formatFixed(result, 2)}%`}
              tone={
                hasLimit && !isBadLimit
                  ? isBelow || isAbove
                    ? "bad"
                    : "good"
                  : "default"
              }
              note={
                hasLimit && !isBadLimit
                  ? isBelow
                    ? "Below the lower limit"
                    : isAbove
                      ? "Above the upper limit"
                      : "Within the limits, rounded to their decimals"
                  : undefined
              }
            />
            <ResultRows
              rows={[
                ...(isDried
                  ? [
                      {
                        label: "Assay as is",
                        value: `${formatFixed(asIs, 2)}%`,
                        strong: true,
                      },
                    ]
                  : []),
                ...(found
                  ? [
                      {
                        label: isTablet
                          ? "In each tablet or capsule"
                          : `In ${formatFigures(per.number ?? 0)} mL`,
                        value: `${formatFigures(found, 5)} mg`,
                        strong: true,
                      },
                    ]
                  : []),
                {
                  label: "Mean area, standard",
                  value: formatFigures(standardSpread?.mean ?? 0, 7),
                },
                {
                  label: "Mean area, sample",
                  value: formatFigures(sampleSpread?.mean ?? 0, 7),
                },
                ...(standardSpread?.relative !== undefined
                  ? [
                      {
                        label: "RSD of the standard",
                        value: `${formatFixed(standardSpread.relative, 2)}%`,
                      },
                    ]
                  : []),
              ]}
            />
            <CheckList
              checks={[
                ...((standardSpread?.count ?? 0) < 3
                  ? [
                      {
                        level: "advice" as const,
                        text: "Inject the standard several times. One or two areas don't show whether the system repeats.",
                      },
                    ]
                  : []),
                ...((standardSpread?.relative ?? 0) > 2
                  ? [
                      {
                        level: "advice" as const,
                        text: "The standard varies by more than 2%, which is more than most assay methods allow. Check your method before you use the result.",
                      },
                    ]
                  : []),
                ...(ratio && (ratio < 0.8 || ratio > 1.2)
                  ? [
                      {
                        level: "advice" as const,
                        text: "Sample and standard areas are more than 20% apart. A single standard works best when both are close.",
                      },
                    ]
                  : []),
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the areas, weights and dilutions of standard and sample
          </ResultEmpty>
        )
      }
      working={
        result &&
        asIs &&
        strength &&
        standard &&
        sample &&
        ratio &&
        content && (
          <Working
            steps={[
              {
                label: "Standard solution",
                sum: `${formatFigures(standard.amount)} mg ÷ ${writeDilution(standard)} × ${formatFigures(purity.number ?? 0)}%${standardWater.number ? ` × (100 − ${formatFigures(standardWater.number)})%` : ""}`,
                result: `${formatFigures(strength)} mg/mL`,
              },
              {
                label: "Sample solution",
                sum: `${formatFigures(sample.amount)} ${amountUnit} ÷ ${writeDilution(sample)}`,
                result: `${formatFigures(strengthOf(sample))} ${amountUnit}/mL`,
              },
              {
                label: "Area ratio",
                sum: `${formatFigures(sampleSpread?.mean ?? 0, 7)} ÷ ${formatFigures(standardSpread?.mean ?? 0, 7)}`,
                result: formatFigures(ratio),
              },
              {
                label: `Active substance in each ${amountUnit} of sample`,
                sum: `${formatFigures(ratio)} × ${formatFigures(strength)} ÷ ${formatFigures(strengthOf(sample))}`,
                result: `${formatFigures(content)} mg`,
              },
              ...(isRaw
                ? [
                    {
                      label: "Assay as is",
                      sum: `${formatFigures(content)} × 100`,
                      result: `${formatFixed(asIs, 2)}%`,
                    },
                  ]
                : [
                    {
                      label: isTablet
                        ? "In each unit"
                        : "In the labelled volume",
                      sum: `${formatFigures(content)} × ${formatFigures(unit ?? 0)} ${amountUnit}`,
                      result: `${formatFigures(found ?? 0)} mg`,
                    },
                    {
                      label: "Of the label claim",
                      sum: `${formatFigures(found ?? 0)} ÷ ${formatFigures(labelled ?? 0)} × 100`,
                      result: `${formatFixed(asIs, 2)}%`,
                    },
                  ]),
              ...(isDried
                ? [
                    {
                      label: "On the dried basis",
                      sum: `${formatFigures(asIs)} × 100 ÷ (100 − ${formatFigures(loss.number ?? 0)})`,
                      result: `${formatFixed(result, 2)}%`,
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default HplcAssayCalculator;
