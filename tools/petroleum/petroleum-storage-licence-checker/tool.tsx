"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
} from "@/components/tool/calculator";
import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { readNumber, type NumberRules } from "@/lib/money";
import { SafetyNote } from "@/tools/chemistry/_kit/safety-note";

import { checkStorage, PRODUCTS, type Form } from "./logic";

type Row = { product: string; litres: string; container: string };

const MOST_ROWS = 8;
const EXAMPLE: Row[] = [
  { product: "diesel", litres: "5000", container: "5000" },
];
const BLANK: Row = { product: "diesel", litres: "", container: "" };

const FORMS: Record<Form, { purpose: string; office: string }> = {
  XII: {
    purpose: "Class A up to 300 litres, in drums or cans",
    office: "District authority",
  },
  XIII: {
    purpose: "Class B up to 25,000 litres, in drums or small tanks",
    office: "District authority",
  },
  XIV: {
    purpose: "Tanks with a pump that fuels motor vehicles",
    office: "PESO, circle or sub-circle office",
  },
  XV: {
    purpose: "Storage in tanks above 1,000 litres (an installation)",
    office: "PESO, circle office",
  },
  XVI: {
    purpose: "Larger amounts or several classes, in drums or small tanks",
    office: "PESO, circle office",
  },
};

/** Reads litres. */
const read = (text: string, rules: NumberRules = {}) =>
  readNumber(text, { locale: "en-IN", max: 1e9, ...rules });

/** Tells whether fuel stored in India needs a licence under the Petroleum Rules, and which one. */
const PetroleumStorageLicenceChecker = () => {
  const [rows, setRows] = useState<Row[]>(EXAMPLE);
  const [isSold, setIsSold] = useState(false);
  const [isForEngine, setIsForEngine] = useState(false);
  const [hasPump, setHasPump] = useState(false);
  /** Changes one figure of one product. */
  const change = (index: number, part: Partial<Row>) =>
    setRows((current) =>
      current.map((row, at) => (at === index ? { ...row, ...part } : row)),
    );
  const checked = rows.map((row) => {
    const litres = read(row.litres, { exclusiveMin: true });
    const container = read(row.container, { exclusiveMin: true });
    return {
      litres,
      container,
      kind: PRODUCTS.find(({ value }) => value === row.product)!.kind,
    };
  });
  const isReady =
    rows.length > 0 &&
    checked.every(
      ({ litres, container }) =>
        litres.value !== undefined && container.value !== undefined,
    );
  const hasPetrol = checked.some(({ kind }) => kind === "A");
  const answer = isReady
    ? checkStorage(
        checked.map(({ kind, litres, container }) => ({
          kind,
          litres: litres.value!,
          container: container.value!,
        })),
        {
          isSold: hasPetrol && isSold,
          isForEngine: hasPetrol && isForEngine,
          hasPump,
        },
      )
    : undefined;
  const form = answer?.form && FORMS[answer.form];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <p className="text-sm text-muted">
              Everything kept at one place. Leave out the tank that is built
              into a vehicle or attached to an engine.
            </p>
            {rows.map((row, index) => (
              <div
                key={index}
                role="group"
                aria-label={`Product ${index + 1}`}
                className="space-y-3 rounded-card border border-border p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-sans text-sm font-medium tracking-normal">
                    Product {index + 1}
                    <span className="text-muted">
                      {checked[index].kind === "none"
                        ? ", outside the rules"
                        : `, class ${checked[index].kind}`}
                    </span>
                  </h2>
                  {rows.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove product ${index + 1}`}
                      onClick={() =>
                        setRows(rows.filter((_, at) => at !== index))
                      }
                    >
                      <X aria-hidden="true" />
                    </Button>
                  )}
                </div>
                <SelectField
                  label="What is it?"
                  value={row.product}
                  onChange={(product) => change(index, { product })}
                  options={PRODUCTS}
                />
                <div className="grid items-start gap-3 sm:grid-cols-2">
                  <NumberField
                    label="Most you will keep"
                    suffix="litres"
                    value={row.litres}
                    error={checked[index].litres.error}
                    onChange={(litres) => change(index, { litres })}
                  />
                  <NumberField
                    label="Largest tank or drum"
                    suffix="litres"
                    value={row.container}
                    error={checked[index].container.error}
                    onChange={(container) => change(index, { container })}
                  />
                </div>
              </div>
            ))}
            <Button
              variant="secondary"
              size="sm"
              disabled={rows.length >= MOST_ROWS}
              onClick={() => setRows([...rows, BLANK])}
            >
              <Plus aria-hidden="true" />
              Add product
            </Button>
            <div className="flex flex-col gap-2">
              <Checkbox
                label="A pump at the tank fills vehicles"
                checked={hasPump}
                onChange={(event) => setHasPump(event.target.checked)}
              />
              {hasPetrol && (
                <>
                  <Checkbox
                    label="Class A is sold to others"
                    checked={isSold}
                    onChange={(event) => setIsSold(event.target.checked)}
                  />
                  <Checkbox
                    label="Class A only runs our own vehicle or engine"
                    checked={isForEngine}
                    onChange={(event) => setIsForEngine(event.target.checked)}
                  />
                </>
              )}
            </div>
          </>
        }
        results={
          answer ? (
            <>
              <ResultHero
                label="Under the Petroleum Rules"
                value={form ? "Licence needed" : "No licence needed"}
                note={form && `Form ${answer.form}: ${form.purpose}`}
                tone={form ? "bad" : "good"}
              />
              {form && (
                <p className="text-sm">
                  <span className="text-muted">Granted by: </span>
                  {form.office}
                </p>
              )}
              <CheckList
                title="Why"
                checks={answer.reasons.map((text) => ({
                  level: "missing",
                  text,
                }))}
              />
              <CheckList
                title="Rules that still apply"
                checks={answer.duties.map((text) => ({
                  level: "advice",
                  text,
                }))}
              />
            </>
          ) : (
            <ResultEmpty>Enter the litres and the largest tank</ResultEmpty>
          )
        }
      />
      <SafetyNote>
        A first answer, not legal advice. Ask the PESO office before you order a
        tank. State fire, factory, environment and local rules can ask for
        permission even where this page finds no licence.
      </SafetyNote>
    </div>
  );
};

export default PetroleumStorageLicenceChecker;
