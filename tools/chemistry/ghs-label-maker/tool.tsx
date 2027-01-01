"use client";

import { useState } from "react";
import { Eraser, WandSparkles } from "lucide-react";

import { CheckList, type Check } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { useHydrated } from "@/lib/use-hydrated";
import { roughMeasure } from "@/tools/office/_kit/draw";
import { measureSheet, SheetOutput } from "@/tools/office/_kit/sheet-output";

import { placeLabels, STOCKS, type LabelStock } from "../_kit/label-sheet";
import { PickRow } from "../_kit/pick-row";
import { SafetyNote } from "../_kit/safety-note";
import {
  drawLabel,
  labelText,
  LEAST_SIDE,
  needsMarkInUs,
  pictogramsOf,
  readAdvice,
  readHazards,
  signalOf,
  suggestAdvice,
  usualSide,
  variantsOf,
} from "./logic";
import { SYMBOLS } from "./symbols";

/** Plain sizes to cut out, beside the ready-made sheets. */
const CUTS = {
  "cut-74": {
    label: "74 × 52 mm, to cut",
    paper: "a4",
    width: 74,
    height: 52,
    columns: 2,
    rows: 5,
    gap: 4,
  },
  "cut-105": {
    label: "105 × 74 mm, to cut",
    paper: "a4",
    width: 105,
    height: 74,
    columns: 2,
    rows: 4,
    gap: 0,
  },
  "cut-148": {
    label: "148 × 105 mm, to cut",
    paper: "a4",
    width: 148,
    height: 105,
    columns: 1,
    rows: 2,
    gap: 0,
  },
  "cut-210": {
    label: "210 × 148 mm, half a sheet of A4",
    paper: "a4",
    width: 210,
    height: 148,
    columns: 1,
    rows: 2,
    gap: 0,
  },
} as const satisfies Record<string, LabelStock>;
const SIZES = { ...CUTS, ...STOCKS };
type Size = keyof typeof SIZES;
const SIZE_OPTIONS = Object.entries(SIZES).map(([value, { label }]) => ({
  value,
  label,
}));

const EXAMPLE = {
  product: "Acetone",
  identifier: "CAS 67-64-1",
  hazards: "H225, H319, H336",
  advice: "",
  supplier: "",
  quantity: "2.5 L",
  batch: "",
};
/** Classification of common chemicals as the EU's harmonised list has it. */
const PICKS = [
  { label: "Acetone", identifier: "CAS 67-64-1", value: "H225, H319, H336" },
  { label: "Ethanol", identifier: "CAS 64-17-5", value: "H225" },
  {
    label: "Methanol",
    identifier: "CAS 67-56-1",
    value: "H225, H301, H311, H331, H370",
  },
  { label: "Sodium hydroxide", identifier: "CAS 1310-73-2", value: "H314" },
];

/** Makes labels with GHS signs from the codes of a safety data sheet. */
const GhsLabelMaker = () => {
  const hydrated = useHydrated();
  const [typed, setTyped] = useState(EXAMPLE);
  const [size, setSize] = useState<Size>("cut-105");
  const [variants, setVariants] = useState<Record<string, string>>({});
  /** Changes some fields. */
  const change = (patch: Partial<typeof EXAMPLE>) =>
    setTyped((current) => ({ ...current, ...patch }));

  const { found, unknown } = readHazards(typed.hazards);
  const choices = found
    .map((one) => ({ code: one.code, options: variantsOf(one) }))
    .filter(({ options }) => options.length > 1);
  const hazards = found.map((one) => {
    const options = variantsOf(one);
    return options[Number(variants[one.code] ?? 0)] ?? options[0];
  });
  const usual = suggestAdvice(hazards);
  const advice = readAdvice(typed.advice);
  const lines = typed.advice.trim()
    ? advice.lines
    : readAdvice(usual.join("\n")).lines;
  const pictograms = pictogramsOf(hazards);
  const signal = signalOf(hazards);
  const stock = SIZES[size];
  const label = drawLabel(
    {
      product: typed.product.trim() || "Product name",
      identifier: typed.identifier.trim(),
      hazards: hazards.map(({ text }) => labelText(text)),
      advice: lines.map(({ text }) => labelText(text)),
      signal,
      pictograms,
      supplier: typed.supplier.trim().replace(/\s*\n\s*/g, ", "),
      quantity: typed.quantity.trim(),
      batch: typed.batch.trim(),
    },
    stock,
    hydrated ? measureSheet : roughMeasure,
  );
  const sheets = placeLabels(
    Array<string>(stock.columns * stock.rows).fill(label.svg),
    stock,
    0,
    size.startsWith("cut"),
  );

  const checks: Check[] = [];
  if (!typed.product.trim())
    checks.push({
      level: "missing",
      text: "Add the product name, spelled as on the safety data sheet.",
    });
  if (unknown.length)
    checks.push({
      level: "missing",
      text: `Not in the UN list: ${unknown.join(", ")}. EUH codes are for the EU only; add their words to the advice.`,
    });
  if (advice.unknown.length)
    checks.push({
      level: "missing",
      text: `Unknown code: ${advice.unknown.join(", ")}. Write the sentence itself instead.`,
    });
  if (needsMarkInUs(hazards))
    checks.push({
      level: "advice",
      text: "For the US, the label also needs the exclamation mark. The skull replaces it only for acute toxicity there. UN and EU rules leave it out.",
    });
  if (!label.fits)
    checks.push({
      level: "missing",
      text: "The text doesn’t fit. Choose a larger label or fewer precautionary statements.",
    });
  const gaps = lines.filter(({ hasGap }) => hasGap).map(({ code }) => code);
  if (gaps.length)
    checks.push({
      level: "advice",
      text: `Fill in the dots of ${gaps.join(", ")}: write the code and your own words on one line.`,
    });
  if (!typed.supplier.trim())
    checks.push({
      level: "advice",
      text: "Add name, address and phone of the supplier if the container leaves your site.",
    });
  if (label.fits && pictograms.length && label.side < usualSide(stock) - 0.5)
    checks.push({
      level: "advice",
      text: `The signs are ${label.side.toFixed(0)} mm along a side to make room, less than a fifteenth of the label.`,
    });
  if (label.fits && !checks.length)
    checks.push({
      level: "good",
      text: "Everything fits. Compare the label with section 2 of the safety data sheet.",
    });

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <PickRow
          label="Try an example"
          picks={PICKS}
          onPick={(value) => {
            const pick = PICKS.find((one) => one.value === value);
            if (pick)
              change({
                product: pick.label,
                identifier: pick.identifier,
                hazards: value,
                advice: "",
              });
          }}
        />
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <TextField
            label="Product name"
            value={typed.product}
            onChange={(product) => change({ product })}
          />
          <TextField
            label="CAS number or contents"
            value={typed.identifier}
            onChange={(identifier) => change({ identifier })}
          />
        </div>
        <TextField
          label="Hazard statements (H-codes)"
          rows={2}
          value={typed.hazards}
          onChange={(next) => change({ hazards: next })}
          spellCheck={false}
          hint="Copy them from section 2 of the safety data sheet, words and all if you like"
        />
        {choices.map(({ code, options }) => (
          <SelectField
            key={code}
            label={`Category of ${code}`}
            value={variants[code] ?? "0"}
            onChange={(next) =>
              setVariants((current) => ({ ...current, [code]: next }))
            }
            options={options.map(({ kind, signal: word }, index) => ({
              value: String(index),
              label: word ? `${kind} (${word})` : kind,
            }))}
          />
        ))}
        <TextField
          label="Precautionary statements (P-codes)"
          rows={4}
          value={typed.advice}
          onChange={(next) => change({ advice: next })}
          spellCheck={false}
          placeholder={usual.join("\n")}
          hint="Copy them from the same section. Left blank, common ones for these hazards are used. To use your own words, write them after the code."
        />
        {usual.length > 0 && !typed.advice.trim() && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => change({ advice: usual.join("\n") })}
          >
            <WandSparkles aria-hidden="true" />
            Put the common ones in to edit
          </Button>
        )}
        <TextField
          label="Supplier: name, address, phone"
          rows={2}
          value={typed.supplier}
          onChange={(supplier) => change({ supplier })}
        />
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <TextField
            label="Contents"
            value={typed.quantity}
            onChange={(quantity) => change({ quantity })}
          />
          <TextField
            label="Batch number"
            value={typed.batch}
            onChange={(batch) => change({ batch })}
          />
        </div>
        <SelectField
          label="Label size"
          value={size}
          onChange={(next) => setSize(next as Size)}
          options={SIZE_OPTIONS}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            change({
              product: "",
              identifier: "",
              hazards: "",
              advice: "",
              supplier: "",
              quantity: "",
              batch: "",
            })
          }
        >
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
      <div className="min-w-0 space-y-4">
        <SheetOutput
          sheets={sheets}
          names={[""]}
          alt={[
            `Sheet of labels for ${typed.product.trim() || "a product"}`,
            signal && `signal word ${signal}`,
            pictograms.length &&
              `signs: ${pictograms.map((number) => SYMBOLS[number].name.toLowerCase()).join(", ")}`,
          ]
            .filter(Boolean)
            .join("; ")}
          filename="ghs-label"
        />
        <CheckList checks={checks} />
        <SafetyNote>
          The tool doesn’t classify anything. Codes must come from the
          supplier’s safety data sheet or from a trained person, and signs need
          at least {LEAST_SIDE} mm along a side. Print in color: the frames must
          be red.
        </SafetyNote>
      </div>
    </div>
  );
};

export default GhsLabelMaker;
