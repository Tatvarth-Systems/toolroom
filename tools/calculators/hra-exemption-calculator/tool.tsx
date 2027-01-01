"use client";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatRupees, readNumber } from "@/lib/money";

import { AddRow, RowCard, useRows } from "../_kit/rows";
import {
  HALF_CITIES,
  LANDLORD_PAN_LIMIT,
  usefulRent,
  wholeYear,
  type Stretch,
} from "./logic";

const OTHER = "other";
const CITIES = [
  ...HALF_CITIES.map((name) => ({ value: name, label: `${name} (50%)` })),
  { value: OTHER, label: "Any other place (40%)" },
];

const BLANK = { months: "", salary: "", hra: "", rent: "", city: OTHER };
const EXAMPLE = [
  {
    months: "12",
    salary: "50,000",
    hra: "25,000",
    rent: "22,000",
    city: "Pune",
  },
];
const AMOUNT = { max: 1e9 };

const REASONS = {
  received: "the allowance you got",
  overTenth: "rent minus a tenth of salary",
  share: "the share of salary for your city",
} as const;

/** Works out the tax-free part of house rent allowance, also when rent, pay or city change in the year. */
const HraExemptionCalculator = () => {
  const { rows, full, change, add, remove, clear } = useRows(
    EXAMPLE,
    BLANK,
    12,
  );
  const read = rows.map((row) => ({
    row,
    months: readNumber(row.months, {
      exclusiveMin: true,
      max: 12,
      integer: true,
    }),
    salary: readNumber(row.salary, { ...AMOUNT, exclusiveMin: true }),
    hra: readNumber(row.hra, AMOUNT),
    rent: readNumber(row.rent, AMOUNT),
  }));
  const stretches = read.flatMap(({ row, months, salary, hra, rent }) =>
    months.value !== undefined &&
    salary.value !== undefined &&
    hra.value !== undefined &&
    rent.value !== undefined
      ? [
          {
            months: months.value,
            salary: salary.value,
            hra: hra.value,
            rent: rent.value,
            halfCity: row.city !== OTHER,
          } satisfies Stretch,
        ]
      : [],
  );
  const year = wholeYear(stretches);
  const tooLong = year.months > 12;
  const ready = stretches.length === rows.length && !tooLong;

  const last = stretches.at(-1);
  const useful = last && usefulRent(last);
  const checks: Check[] = ready
    ? [
        {
          level: "advice",
          text: "This exemption exists only in the old tax regime. In the new regime all of the allowance is taxed.",
        },
        ...(year.rent > LANDLORD_PAN_LIMIT
          ? [
              {
                level: "advice",
                text: "Your rent is above ₹1 lakh for the year, so your employer needs the landlord's PAN on Form 124.",
              } as const,
            ]
          : []),
        ...(last && useful !== undefined && last.hra > 0
          ? [
              last.rent < useful
                ? ({
                    level: "advice",
                    text: `The exemption would grow with rent up to ${formatRupees(useful)} a month.`,
                  } as const)
                : ({
                    level: "good",
                    text: `Your rent already gives the most this pay allows. Rent above ${formatRupees(useful)} a month adds nothing.`,
                  } as const),
            ]
          : []),
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <ul className="space-y-4">
            {read.map(({ row, months, salary, hra, rent }, index) => (
              <RowCard
                key={row.id}
                title={
                  rows.length === 1
                    ? "Your pay and rent"
                    : `Part ${index + 1} of the year`
                }
                onRemove={rows.length > 1 ? () => remove(row.id) : undefined}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <NumberField
                    label="Basic pay and DA per month"
                    prefix="₹"
                    value={row.salary}
                    error={salary.error}
                    onChange={(value) => change(row.id, { salary: value })}
                  />
                  <NumberField
                    label="HRA per month"
                    prefix="₹"
                    value={row.hra}
                    error={hra.error}
                    onChange={(value) => change(row.id, { hra: value })}
                  />
                  <NumberField
                    label="Rent per month"
                    prefix="₹"
                    value={row.rent}
                    error={rent.error}
                    onChange={(value) => change(row.id, { rent: value })}
                  />
                  <NumberField
                    label="Months"
                    value={row.months}
                    error={months.error}
                    onChange={(value) => change(row.id, { months: value })}
                  />
                  <SelectField
                    label="City of the rented home"
                    value={row.city}
                    onChange={(value) => change(row.id, { city: value })}
                    options={CITIES}
                  />
                </div>
              </RowCard>
            ))}
          </ul>
          <FigureActions onClear={() => clear()}>
            <AddRow
              disabled={full}
              onClick={() => {
                const { salary, hra, rent, city } = rows[rows.length - 1];
                add({ salary, hra, rent, city });
              }}
            >
              Rent, pay or city changed
            </AddRow>
          </FigureActions>
        </>
      }
      results={
        ready ? (
          <>
            <ResultHero
              label="HRA free of tax"
              value={formatRupees(year.exempt)}
              note={
                stretches.length === 1
                  ? `Decided by ${REASONS[year.parts[0].decidedBy]}.`
                  : `Added up over ${year.months} months.`
              }
            />
            <ResultRows
              rows={[
                { label: "HRA received", value: formatRupees(year.received) },
                { label: "Rent paid", value: formatRupees(year.rent) },
                {
                  label: "HRA that is taxed",
                  value: formatRupees(year.taxable),
                  strong: true,
                },
              ]}
            />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `HRA received: ${formatRupees(year.received)}`,
                `Rent paid: ${formatRupees(year.rent)}`,
                `Free of tax: ${formatRupees(year.exempt)}`,
                `Taxed: ${formatRupees(year.taxable)}`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {tooLong
              ? `The parts add up to ${year.months} months. A tax year has 12.`
              : "Fill in pay, HRA, rent and months to see the exemption"}
          </ResultEmpty>
        )
      }
      working={
        ready && (
          <div className="space-y-6">
            {stretches.map((stretch, index) => {
              const { months, salary, hra, rent, halfCity } = stretch;
              const part = year.parts[index];
              return (
                <Working
                  key={rows[index].id}
                  steps={[
                    {
                      label: `${stretches.length > 1 ? `Part ${index + 1}. ` : ""}Allowance received`,
                      sum: `${formatRupees(hra)} × ${months}`,
                      result: formatRupees(part.received),
                    },
                    {
                      label: "Rent above a tenth of salary",
                      sum: `(${formatRupees(rent)} − ${formatRupees(salary / 10)}) × ${months}`,
                      result: formatRupees(part.overTenth),
                    },
                    {
                      label: `${halfCity ? 50 : 40}% of salary`,
                      sum: `${formatRupees(salary)} × ${halfCity ? 50 : 40}% × ${months}`,
                      result: formatRupees(part.share),
                    },
                    {
                      label: "The smallest of the three is free of tax",
                      sum: REASONS[part.decidedBy],
                      result: formatRupees(part.exempt),
                    },
                  ]}
                />
              );
            })}
          </div>
        )
      }
    />
  );
};

export default HraExemptionCalculator;
