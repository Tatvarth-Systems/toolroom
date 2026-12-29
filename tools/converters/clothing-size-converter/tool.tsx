"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
  type ResultRow,
} from "@/components/tool/calculator";
import { FigureTable } from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { readNumber } from "@/lib/money";

import {
  bothUnits,
  CM_PER_INCH,
  MEN,
  menByBody,
  WOMEN,
  WOMEN_SYSTEMS,
  womenByBody,
  type BodyPart,
  type MenGarment,
  type MenSize,
  type WomenSize,
  type WomenSystem,
} from "./logic";

const GARMENTS = [
  { value: "women", label: "Women's dresses and tops" },
  { value: "jacket", label: "Men's jackets and suits" },
  { value: "shirt", label: "Men's shirts, by collar" },
  { value: "trousers", label: "Men's trousers and jeans" },
];

const WAYS = [
  { value: "size", label: "I know a size" },
  { value: "body", label: "I have measurements" },
] as const;

const UNITS = [
  { value: "cm", label: "cm" },
  { value: "in", label: "inches" },
] as const;

const PARTS: readonly { id: BodyPart; name: string }[] = [
  { id: "bust", name: "Bust" },
  { id: "waist", name: "Waist" },
  { id: "hips", name: "Hips" },
];

/** What to measure for each men's garment. */
const MEN_PARTS: Readonly<Record<MenGarment, string>> = {
  jacket: "Chest",
  shirt: "Neck",
  trousers: "Waist",
};

/** Example measurements in centimetres. */
const EXAMPLE_CM: Readonly<Record<string, number>> = {
  bust: 91,
  waist: 75,
  hips: 101,
  jacket: 102,
  shirt: 39.5,
  trousers: 86,
};

/** Rows of every country's number for a woman's size. */
const womenRows = (size: WomenSize): ResultRow[] => [
  ...WOMEN_SYSTEMS.map(({ id, name }) => ({
    label: name,
    value: String(size[id]),
  })),
  { label: "Letter size", value: size.letter },
  { label: "Bust", value: bothUnits(size.bust) },
  { label: "Waist", value: bothUnits(size.waist) },
  { label: "Hips", value: bothUnits(size.hips) },
];

/** Rows for a man's size. */
const menRows = (garment: MenGarment, size: MenSize): ResultRow[] => [
  { label: "US, UK and Australia", value: String(size.inches) },
  { label: "Europe", value: String(size.eu) },
  ...(size.letter ? [{ label: "Letter size", value: size.letter }] : []),
  { label: MEN_PARTS[garment], value: bothUnits(size.cm) },
];

/** Converts clothing sizes between countries, or finds them from body measurements. */
const ClothingSizeConverter = () => {
  const [garment, setGarment] = useState("women");
  const [way, setWay] = useState<(typeof WAYS)[number]["value"]>("size");
  const [system, setSystem] = useState<WomenSystem>("us");
  const [womenUk, setWomenUk] = useState(12);
  const [menSystem, setMenSystem] = useState<"inches" | "eu">("inches");
  const [menInches, setMenInches] = useState<Record<MenGarment, number>>({
    jacket: 40,
    shirt: 15.5,
    trousers: 32,
  });
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [typed, setTyped] = useState<Record<string, string>>({});

  const men = garment === "women" ? undefined : (garment as MenGarment);
  const perUnit = unit === "in" ? CM_PER_INCH : 1;
  /** Reads a measurement in centimetres, with the props for its field. */
  const measure = (key: string) => {
    const value =
      typed[key] ?? String(Math.round((EXAMPLE_CM[key] / perUnit) * 2) / 2);
    const read = readNumber(value, { exclusiveMin: true, max: 300 });
    return {
      cm: read.value === undefined ? undefined : read.value * perUnit,
      props: {
        value,
        error: read.error,
        suffix: unit,
        onChange: (next: string) =>
          setTyped((current) => ({ ...current, [key]: next })),
      },
    };
  };
  const body = {
    bust: measure("bust"),
    waist: measure("waist"),
    hips: measure("hips"),
  };
  const manly = men && measure(men);

  const found = womenByBody({
    bust: body.bust.cm,
    waist: body.waist.cm,
    hips: body.hips.cm,
  });
  const woman =
    way === "size"
      ? WOMEN.find(({ uk }) => uk === womenUk)
      : found === "outside"
        ? undefined
        : found?.size;
  const man =
    men &&
    (way === "size"
      ? MEN[men].find(({ inches }) => inches === menInches[men])
      : manly?.cm === undefined
        ? undefined
        : menByBody(men, manly.cm));
  const uneven =
    way === "body" &&
    !men &&
    typeof found === "object" &&
    new Set(found.parts.map(({ size }) => size.uk)).size > 1
      ? found.parts
          .map(
            ({ part, size }) =>
              `${PARTS.find(({ id }) => id === part)?.name.toLowerCase()} US ${size.us}`,
          )
          .join(", ")
      : "";

  const answer = men
    ? man && {
        label:
          menSystem === "eu" && way === "size"
            ? "In the US and UK"
            : "In Europe",
        value:
          menSystem === "eu" && way === "size"
            ? String(man.inches)
            : `EU ${man.eu}`,
        note: way === "body" ? `US and UK ${man.inches}` : undefined,
        rows: menRows(men, man),
      }
    : woman && {
        label:
          way === "body"
            ? "Your US size"
            : system === "us"
              ? "In the UK"
              : "In the US",
        value:
          way === "size" && system === "us"
            ? `UK ${woman.uk}`
            : `US ${woman.us}`,
        note: uneven
          ? `Your measurements differ: ${uneven}. This is the largest.`
          : `EU ${woman.fr} in most shops, ${woman.de} in Germany`,
        rows: womenRows(woman),
      };

  return (
    <CalculatorLayout
      inputs={
        <>
          <SelectField
            label="Clothes"
            options={GARMENTS}
            value={garment}
            onChange={setGarment}
          />
          <SegmentedControl
            label="What you know"
            options={WAYS}
            value={way}
            onChange={setWay}
          />
          {way === "size" && !men && (
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Size from"
                options={WOMEN_SYSTEMS.map(({ id, name }) => ({
                  value: id,
                  label: name,
                }))}
                value={system}
                onChange={(next) => setSystem(next as WomenSystem)}
              />
              <SelectField
                label="Size"
                options={WOMEN.map((size) => ({
                  value: String(size.uk),
                  label: String(size[system]),
                }))}
                value={String(womenUk)}
                onChange={(next) => setWomenUk(Number(next))}
              />
            </div>
          )}
          {way === "size" && men && (
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Size from"
                options={[
                  { value: "inches", label: "US, UK and Australia" },
                  { value: "eu", label: "Europe" },
                ]}
                value={menSystem}
                onChange={(next) => setMenSystem(next as "inches" | "eu")}
              />
              <SelectField
                label="Size"
                options={MEN[men].map((size) => ({
                  value: String(size.inches),
                  label: String(size[menSystem]),
                }))}
                value={String(menInches[men])}
                onChange={(next) =>
                  setMenInches((current) => ({
                    ...current,
                    [men]: Number(next),
                  }))
                }
              />
            </div>
          )}
          {way === "body" && (
            <div className="space-y-4">
              <SegmentedControl
                label="Units"
                options={UNITS}
                value={unit}
                onChange={(next) => {
                  setUnit(next);
                  setTyped({});
                }}
              />
              <div className="grid gap-4 sm:grid-cols-3">
                {men ? (
                  <NumberField label={MEN_PARTS[men]} {...measure(men).props} />
                ) : (
                  PARTS.map(({ id, name }) => (
                    <NumberField key={id} label={name} {...body[id].props} />
                  ))
                )}
              </div>
              <p className="text-sm text-muted">
                Measure the body, not the clothes, with the tape level and not
                pulled tight.
                {!men && " Leave out any you don't have."}
              </p>
            </div>
          )}
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label={answer.label}
              value={answer.value}
              note={answer.note}
            />
            <ResultRows rows={answer.rows} />
            <CopyButton
              value={answer.rows
                .map(({ label, value }) => `${String(label)}: ${value}`)
                .join("\n")}
              label="Copy sizes"
            />
          </>
        ) : (
          <ResultEmpty>
            {found === "outside" || (men && manly?.cm !== undefined)
              ? "That is outside this chart. Check the units, or use the shop's own chart"
              : "Enter a measurement"}
          </ResultEmpty>
        )
      }
      working={
        men ? (
          <FigureTable
            caption={
              GARMENTS.find(({ value }) => value === garment)?.label ?? ""
            }
            head={["US and UK", "Europe", MEN_PARTS[men]]}
            rows={MEN[men].map((size) => [
              String(size.inches),
              String(size.eu),
              `${Math.round(size.cm * 2) / 2} cm`,
            ])}
            note="Shops cut differently, so check the shop's own chart when it has one."
          />
        ) : (
          <FigureTable
            caption="Women's size chart, bust in cm"
            head={["US", "UK", "EU", "DE", "IT", "Bust"]}
            rows={WOMEN.map((size) => [
              ...[size.us, size.uk, size.fr, size.de, size.it].map(String),
              String(size.bust),
            ])}
            note="EU is the French number most shops print. Shops cut differently, so check their own chart when there is one."
          />
        )
      }
    />
  );
};

export default ClothingSizeConverter;
