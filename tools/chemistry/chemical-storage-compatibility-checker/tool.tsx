"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
} from "@/components/tool/calculator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

import { SafetyNote } from "../_kit/safety-note";
import { GROUPS, type Group } from "./groups";
import {
  findConflicts,
  MOST,
  planPlaces,
  readItems,
  type Placed,
} from "./logic";

const EXAMPLE =
  "Hydrochloric acid\nNitric acid\nSodium hydroxide\nAcetone\nMethanol\nSodium hypochlorite\nPotassium permanganate\nSodium chloride";
const OPTIONS = [
  { value: "", label: "Choose a group" },
  ...Object.entries(GROUPS).map(([value, label]) => ({ value, label })),
];

/** Compares chemicals by hazard group and sorts them into places. */
const ChemicalStorageCompatibilityChecker = () => {
  const [text, setText] = useState(EXAMPLE);
  const [chosen, setChosen] = useState<Record<string, Group | "">>({});
  const items = readItems(text);
  const placed = items.flatMap((item): Placed[] => {
    const group = chosen[item.key] ?? item.group;
    return group ? [{ ...item, group }] : [];
  });
  const open = items.length - placed.length;
  const conflicts = findConflicts(placed);
  const apart = conflicts.filter(({ level }) => level === "apart").length;
  const places = planPlaces(placed, conflicts);

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <TextField
              label="Chemicals, one on each line"
              rows={8}
              value={text}
              onChange={setText}
              spellCheck={false}
              hint={`Names or formulas of up to ${MOST} chemicals`}
            />
            <Button variant="ghost" size="sm" onClick={() => setText("")}>
              <Eraser aria-hidden="true" />
              Clear
            </Button>
            {items.length > 0 && (
              <fieldset>
                <legend className="mb-1 text-sm font-medium">
                  Hazard group of each
                </legend>
                <p className="mb-3 text-sm text-muted">
                  Filled in for chemicals we know. Compare it with sections 2, 7
                  and 10 of the safety data sheet and change it if needed.
                </p>
                <div className="grid items-start gap-3 sm:grid-cols-2">
                  {items.map((item) => (
                    <SelectField
                      key={item.key}
                      label={item.name}
                      value={chosen[item.key] ?? item.group ?? ""}
                      options={OPTIONS}
                      onChange={(group) =>
                        setChosen((current) => ({
                          ...current,
                          [item.key]: group as Group | "",
                        }))
                      }
                    />
                  ))}
                </div>
              </fieldset>
            )}
          </>
        }
        results={
          <>
            {placed.length > 1 ? (
              <ResultHero
                label="Pairs to keep apart"
                value={String(apart)}
                note={
                  conflicts.length
                    ? `${conflicts.length - apart} more need separate trays`
                    : "No known conflict. Check the safety data sheets"
                }
                tone={apart ? "bad" : "default"}
              />
            ) : (
              <ResultEmpty>
                Enter two or more chemicals and choose their groups
              </ResultEmpty>
            )}
            {open > 0 && (
              <p className="text-sm text-warning">
                {open === 1
                  ? "1 chemical has no group yet and isn’t compared."
                  : `${open} chemicals have no group yet and aren’t compared.`}
              </p>
            )}
            <SafetyNote>
              This compares groups of hazards, not every reaction. A pair that
              isn’t listed can still be dangerous. The safety data sheet and
              your safety officer have the last word.
            </SafetyNote>
          </>
        }
      />
      {conflicts.length > 0 && (
        <section aria-labelledby="pairs" className="space-y-3">
          <h2 id="pairs" className="font-sans text-base font-semibold">
            Pairs and reasons
          </h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {conflicts.map(({ one, other, level, reason }) => (
              <li
                key={`${one.key}|${other.key}`}
                className="rounded-card border border-border bg-surface p-3 text-sm"
              >
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  <span className="wrap-anywhere">
                    {one.name} + {other.name}
                  </span>
                  <Badge tone={level === "apart" ? "accent" : "neutral"}>
                    {level === "apart" ? "Keep apart" : "Separate trays"}
                  </Badge>
                </p>
                <p className="mt-1 text-muted">{reason}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {placed.length > 1 && (
        <section aria-labelledby="places" className="space-y-3">
          <h2 id="places" className="font-sans text-base font-semibold">
            A way to split them: {places.length}{" "}
            {places.length === 1 ? "place" : "places"}
          </h2>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((place, index) => (
              <li
                key={index}
                className="rounded-card border border-border bg-surface p-3 text-sm"
              >
                <p className="mb-1 font-medium">Place {index + 1}</p>
                <ul className="space-y-0.5 text-muted">
                  {place.map(({ key, name }) => (
                    <li key={key} className="wrap-anywhere">
                      {name}
                    </li>
                  ))}
                </ul>
                {conflicts.some(
                  ({ one, other }) =>
                    place.includes(one) && place.includes(other),
                ) && (
                  <p className="mt-2 text-warning">
                    Needs separate trays inside, see the pairs above.
                  </p>
                )}
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted">
            No pair within a place has to be kept apart by these rules.
            Flammable liquids still need a flammables cabinet, and cylinders a
            chain and fresh air.
          </p>
        </section>
      )}
    </div>
  );
};

export default ChemicalStorageCompatibilityChecker;
