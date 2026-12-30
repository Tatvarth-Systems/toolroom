"use client";

import { useState, useSyncExternalStore } from "react";
import { Eraser } from "lucide-react";

import { CheckList, type Check } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatDay, parseDay, todayIso } from "@/lib/dates";
import { readNumber } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";
import { roughMeasure } from "@/tools/office/_kit/draw";
import { measureSheet, SheetOutput } from "@/tools/office/_kit/sheet-output";

import { placeLabels, STOCKS } from "../_kit/label-sheet";
import { drawBottle, expiryOf, SPANS, type Span } from "./logic";

type Row = {
  name: string;
  strength: string;
  lot: string;
  made?: string;
  life: string;
  span: Span;
  storage: string;
  hazard: string;
  copies: string;
};

const EXAMPLE: Row[] = [
  {
    name: "Hydrochloric acid",
    strength: "0.1 N",
    lot: "HCL-014",
    life: "3",
    span: "months",
    storage: "Room temperature",
    hazard: "Corrosive",
    copies: "3",
  },
  {
    name: "Phosphate buffer",
    strength: "pH 7.0, 0.05 M",
    lot: "BUF-102",
    life: "7",
    span: "days",
    storage: "2–8 °C",
    hazard: "",
    copies: "2",
  },
];
const BLANK: Row = {
  name: "",
  strength: "",
  lot: "",
  life: "",
  span: "months",
  storage: "",
  hazard: "",
  copies: "1",
};
const STOCK_OPTIONS = Object.entries(STOCKS).map(([value, { label }]) => ({
  value,
  label,
}));
/** Most labels in one print. */
const MOST = 500;

/** Does nothing, as today's date doesn't need watching. */
const subscribe = () => () => {};

/** Makes sheets of labels for solutions prepared in a lab. */
const LabSolutionLabelMaker = () => {
  const hydrated = useHydrated();
  const today = useSyncExternalStore(subscribe, todayIso, () => "");
  const list = useRows<Row>(EXAMPLE, BLANK, 30);
  const [stockKey, setStockKey] = useState<keyof typeof STOCKS>("a4-21");
  const [by, setBy] = useState("");
  const [lab, setLab] = useState("");
  const [usedText, setUsedText] = useState("0");
  const [hasCode, setHasCode] = useState(true);
  const [hasFrame, setHasFrame] = useState(false);
  const stock = STOCKS[stockKey];
  const each = stock.columns * stock.rows;
  const used = readNumber(usedText || "0", { integer: true, max: each - 1 });

  const bottles = list.rows.map((row, index) => {
    const made = row.made ?? today;
    const day = parseDay(made);
    const life = readNumber(row.life, { integer: true, max: 3650 });
    const copies = readNumber(row.copies, { integer: true, max: MOST });
    const expiry = expiryOf(made, life.value, row.span);
    const drawn = drawBottle(
      {
        name: row.name.trim(),
        strength: row.strength.trim(),
        lot: row.lot.trim(),
        made: day === undefined ? "" : formatDay(day),
        expiry,
        by: by.trim(),
        storage: row.storage.trim(),
        hazard: row.hazard.trim(),
        lab: lab.trim(),
      },
      stock,
      hasCode,
      hydrated ? measureSheet : roughMeasure,
    );
    return {
      row,
      made,
      life,
      copies,
      expiry,
      drawn,
      title: row.name.trim() || `Solution ${index + 1}`,
    };
  });
  const ready = bottles.filter(({ row }) => row.name.trim());
  const labels = ready
    .flatMap(({ drawn, copies }) =>
      Array<string>(copies.value ?? 0).fill(drawn.svg),
    )
    .slice(0, MOST);
  const sheets = placeLabels(labels, stock, used.value ?? 0, hasFrame);
  const checks: Check[] = [];
  for (const { title, drawn, expiry } of ready) {
    if (!drawn.fits)
      checks.push({
        level: "missing",
        text: `${title}: the text doesn’t fit. Shorten it or choose larger labels.`,
      });
    if (hasCode && !drawn.hasCode)
      checks.push({
        level: "advice",
        text: `${title}: no room for a readable QR code on this label.`,
      });
    if (!expiry)
      checks.push({ level: "advice", text: `${title}: no use-by date.` });
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <TextField
            label="Prepared by"
            value={by}
            onChange={setBy}
            placeholder="Name or initials"
          />
          <TextField label="Lab or company" value={lab} onChange={setLab} />
        </div>
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Solutions</legend>
          <ol className="mb-3 space-y-3">
            {bottles.map(({ row, made, life, copies, expiry, title }) => (
              <RowCard
                key={row.id}
                title={title}
                onRemove={
                  list.rows.length > 1 ? () => list.remove(row.id) : undefined
                }
              >
                <div className="grid grid-cols-2 items-start gap-3">
                  <TextField
                    label="Name"
                    value={row.name}
                    onChange={(name) => list.change(row.id, { name })}
                  />
                  <TextField
                    label="Strength"
                    value={row.strength}
                    onChange={(strength) => list.change(row.id, { strength })}
                  />
                  <DateField
                    label="Prepared on"
                    value={made}
                    onChange={(next) => list.change(row.id, { made: next })}
                  />
                  <TextField
                    label="Lot number"
                    value={row.lot}
                    onChange={(lot) => list.change(row.id, { lot })}
                  />
                  <NumberField
                    label="Good for"
                    value={row.life}
                    onChange={(next) => list.change(row.id, { life: next })}
                    error={life.error}
                    hint={expiry && `Use by ${expiry}`}
                  />
                  <SelectField
                    label="Unit"
                    value={row.span}
                    onChange={(span) =>
                      list.change(row.id, { span: span as Span })
                    }
                    options={SPANS}
                  />
                  <TextField
                    label="Storage"
                    value={row.storage}
                    onChange={(storage) => list.change(row.id, { storage })}
                  />
                  <TextField
                    label="Hazard in words"
                    value={row.hazard}
                    onChange={(hazard) => list.change(row.id, { hazard })}
                  />
                  <NumberField
                    label="Copies"
                    value={row.copies}
                    onChange={(next) => list.change(row.id, { copies: next })}
                    error={copies.error}
                  />
                </div>
              </RowCard>
            ))}
          </ol>
          <AddRow disabled={list.full} onClick={() => list.add()}>
            Add a solution
          </AddRow>
        </fieldset>
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <SelectField
            label="Label sheet"
            value={stockKey}
            onChange={(next) => setStockKey(next as keyof typeof STOCKS)}
            options={STOCK_OPTIONS}
          />
          <NumberField
            label="Labels already used"
            value={usedText}
            onChange={setUsedText}
            error={used.error}
            hint="On the first sheet, so you can finish it"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Checkbox
            label="QR code with the text of the label"
            checked={hasCode}
            onChange={(event) => setHasCode(event.target.checked)}
          />
          <Checkbox
            label="Lines to cut along, for plain paper"
            checked={hasFrame}
            onChange={(event) => setHasFrame(event.target.checked)}
          />
        </div>
        <Button variant="ghost" size="sm" onClick={() => list.clear()}>
          <Eraser aria-hidden="true" />
          Clear solutions
        </Button>
      </div>
      <div className="min-w-0 space-y-4">
        {sheets.length && labels.length ? (
          <SheetOutput
            sheets={sheets}
            names={sheets.map((_, index) => `Sheet ${index + 1}`)}
            alt={`Labels for ${ready.map(({ title }) => title).join(", ")}`}
            filename="solution-labels"
          />
        ) : (
          <p className="rounded-card border border-dashed border-border-strong p-6 text-center text-sm text-muted">
            Enter the name of a solution and the number of copies
          </p>
        )}
        <CheckList checks={checks} />
        <p className="text-sm text-muted">
          Print one sheet on plain paper first and hold it against the label
          sheet.
        </p>
      </div>
    </div>
  );
};

export default LabSolutionLabelMaker;
