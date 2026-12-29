"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureTable } from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { readNumber } from "@/lib/money";

import {
  convertShoe,
  LENGTH_RANGE,
  shoeChart,
  sizeLabel,
  sizeList,
  type Fit,
  type ShoeFrom,
} from "./logic";

const FITS = [
  { value: "women", label: "Women" },
  { value: "men", label: "Men" },
  { value: "child", label: "Children" },
] as const;

const CHART_NAMES: Readonly<Record<Fit, string>> = {
  women: "Women's size chart",
  men: "Men's size chart",
  child: "Children's size chart",
};

const FROM = [
  { value: "us", label: "US and Canada size" },
  { value: "uk", label: "UK and India size" },
  { value: "eu", label: "European size" },
  { value: "cm", label: "Foot length in cm" },
  { value: "in", label: "Foot length in inches" },
];

/** A size to begin with in each group and system. */
const START: Readonly<Record<Fit, Readonly<Record<ShoeFrom, string>>>> = {
  women: { us: "8", uk: "6", eu: "39", cm: "24.5", in: "9.6" },
  men: { us: "10", uk: "9", eu: "43", cm: "27", in: "10.6" },
  child: { us: "-2.5", uk: "-3", eu: "27", cm: "16.8", in: "6.6" },
};

/** Writes a length in millimetres as centimetres and inches. */
const lengthText = (mm: number): string =>
  `${(mm / 10).toFixed(1)} cm (${(mm / 25.4).toFixed(1)} in)`;

/** Converts a shoe size or a foot length between US, UK, EU and Japanese sizes. */
const ShoeSizeConverter = () => {
  const [fit, setFit] = useState<Fit>("women");
  const [from, setFrom] = useState<ShoeFrom>("us");
  const [value, setValue] = useState(START.women.us);

  const byLength = from === "cm" || from === "in";
  const perUnit = from === "in" ? 25.4 : 10;
  const [shortest, longest] = LENGTH_RANGE[fit];
  const typed = byLength
    ? readNumber(value, {
        min: Math.ceil((shortest / perUnit) * 10) / 10,
        max: Math.floor((longest / perUnit) * 10) / 10,
      })
    : { value: Number(value), error: undefined };
  const sizes =
    typed.value === undefined ? undefined : convertShoe(fit, from, typed.value);

  const rows = sizes
    ? [
        {
          label: "US and Canada",
          value: sizeLabel(sizes.us, "us", fit),
          strong: true,
        },
        ...(sizes.usSport
          ? [
              {
                label: "US at many sports brands",
                value: String(sizes.usSport),
              },
            ]
          : []),
        { label: "UK and India", value: sizeLabel(sizes.uk, "uk", fit) },
        { label: "Europe", value: `EU ${sizes.eu}` },
        ...(fit === "child"
          ? []
          : [
              {
                label: "Australia and New Zealand",
                value: String(fit === "women" ? sizes.us : sizes.uk),
              },
            ]),
        { label: "Japan (cm)", value: String(sizes.japan) },
        {
          label: byLength ? "Your foot" : "Foot length it fits",
          value: lengthText(sizes.length),
        },
      ]
    : [];
  const hero =
    sizes &&
    (from === "eu"
      ? {
          label: "In the US",
          value: `US ${sizeLabel(sizes.us, "us", fit)}`,
          note: `UK ${sizeLabel(sizes.uk, "uk", fit)}`,
        }
      : {
          label: "In Europe",
          value: `EU ${sizes.eu}`,
          note:
            from === "uk"
              ? `US ${sizeLabel(sizes.us, "us", fit)}`
              : from === "us"
                ? `UK ${sizeLabel(sizes.uk, "uk", fit)}`
                : `US ${sizeLabel(sizes.us, "us", fit)}, UK ${sizeLabel(sizes.uk, "uk", fit)}`,
        });

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Who the shoes are for"
            options={FITS}
            value={fit}
            onChange={(next) => {
              setFit(next);
              setValue(START[next][from]);
            }}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="What you know"
              options={FROM}
              value={from}
              onChange={(next) => {
                setFrom(next as ShoeFrom);
                setValue(START[fit][next as ShoeFrom]);
              }}
            />
            {byLength ? (
              <NumberField
                label="Foot length"
                suffix={from}
                value={value}
                error={typed.error}
                onChange={setValue}
                hint="Heel to longest toe, standing up"
              />
            ) : (
              <SelectField
                label="Size"
                options={sizeList(fit, from).map((size) => ({
                  value: String(size),
                  label: sizeLabel(size, from, fit),
                }))}
                value={value}
                onChange={setValue}
              />
            )}
          </div>
          {fit === "child" && (
            <p className="text-sm text-muted">
              These sizes match the foot itself. Growing feet need some room, so
              shops often fit about one size up.
            </p>
          )}
        </>
      }
      results={
        hero ? (
          <>
            <ResultHero {...hero} />
            <ResultRows rows={rows} />
            <CopyButton
              value={rows
                .map(({ label, value: size }) => `${label}: ${size}`)
                .join("\n")}
              label="Copy sizes"
            />
          </>
        ) : (
          <ResultEmpty>Enter a foot length</ResultEmpty>
        )
      }
      working={
        <FigureTable
          caption={CHART_NAMES[fit]}
          head={["US", "UK", "EU", "Foot"]}
          rows={shoeChart(fit, fit === "child" ? 1 : 0.5).map((size) => [
            sizeLabel(size.us, "us", fit),
            sizeLabel(size.uk, "uk", fit).replace(/^\D+/, ""),
            String(size.eu),
            `${(size.length / 10).toFixed(1)} cm`,
          ])}
          note="Brands differ by about half a size, so check the brand's own chart when it has one."
        />
      }
    />
  );
};

export default ShoeSizeConverter;
