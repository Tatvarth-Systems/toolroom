"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { readNumber } from "@/lib/money";

import { PAPER_OPTIONS } from "../_billing/editor";
import { LineHeader, moveLine } from "../_billing/line-tools";
import { CURRENCY_OPTIONS } from "../_billing/regions";
import { moneyIn } from "../_billing/totals";
import { MAX_LINES } from "../_documents/draft";
import {
  AccentField,
  ImageField,
  Pair,
  PartyFields,
  Section,
  SignatureFields,
} from "../_documents/fields";
import type { Paper } from "../_documents/types";
import { newGoods } from "./draft";
import {
  computeCustoms,
  hsDigits,
  INCOTERMS,
  isHsCode,
  readGoods,
  REASONS,
  type CustomsDraft,
  type GoodsLine,
} from "./logic";

const REASON_OPTIONS = REASONS.map((reason) => ({
  value: reason as string,
  label: reason,
}));

type EditorProps = {
  draft: CustomsDraft;
  onChange: (patch: Partial<CustomsDraft>) => void;
};

/** One kind of goods in the shipment. */
const GoodsFields = ({
  line,
  weightUnit,
  onChange,
}: {
  line: GoodsLine;
  weightUnit: string;
  onChange: (patch: Partial<GoodsLine>) => void;
}) => {
  const read = readGoods(line);
  return (
    <>
      <TextField
        label="What it is"
        placeholder="Men's cotton T-shirts, knitted"
        value={line.description}
        onChange={(description) => onChange({ description })}
      />
      <TextField
        label="Material and use"
        value={line.details}
        onChange={(details) => onChange({ details })}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <TextField
          label="HS code"
          inputMode="decimal"
          value={line.hsCode}
          onChange={(hsCode) => onChange({ hsCode })}
          error={
            hsDigits(line.hsCode).length > 10 ||
            (hsDigits(line.hsCode).length >= 6 && !isHsCode(line.hsCode))
              ? "Use 6, 8 or 10 digits"
              : undefined
          }
        />
        <TextField
          label="Made in"
          placeholder="Country"
          value={line.origin}
          onChange={(origin) => onChange({ origin })}
        />
        <NumberField
          label="Quantity"
          value={line.quantity}
          onChange={(quantity) => onChange({ quantity })}
          error={read.quantity.error}
        />
        <TextField
          label="Unit"
          placeholder="pcs, sets"
          value={line.unit}
          onChange={(unit) => onChange({ unit })}
        />
        <NumberField
          label="Value each"
          value={line.value}
          onChange={(value) => onChange({ value })}
          error={read.value.error}
        />
        <NumberField
          label={`Net weight, ${weightUnit}`}
          value={line.weight}
          onChange={(weight) => onChange({ weight })}
          error={read.weight.error}
        />
      </div>
    </>
  );
};

/** The goods, item by item. */
const GoodsSection = ({ draft, onChange }: EditorProps) => {
  const totals = useMemo(() => computeCustoms(draft), [draft]);
  const { lines } = draft;
  return (
    <Section title="Goods" open>
      {lines.map((line, index) => (
        <fieldset
          key={line.id}
          className="space-y-3 rounded-md border border-border bg-surface-muted/50 p-3"
        >
          <legend className="sr-only">Item {index + 1}</legend>
          <LineHeader
            index={index}
            count={lines.length}
            amount={moneyIn(totals.lines[index], draft.currency)}
            onMove={(by) => onChange({ lines: moveLine(lines, index, by) })}
            onRemove={() =>
              onChange({ lines: lines.filter((old) => old !== line) })
            }
          />
          <GoodsFields
            line={line}
            weightUnit={draft.weightUnit}
            onChange={(patch) =>
              onChange({
                lines: lines.map((old) =>
                  old === line ? { ...line, ...patch } : old,
                ),
              })
            }
          />
        </fieldset>
      ))}
      <Button
        variant="secondary"
        size="sm"
        disabled={lines.length >= MAX_LINES}
        onClick={() => onChange({ lines: [...lines, newGoods(lines)] })}
      >
        <Plus aria-hidden="true" />
        Add item
      </Button>
    </Section>
  );
};

/** The customs invoice form: sender, receiver, shipment, goods, charges and declaration. */
export const CustomsEditor = ({ draft, onChange }: EditorProps) => (
  <div className="space-y-4">
    <Section title="Sender (exporter)" open>
      <ImageField
        label="Logo"
        hint="PNG, JPG or WebP. It stays on your device."
        value={draft.logo}
        onChange={(logo) => onChange({ logo })}
      />
      <PartyFields
        party={draft.seller}
        onChange={(seller) => onChange({ seller })}
        showGstin={false}
        showState={false}
      />
      <TextField
        label="Tax or EORI number"
        placeholder="EORI GB123456789000"
        value={draft.taxNumber}
        onChange={(taxNumber) => onChange({ taxNumber })}
        hint="Printed as you type it. Businesses in the UK and EU need an EORI number to export"
      />
    </Section>

    <Section title="Receiver (consignee)" open>
      <PartyFields
        party={draft.consignee}
        onChange={(consignee) => onChange({ consignee })}
        showGstin={false}
        showState={false}
      />
      <TextField
        label="Their tax or EORI number (optional)"
        value={draft.consigneeTaxNumber}
        onChange={(consigneeTaxNumber) => onChange({ consigneeTaxNumber })}
      />
      <TextField
        label="Importer or buyer, if it is someone else (optional)"
        rows={3}
        placeholder={"Name\nAddress and country"}
        value={draft.importer}
        onChange={(importer) => onChange({ importer })}
      />
    </Section>

    <Section title="Shipment" open>
      <Pair>
        <TextField
          label="Invoice number"
          value={draft.number}
          onChange={(number) => onChange({ number })}
        />
        <DateField
          label="Date"
          value={draft.date}
          onChange={(date) => onChange({ date })}
        />
        <TextField
          label="Leaves from (country)"
          value={draft.exportCountry}
          onChange={(exportCountry) => onChange({ exportCountry })}
        />
        <TextField
          label="Goes to (country)"
          value={draft.destination}
          onChange={(destination) => onChange({ destination })}
        />
        <SelectField
          label="Reason for sending"
          value={draft.reason}
          onChange={(reason) => onChange({ reason })}
          options={REASON_OPTIONS}
        />
        <SelectField
          label="Currency"
          value={draft.currency}
          onChange={(currency) => onChange({ currency })}
          options={CURRENCY_OPTIONS}
        />
        <SelectField
          label="Delivery terms (Incoterms)"
          value={draft.incoterm}
          onChange={(incoterm) => onChange({ incoterm })}
          options={[{ value: "", label: "Not agreed" }, ...INCOTERMS]}
        />
        <TextField
          label="Place for the terms"
          placeholder="Berlin"
          value={draft.incotermPlace}
          onChange={(incotermPlace) => onChange({ incotermPlace })}
        />
        <TextField
          label="Order number (optional)"
          value={draft.reference}
          onChange={(reference) => onChange({ reference })}
        />
        <TextField
          label="Tracking or waybill number (optional)"
          value={draft.tracking}
          onChange={(tracking) => onChange({ tracking })}
        />
        <NumberField
          label="Packages"
          value={draft.packages}
          onChange={(packages) => onChange({ packages })}
          error={readNumber(draft.packages, { integer: true }).error}
        />
        <NumberField
          label={`Gross weight, ${draft.weightUnit}`}
          value={draft.grossWeight}
          onChange={(grossWeight) => onChange({ grossWeight })}
          hint="Goods and packing together"
          error={readNumber(draft.grossWeight).error}
        />
        <SelectField
          label="Weights in"
          value={draft.weightUnit}
          onChange={(weightUnit) =>
            onChange({ weightUnit: weightUnit as CustomsDraft["weightUnit"] })
          }
          options={[
            { value: "kg", label: "Kilograms" },
            { value: "lb", label: "Pounds" },
          ]}
        />
      </Pair>
    </Section>

    <GoodsSection draft={draft} onChange={onChange} />

    <Section title="Freight and other charges" open>
      <Pair>
        <NumberField
          label="Freight"
          value={draft.freight}
          onChange={(freight) => onChange({ freight })}
          hint="Customs in the UK and EU adds it to the value"
          error={readNumber(draft.freight).error}
        />
        <NumberField
          label="Insurance"
          value={draft.insurance}
          onChange={(insurance) => onChange({ insurance })}
          error={readNumber(draft.insurance).error}
        />
        <NumberField
          label="Other charges"
          value={draft.other}
          onChange={(other) => onChange({ other })}
          hint="Packing or handling, for example"
          error={readNumber(draft.other).error}
        />
      </Pair>
    </Section>

    <Section title="Declaration, signature and paper">
      <TextField
        label="Notes"
        rows={2}
        value={draft.notes}
        onChange={(notes) => onChange({ notes })}
      />
      <TextField
        label="Declaration"
        rows={3}
        value={draft.declaration}
        onChange={(declaration) => onChange({ declaration })}
      />
      <SignatureFields draft={draft} onChange={onChange} />
      <SelectField
        label="Paper"
        value={draft.paper}
        onChange={(paper) => onChange({ paper: paper as Paper })}
        options={PAPER_OPTIONS}
      />
      <AccentField
        value={draft.accent}
        onChange={(accent) => onChange({ accent })}
      />
    </Section>
  </div>
);
