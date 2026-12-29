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
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatPercent } from "@/lib/money";

import { pounds, type BandTax } from "../_kit/uk";
import {
  ADS,
  calculateStampDuty,
  FIRST_TIME_LIMIT,
  TAX_NAMES,
  type Buyer,
  type Nation,
} from "./logic";

const NATIONS: readonly { value: Nation; label: string }[] = [
  { value: "england", label: "England or NI" },
  { value: "scotland", label: "Scotland" },
  { value: "wales", label: "Wales" },
];

const BUYERS: readonly { value: Buyer; label: string }[] = [
  { value: "home", label: "Moving home, or my only home" },
  { value: "first", label: "First-time buyer" },
  { value: "additional", label: "Second home or buy-to-let" },
];

const EXAMPLE = { price: "350,000" };

/** Describes the part of the price in a band, e.g. "£125,000–£250,000". */
const bandText = ({ from, upTo }: BandTax): string =>
  from === 0
    ? `Up to ${pounds(upTo)}`
    : upTo === Infinity
      ? `Above ${pounds(from)}`
      : `${pounds(from)}–${pounds(upTo)}`;

/** UK stamp duty calculator UI: a home's price in, SDLT, LBTT or LTT with every band out. */
const UkStampDutyCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, {}, "en-GB");
  const [nation, setNation] = useState<Nation>("england");
  const [buyer, setBuyer] = useState<Buyer>("home");
  const [nonResident, setNonResident] = useState(false);
  const price = figure("price", { max: 1e9, exclusiveMin: true });

  const input = { nation, buyer, nonResident };
  const result =
    price.number === undefined
      ? undefined
      : calculateStampDuty({ ...input, price: price.number });

  const checks: Check[] = [];
  if (result && price.number !== undefined) {
    const usual = calculateStampDuty({
      ...input,
      buyer: "home",
      price: price.number,
    }).total;
    if (result.relief)
      checks.push({
        level: "good",
        text: `First-time buyer relief saves you ${pounds(usual - result.total)}. Everyone buying with you must be a first-time buyer too.`,
      });
    if (
      buyer === "first" &&
      nation === "england" &&
      price.number > FIRST_TIME_LIMIT
    )
      checks.push({
        level: "advice",
        text: `There is no first-time buyer relief above ${pounds(FIRST_TIME_LIMIT)}, so the usual rates apply to the whole price.`,
      });
    if (buyer === "first" && nation === "wales")
      checks.push({
        level: "advice",
        text: "Wales has no relief for first-time buyers. Its tax starts at a higher price instead, £225,000.",
      });
    if (buyer === "additional" && result.total > usual)
      checks.push({
        level: "advice",
        text: `Owning another home adds ${pounds(result.total - usual)}. If you are replacing your main home and sell the old one later, you may get this back.`,
      });
  }

  const rows = result
    ? [
        {
          label: "Share of the price",
          value: formatPercent(result.effective, 2),
        },
        {
          label: "Price and tax together",
          value: pounds((price.number ?? 0) + result.total),
          strong: true,
        },
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Where the home is"
            options={NATIONS}
            value={nation}
            onChange={setNation}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Price" prefix="£" {...price.props} />
            <SelectField
              label="You are buying as"
              value={buyer}
              onChange={(value) => setBuyer(value as Buyer)}
              options={BUYERS}
            />
          </div>
          <FigureActions onClear={clear}>
            {nation === "england" && (
              <Checkbox
                label="A buyer spent fewer than 183 days in the UK in the last 12 months"
                checked={nonResident}
                onChange={(event) => setNonResident(event.target.checked)}
              />
            )}
          </FigureActions>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={TAX_NAMES[nation]}
              value={pounds(result.total)}
              note={
                result.total === 0 ? "Nothing to pay at this price" : undefined
              }
            />
            <ResultRows rows={rows} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `${TAX_NAMES[nation]}: ${pounds(result.total)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the price of the home</ResultEmpty>
        )
      }
      working={
        result && (
          <div className="space-y-6">
            <FigureTable
              caption="Tax in each band"
              head={["Part of the price", "Rate", "Tax"]}
              rows={[
                ...result.bands.map((band) => [
                  bandText(band),
                  `${band.rate}%`,
                  pounds(band.tax),
                ]),
                ...(result.supplement > 0
                  ? [
                      [
                        "Additional Dwelling Supplement",
                        `${ADS}%`,
                        pounds(result.supplement),
                      ],
                    ]
                  : []),
                ["Total", "", pounds(result.total)],
              ]}
              note="For homes bought by people. Companies, leases with rent, six or more homes at once and shops or land follow other rules. Rates checked on 29 December 2026."
            />
            <FigureTable
              caption="The same price across the UK"
              head={["Nation", "Tax"]}
              rows={NATIONS.map(({ value, label }) => [
                label,
                pounds(
                  calculateStampDuty({
                    ...input,
                    nation: value,
                    price: price.number ?? 0,
                  }).total,
                ),
              ])}
            />
          </div>
        )
      }
    />
  );
};

export default UkStampDutyCalculator;
