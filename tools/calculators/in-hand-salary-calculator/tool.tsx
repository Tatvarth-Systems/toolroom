"use client";

import { useState } from "react";

import {
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatRupees } from "@/lib/money";

import { TAX_YEAR, type Regime } from "../_kit/income-tax";
import { inHand, type InHand, type Offer, type Situation } from "./logic";

const REGIMES = [
  { value: "new", label: "New regime" },
  { value: "old", label: "Old regime" },
] as const;

const PF_CHOICES = [
  { value: "ceiling", label: "12% of pay up to ₹25,000" },
  { value: "full", label: "12% of all basic pay" },
  { value: "none", label: "No PF" },
];

const AMOUNT = { exclusiveMin: true, max: 1e10 };
const EXTRA = { max: 1e10 };
const KEEP = { basicPercent: "50" };

/** Rounds to the rupee and writes it. */
const rupees = (value: number): string => formatRupees(Math.round(value));

/** Lists an ordinary month and the year behind it. */
const offerRows = (answer: InHand, situation: Situation) => [
  { label: "Monthly pay before cuts", value: rupees(answer.monthlyGross) },
  { label: "Your PF", value: rupees(-answer.monthlyPf) },
  { label: "Income tax (TDS)", value: rupees(-answer.monthlyTax) },
  { label: "Profession tax", value: rupees(-situation.professionTax / 12) },
  ...(situation.monthlyCuts
    ? [{ label: "Other cuts", value: rupees(-situation.monthlyCuts) }]
    : []),
  { label: "In hand each month", value: rupees(answer.monthly), strong: true },
  ...(answer.variableAfterTax
    ? [
        {
          label: "Variable pay after tax, if paid in full",
          value: rupees(answer.variableAfterTax),
        },
      ]
    : []),
  { label: "In hand in the year", value: rupees(answer.yearly), strong: true },
  {
    label: "Saved in PF, both shares",
    value: rupees(answer.employeePf + answer.employerPf),
  },
  ...(answer.gratuity
    ? [{ label: "Set aside for gratuity", value: rupees(answer.gratuity) }]
    : []),
  { label: "Income tax for the year", value: rupees(answer.tax) },
];

/** Keeps one offer's fields and works it out; the offers differ only in their example. */
const useOffer = (example: { ctc: string; variable: string }) => {
  const { figure, clear } = useFigures(
    { ...example, basicPercent: "50", otherCosts: "" },
    KEEP,
  );
  const [pf, setPf] = useState<Offer["pf"]>("ceiling");
  const [gratuity, setGratuity] = useState(true);
  const ctc = figure("ctc", AMOUNT);
  const variable = figure("variable", {
    max: ctc.number ?? EXTRA.max,
    exclusiveMax: true,
  });
  const basicPercent = figure("basicPercent", { min: 10, max: 100 });
  const otherCosts = figure("otherCosts", EXTRA);
  const ready =
    ctc.number !== undefined &&
    basicPercent.number !== undefined &&
    !variable.error &&
    !otherCosts.error;
  return {
    clear,
    fields: { ctc, variable, basicPercent, otherCosts },
    pf,
    setPf,
    gratuity,
    setGratuity,
    ready,
    offer: {
      ctc: ctc.number ?? 0,
      variable: variable.number ?? 0,
      basicPercent: basicPercent.number ?? 0,
      pf,
      gratuity,
      otherCosts: otherCosts.number ?? 0,
    } satisfies Offer,
  };
};

type OfferState = ReturnType<typeof useOffer>;

/** The fields of one offer with its answer underneath. */
const OfferCard = ({
  title,
  state,
  answer,
  situation,
}: {
  title?: string;
  state: OfferState;
  answer?: InHand;
  situation: Situation;
}) => {
  const { fields } = state;
  return (
    <section
      aria-label={title ?? "Your offer"}
      className="space-y-5 rounded-card border border-border bg-surface p-4"
    >
      {title && (
        <h2 className="font-sans text-base font-semibold tracking-normal">
          {title}
        </h2>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          label="CTC per year"
          prefix="₹"
          hint="12 LPA is 12,00,000"
          {...fields.ctc.props}
        />
        <NumberField
          label="Variable or bonus in it"
          prefix="₹"
          hint="Not paid every month"
          {...fields.variable.props}
        />
        <NumberField
          label="Basic pay"
          suffix="%"
          hint={
            fields.basicPercent.number !== undefined &&
            fields.basicPercent.number < 50
              ? "Under half: PF and gratuity may be counted on more than basic"
              : "Share of the CTC without variable pay"
          }
          {...fields.basicPercent.props}
        />
        <NumberField
          label="Other costs in it"
          prefix="₹"
          hint="Insurance, meals: never paid as money"
          {...fields.otherCosts.props}
        />
        <SelectField
          label="Provident fund"
          value={state.pf}
          onChange={(value) => state.setPf(value as Offer["pf"])}
          options={PF_CHOICES}
          className="sm:col-span-2"
        />
      </div>
      <Checkbox
        label="The CTC includes gratuity"
        checked={state.gratuity}
        onChange={(event) => state.setGratuity(event.target.checked)}
      />
      {answer ? (
        <>
          <ResultHero
            label="In hand each month"
            value={rupees(answer.monthly)}
            note={`${Math.round((answer.yearly / state.offer.ctc) * 100)}% of the CTC reaches your bank over the year.`}
          />
          <ResultRows rows={offerRows(answer, situation)} />
          <CopyButton
            value={offerRows(answer, situation)
              .map(({ label, value }) => `${label}: ${value}`)
              .join("\n")}
            label="Copy results"
          />
        </>
      ) : (
        <ResultEmpty>
          {state.ready
            ? "The parts come to more than the CTC. Lower the basic pay or the costs."
            : "Enter the CTC and the basic pay to see the in-hand salary"}
        </ResultEmpty>
      )}
    </section>
  );
};

/** Turns a CTC into the pay that reaches the bank, for one offer or two side by side. */
const InHandSalaryCalculator = () => {
  const [regime, setRegime] = useState<Regime>("new");
  const [compare, setCompare] = useState(false);
  const { figure, clear } = useFigures({
    professionTax: "2,500",
    deductions: "",
    monthlyCuts: "",
  });
  const professionTax = figure("professionTax", { max: 2_500 });
  const deductions = figure("deductions", EXTRA);
  const monthlyCuts = figure("monthlyCuts", EXTRA);
  const first = useOffer({ ctc: "12,00,000", variable: "1,00,000" });
  const second = useOffer({ ctc: "13,50,000", variable: "3,00,000" });

  const situation: Situation = {
    regime,
    professionTax: professionTax.number ?? 0,
    deductions: deductions.number ?? 0,
    monthlyCuts: monthlyCuts.number ?? 0,
  };
  const wrong =
    professionTax.error || deductions.error || monthlyCuts.error ? true : false;
  /** Works out an offer once its fields are usable. */
  const solve = (state: OfferState) =>
    state.ready && !wrong ? inHand(state.offer, situation) : undefined;
  const [one, two] = [solve(first), solve(second)];
  const gap = one && two ? Math.round(two.monthly - one.monthly) : 0;
  const yearGap = one && two ? Math.round(two.yearly - one.yearly) : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl
            label="Tax regime"
            options={REGIMES}
            value={regime}
            onChange={setRegime}
          />
          <Checkbox
            label="Compare with a second offer"
            checked={compare}
            onChange={(event) => setCompare(event.target.checked)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NumberField
            label="Profession tax per year"
            prefix="₹"
            hint="₹2,500 in Maharashtra for most; 0 in states without it"
            {...professionTax.props}
          />
          <NumberField
            label="Other cuts per month"
            prefix="₹"
            hint="ESI, meal card, insurance you pay"
            {...monthlyCuts.props}
          />
          {regime === "old" && (
            <NumberField
              label="Your deductions per year"
              prefix="₹"
              hint="HRA, insurance, home loan. PF is counted already"
              {...deductions.props}
            />
          )}
        </div>
        <FigureActions
          onClear={() => {
            clear();
            first.clear();
            second.clear();
          }}
        >
          <p className="text-sm text-muted">Tax rates of {TAX_YEAR}.</p>
        </FigureActions>
      </div>
      {compare && one && two && (
        <ResultHero
          label="Which offer pays more"
          value={
            gap === 0
              ? "Same each month"
              : `Offer ${gap > 0 ? "B" : "A"}: ${rupees(Math.abs(gap))} more a month`
          }
          note={
            yearGap === 0
              ? "Over the whole year they pay the same."
              : `Over the year, with variable pay in full, offer ${yearGap > 0 ? "B" : "A"} puts ${rupees(Math.abs(yearGap))} more in your bank.`
          }
        />
      )}
      <div className={compare ? "grid gap-6 lg:grid-cols-2" : "max-w-2xl"}>
        <OfferCard
          title={compare ? "Offer A" : undefined}
          state={first}
          answer={one}
          situation={situation}
        />
        {compare && (
          <OfferCard
            title="Offer B"
            state={second}
            answer={two}
            situation={situation}
          />
        )}
      </div>
    </div>
  );
};

export default InHandSalaryCalculator;
