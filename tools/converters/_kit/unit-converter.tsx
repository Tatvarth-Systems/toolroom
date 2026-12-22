"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowUpDown } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
} from "@/components/tool/calculator";
import { Working, type WorkingStep } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect } from "@/tools/data/_table/controls";
import { ValueList, type ValueItem } from "@/tools/developer/_kit/value-list";

import {
  convert,
  formatQuantity,
  fromBase,
  midSentence,
  readMeasure,
  toBase,
  withUnit,
  type MeasureResult,
  type Unit,
} from "./units";

const DECIMAL_OPTIONS = [
  { value: "auto", label: "Auto" },
  ...["0", "1", "2", "3", "4", "6", "10"].map((value) => ({
    value,
    label: value,
  })),
];

export type UnitConverterProps = {
  units: readonly Unit[];
  /** What the page opens with. */
  example: { text: string; from: string; to: string };
  /** Popular conversions offered as one-tap buttons, as [from, to] ids. */
  pairs: readonly (readonly [string, string])[];
  hint?: ReactNode;
  /** Digit grouping; Indian for land, international elsewhere. */
  locale?: string;
  /** Extra results that aren't one unit, such as feet and inches. */
  extras?: (base: number) => readonly ValueItem[];
  /** Replaces the usual "times the factor" working. */
  working?: (value: number, from: Unit, to: Unit) => readonly WorkingStep[];
  /** Reads the amount box; replaces the usual reader. */
  read?: (text: string, units: readonly Unit[], chosen: Unit) => MeasureResult;
  /** Says why an amount can't exist, such as a temperature below absolute zero. */
  check?: (base: number) => string | undefined;
  allowNegative?: boolean;
  /** More options, shown above the amount. */
  children?: ReactNode;
  /** Optional settings for the extra results, shown below the units. */
  after?: ReactNode;
};

/** Menu of units, grouped by system. */
const UnitSelect = ({
  label,
  units,
  value,
  onChange,
}: {
  label: string;
  units: readonly Unit[];
  value: string;
  onChange: (id: string) => void;
}) => {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <Select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full"
      >
        {[...new Set(units.map((unit) => unit.system))].map((system) => (
          <optgroup key={system} label={system}>
            {units
              .filter((unit) => unit.system === system)
              .map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {[unit.name, unit.plural].some(
                    (name) => name.toLowerCase() === unit.symbol.toLowerCase(),
                  )
                    ? unit.plural
                    : `${unit.plural} (${unit.symbol})`}
                </option>
              ))}
          </optgroup>
        ))}
      </Select>
    </Field>
  );
};

/** Converter for one kind of unit: the asked-for answer, its working, and every other unit at once. */
export const UnitConverter = ({
  units,
  example,
  pairs,
  hint,
  locale,
  extras,
  working,
  read = readMeasure,
  check,
  allowNegative,
  children,
  after,
}: UnitConverterProps) => {
  const [text, setText] = useState(example.text);
  const [fromId, setFromId] = useState(example.from);
  const [toId, setToId] = useState(example.to);
  const [decimals, setDecimals] = useState("auto");

  // Land units depend on the state chosen, so a picked unit can disappear.
  const chosen = units.find((unit) => unit.id === fromId) ?? units[0];
  const picked = units.find((unit) => unit.id === toId) ?? units[1];
  const places = decimals === "auto" ? "auto" : Number(decimals);

  const reading = read(text, units, chosen);
  const measure = reading.measure;
  // Typing "30 C" while converting to Celsius can only mean the other way round.
  const to =
    measure?.typed && measure.unit.id === picked.id && chosen.id !== picked.id
      ? chosen
      : picked;
  const base = measure && toBase(measure.value, measure.unit);
  const error =
    reading.error ??
    (measure && !allowNegative && measure.value < 0
      ? "Can't be negative"
      : base !== undefined && check
        ? check(base)
        : undefined);
  const valid = measure && base !== undefined && !error;
  const from = measure?.unit ?? chosen;

  /** Formats an amount the way the visitor chose. */
  const show = (value: number, unit: Unit): string =>
    withUnit(value, unit, places, locale);

  /** Swaps the two units, keeping the typed amount. */
  const swap = () => {
    // A unit typed in the box would win over the menu, so keep only its number.
    if (measure?.typed) setText(String(Number(measure.value.toPrecision(12))));
    setFromId(to.id);
    setToId(from.id);
  };

  /** Applies one of the popular conversions. */
  const pick = (nextFrom: string, nextTo: string) => {
    if (measure?.typed) setText(String(Number(measure.value.toPrecision(12))));
    setFromId(nextFrom);
    setToId(nextTo);
  };

  /** Shows the single multiplication behind a conversion. */
  const usualWorking = (value: number): WorkingStep[] => {
    const factor = formatQuantity(convert(1, from, to), 10, locale);
    if (Boolean(from.inverse) !== Boolean(to.inverse))
      return [
        {
          label: `Divide ${factor} by the figure, because one counts distance and the other counts fuel`,
          sum: `${factor} ÷ ${formatQuantity(value, 10, locale)}`,
          result: show(convert(value, from, to), to),
        },
      ];
    return [
      {
        label: `Multiply by the number of ${midSentence(to.plural)} in one ${midSentence(from.name)}`,
        sum: `${formatQuantity(value, 10, locale)} × ${factor}`,
        result: show(convert(value, from, to), to),
      },
    ];
  };

  const extraItems = valid ? (extras?.(base) ?? []) : [];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            {children}
            <TextField
              label="Amount"
              value={text}
              onChange={setText}
              error={error}
              hint={
                measure?.typed && valid
                  ? `Read as ${withUnit(measure.value, from, "auto", locale)}, from the unit you typed.`
                  : hint
              }
              spellCheck={false}
              autoCapitalize="off"
            />
            <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
              <UnitSelect
                label="From"
                units={units}
                value={from.id}
                onChange={(id) => pick(id, to.id)}
              />
              <Button
                variant="secondary"
                size="icon"
                className="size-10 justify-self-center sm:rotate-90"
                aria-label="Swap units"
                onClick={swap}
              >
                <ArrowUpDown aria-hidden="true" />
              </Button>
              <UnitSelect
                label="To"
                units={units}
                value={to.id}
                onChange={setToId}
              />
            </div>
            <div
              role="group"
              aria-label="Popular conversions"
              className="flex flex-wrap gap-2"
            >
              {pairs.map(([pairFrom, pairTo]) => {
                const left = units.find((unit) => unit.id === pairFrom);
                const right = units.find((unit) => unit.id === pairTo);
                return (
                  left &&
                  right && (
                    <Button
                      key={`${pairFrom}-${pairTo}`}
                      variant="secondary"
                      size="sm"
                      aria-pressed={from.id === pairFrom && to.id === pairTo}
                      onClick={() => pick(pairFrom, pairTo)}
                    >
                      {left.symbol} → {right.symbol}
                    </Button>
                  )
                );
              })}
            </div>
            {after}
          </>
        }
        results={
          valid ? (
            <>
              <ResultHero
                label={`${measure.typed ? text.trim() : withUnit(measure.value, from, "auto", locale)} → ${to.plural}`}
                value={show(fromBase(base, to), to)}
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CopyButton
                  value={show(fromBase(base, to), to)}
                  label="Copy result"
                />
                <InlineSelect
                  label="Decimals"
                  value={decimals}
                  options={DECIMAL_OPTIONS}
                  onChange={setDecimals}
                />
              </div>
            </>
          ) : (
            <ResultEmpty>Enter an amount to convert it</ResultEmpty>
          )
        }
        working={
          valid &&
          from.id !== to.id && (
            <Working
              steps={
                working?.(measure.value, from, to) ??
                usualWorking(measure.value)
              }
            />
          )
        }
      />
      {valid && (
        <section aria-label="In every unit" className="space-y-4">
          {extraItems.length > 0 && <ValueList items={extraItems} />}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {[...new Set(units.map((unit) => unit.system))].map((system) => (
              <div key={system} className="min-w-0 space-y-2">
                <h3 className="font-sans text-sm font-semibold tracking-normal">
                  {system}
                </h3>
                <ValueList
                  items={units
                    .filter((unit) => unit.system === system)
                    .map((unit) => ({
                      label: unit.plural,
                      value: show(fromBase(base, unit), unit),
                    }))}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
