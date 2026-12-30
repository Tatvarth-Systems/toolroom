"use client";

import { useRef, useState } from "react";

import { ResultRows } from "@/components/tool/calculator";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatNumber } from "@/lib/money";
import { cn } from "@/lib/utils";

import { ELEMENTS, type Element } from "../_kit/atomic-weights";
import { FACTS } from "./element-facts";
import {
  BLOCKS,
  cellFigure,
  periodOf,
  placeOf,
  searchElements,
  toCelsius,
  VIEWS,
  writeShells,
  writeWeight,
  type Block,
  type View,
} from "./logic";

const FILLS: Readonly<Record<Block, string>> = {
  "Alkali metal": "bg-rose-100 dark:bg-rose-900",
  "Alkaline earth metal": "bg-orange-100 dark:bg-orange-900",
  "Transition metal": "bg-slate-200 dark:bg-slate-700",
  "Post-transition metal": "bg-lime-100 dark:bg-lime-900",
  Metalloid: "bg-teal-100 dark:bg-teal-900",
  Nonmetal: "bg-sky-100 dark:bg-sky-900",
  Halogen: "bg-indigo-100 dark:bg-indigo-900",
  "Noble gas": "bg-purple-100 dark:bg-purple-900",
  Lanthanide: "bg-pink-100 dark:bg-pink-900",
  Actinide: "bg-amber-100 dark:bg-amber-900",
};

/** Writes a temperature in °C and kelvin. */
const temperature = (kelvin?: number): string =>
  kelvin === undefined
    ? "Not known"
    : `${formatNumber(toCelsius(kelvin), 1)} °C (${formatNumber(kelvin, 1)} K)`;

/** Shows everything known about the chosen element. */
const ElementCard = ({ element }: { element: Element }) => {
  const facts = FACTS[element.symbol];
  const { column, row } = placeOf(element.z);
  return (
    <section
      aria-label={element.name}
      className="grid gap-x-8 gap-y-4 rounded-card border border-border-strong bg-surface p-5 md:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <div role="status" className="space-y-1">
        <p className="text-sm text-muted">Element {element.z}</p>
        <p className="text-6xl font-semibold">{element.symbol}</p>
        <h2 className="font-sans text-xl font-semibold tracking-normal">
          {element.name}
        </h2>
        <p className="text-sm text-muted">{facts.block}</p>
      </div>
      <div className="grid gap-x-8 sm:grid-cols-2">
        <ResultRows
          rows={[
            {
              label: "Atomic weight",
              value: element.isotope
                ? `${writeWeight(element)}, an isotope`
                : formatNumber(element.weight, 9),
              strong: true,
            },
            ...(element.range
              ? [
                  {
                    label: "Found in nature",
                    value: element.range.join(" to "),
                  },
                ]
              : []),
            {
              label: "Group and period",
              value: `${row > 7 ? "f-block" : column}, ${periodOf(element.z)}`,
            },
            { label: "Electrons", value: writeShells(facts.shells) },
            {
              label: "Oxidation states",
              value: facts.oxidation ?? "Not known",
            },
            {
              label: "Electronegativity",
              value: facts.electronegativity
                ? formatNumber(facts.electronegativity)
                : "Not known",
            },
          ]}
        />
        <ResultRows
          rows={[
            {
              label: "At room temperature",
              value: element.z >= 104 ? `expected ${facts.state}` : facts.state,
            },
            { label: "Melting point", value: temperature(facts.melts) },
            { label: "Boiling point", value: temperature(facts.boils) },
            {
              label: "Density",
              value:
                facts.density === undefined
                  ? "Not known"
                  : `${formatNumber(facts.density, 8)} g/cm³`,
            },
            {
              label: "First ionization energy",
              value: facts.ionization
                ? `${formatNumber(facts.ionization, 3)} eV`
                : "Not known",
            },
            { label: "Discovered", value: facts.found },
          ]}
        />
      </div>
    </section>
  );
};

/** Interactive periodic table with search, several figures to show and a card for each element. */
const PeriodicTable = () => {
  const card = useRef<HTMLDivElement>(null);
  const [symbol, setSymbol] = useState("Cu");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>("weight");
  const found = searchElements(query);
  const chosen =
    found.find((element) => element.symbol === symbol) ??
    found[0] ??
    ELEMENTS.find((element) => element.symbol === symbol) ??
    ELEMENTS[0];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label="Find an element"
          value={query}
          onChange={setQuery}
          placeholder="Name, symbol or number"
          error={
            query.trim() && !found.length ? "No element like that" : undefined
          }
          spellCheck={false}
        />
        <SelectField
          label="Show under each symbol"
          value={view}
          onChange={(value) => setView(value as View)}
          options={VIEWS}
        />
      </div>
      <div ref={card} className="scroll-mt-20">
        <ElementCard element={chosen} />
      </div>
      <div
        role="region"
        aria-label="Periodic table"
        tabIndex={0}
        className="overflow-x-auto pb-2"
      >
        <div className="grid min-w-[56rem] grid-cols-[repeat(18,minmax(0,1fr))] grid-rows-[repeat(7,auto)_0.75rem_repeat(2,auto)] gap-1">
          {ELEMENTS.map((element) => {
            const { column, row } = placeOf(element.z);
            const isChosen = element.symbol === chosen.symbol;
            return (
              <button
                key={element.symbol}
                type="button"
                aria-pressed={isChosen}
                aria-label={`${element.name}, ${element.z}`}
                onClick={() => {
                  setSymbol(element.symbol);
                  setQuery("");
                  // On a phone the card is often above the screen when an element is tapped.
                  card.current?.scrollIntoView({ block: "nearest" });
                }}
                style={{ gridColumn: column, gridRow: row }}
                className={cn(
                  "cursor-pointer rounded-md border border-transparent px-1 py-1.5 text-center text-foreground transition-opacity hover:border-foreground",
                  FILLS[FACTS[element.symbol].block as Block],
                  isChosen && "border-foreground ring-2 ring-ring",
                  found.length > 0 && !found.includes(element) && "opacity-30",
                )}
              >
                <span className="block text-[10px] leading-none opacity-80">
                  {element.z}
                </span>
                <span className="block text-base leading-tight font-semibold">
                  {element.symbol}
                </span>
                <span className="block text-[10px] leading-tight tabular-nums">
                  {cellFigure(element, view)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <ul
        aria-label="Colours"
        className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted"
      >
        {BLOCKS.map((block) => (
          <li key={block} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                "size-3 rounded-sm border border-border-strong",
                FILLS[block],
              )}
            />
            {block}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PeriodicTable;
