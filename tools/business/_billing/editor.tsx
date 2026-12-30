"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { InlineText } from "@/components/tool/inline-text";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { readNumber } from "@/lib/money";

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
import { newBillingLine, shiftDays } from "./draft";
import { LineHeader, moveLine } from "./line-tools";
import { CURRENCY_OPTIONS } from "./regions";
import {
  computeBilling,
  hasSecondTax,
  moneyIn,
  readBillingLine,
  type BillingTotals,
} from "./totals";
import type {
  BillingConfig,
  BillingDraft,
  BillingLine,
  TaxMode,
} from "./types";
import { defaultTitle } from "./view";

const TAX_OPTIONS = [
  { value: "none", label: "No tax" },
  { value: "tax", label: "Charge tax (VAT, GST, HST, sales tax)" },
  { value: "reverse", label: "Reverse charge (the customer reports the tax)" },
] as const satisfies readonly { value: TaxMode; label: string }[];

/** What each choice is for, in a few words. */
const TAX_HINTS: Readonly<Record<TaxMode, string>> = {
  none: "If you aren't registered, or the sale isn't taxed",
  tax: "Each item can have its own rate",
  reverse: "Often used for services to a business in another EU country",
};

/** Paper sizes for a dropdown. */
export const PAPER_OPTIONS = [
  { value: "a4", label: "A4" },
  { value: "letter", label: "US Letter" },
] as const satisfies readonly { value: Paper; label: string }[];

const DISCOUNT_KINDS = [
  { value: "percent", label: "%" },
  { value: "amount", label: "Amount" },
] as const;

/** Days until payment that businesses use most. */
const TERMS = [0, 7, 14, 30, 60] as const;

type EditorProps = {
  config: BillingConfig;
  draft: BillingDraft;
  onChange: (patch: Partial<BillingDraft>) => void;
};

/** Number, dates, currency and paper. */
const DetailsSection = ({ config, draft, onChange }: EditorProps) => {
  const noun = config.noun[0].toUpperCase() + config.noun.slice(1);
  return (
    <Section title="Number, dates and currency" open>
      <Pair>
        <TextField
          label={`${noun} number`}
          value={draft.number}
          onChange={(number) => onChange({ number })}
        />
        <SelectField
          label="Currency"
          value={draft.currency}
          onChange={(currency) => onChange({ currency })}
          options={CURRENCY_OPTIONS}
        />
        <DateField
          label="Date"
          value={draft.date}
          onChange={(date) => onChange({ date })}
        />
        <DateField
          label={config.due.form}
          value={draft.dueDate}
          onChange={(dueDate) => onChange({ dueDate })}
        />
      </Pair>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Set to</span>
        {TERMS.map((days) => (
          <Button
            key={days}
            variant="secondary"
            size="sm"
            disabled={!draft.date}
            onClick={() => onChange({ dueDate: shiftDays(draft.date, days) })}
          >
            {days === 0 ? "Same day" : `${days} days`}
          </Button>
        ))}
      </div>
      <Pair>
        <TextField
          label={config.reference.form}
          value={draft.reference}
          onChange={(reference) => onChange({ reference })}
        />
        {config.bill && (
          <DateField
            label="Date of supply (optional)"
            value={draft.supplyDate}
            onChange={(supplyDate) => onChange({ supplyDate })}
            hint="If you delivered on a different day"
          />
        )}
        <TextField
          label="Heading"
          placeholder={defaultTitle(config, draft)}
          value={draft.title}
          onChange={(title) => onChange({ title })}
          hint="Change it for another language"
        />
        <SelectField
          label="Paper"
          value={draft.paper}
          onChange={(paper) => onChange({ paper: paper as Paper })}
          options={PAPER_OPTIONS}
        />
      </Pair>
    </Section>
  );
};

/** Which tax applies and what it is called. */
const TaxSection = ({ draft, onChange }: Omit<EditorProps, "config">) => {
  const [secondOpen, setSecondOpen] = useState(false);
  const second = secondOpen || draft.taxName2 !== "";
  /** Gives every item the same rate. */
  const setAll = (patch: Partial<BillingLine>) =>
    onChange({ lines: draft.lines.map((line) => ({ ...line, ...patch })) });
  /** Finds the rate every item shares, or nothing when they differ. */
  const shared = (key: "tax" | "tax2"): string =>
    draft.lines.every((line) => line[key] === draft.lines[0]?.[key])
      ? (draft.lines[0]?.[key] ?? "")
      : "";

  return (
    <Section title="Tax" open>
      <SelectField
        label="Tax"
        value={draft.taxMode}
        onChange={(value) => onChange({ taxMode: value as TaxMode })}
        options={TAX_OPTIONS}
        hint={TAX_HINTS[draft.taxMode]}
      />
      {draft.currency === "INR" && (
        <p className="text-sm text-muted">
          <InlineText text="Registered for GST in India? The [GST invoice generator](/tools/gst-invoice-generator) adds CGST, SGST, IGST and HSN codes." />
        </p>
      )}
      {draft.taxMode !== "none" && (
        <Pair>
          <TextField
            label="Name of the tax"
            placeholder="VAT, GST or sales tax"
            value={draft.taxName}
            onChange={(taxName) => onChange({ taxName })}
          />
          {draft.taxMode === "tax" && (
            <NumberField
              label="Rate for every item"
              suffix="%"
              value={shared("tax")}
              onChange={(tax) => setAll({ tax })}
              hint="Change it on a single item below"
              error={readNumber(shared("tax"), { max: 100 }).error}
            />
          )}
        </Pair>
      )}
      {draft.taxMode === "tax" && (
        <>
          <Checkbox
            label="My prices already include tax"
            checked={draft.pricesIncludeTax}
            onChange={(event) =>
              onChange({ pricesIncludeTax: event.target.checked })
            }
          />
          <Checkbox
            label="Add a second tax, such as PST or QST in Canada"
            checked={second}
            onChange={(event) => {
              setSecondOpen(event.target.checked);
              if (!event.target.checked) onChange({ taxName2: "" });
            }}
          />
          {second && (
            <Pair>
              <TextField
                label="Name of the second tax"
                value={draft.taxName2}
                onChange={(taxName2) => onChange({ taxName2 })}
              />
              <NumberField
                label="Second rate for every item"
                suffix="%"
                value={shared("tax2")}
                onChange={(tax2) => setAll({ tax2 })}
                error={readNumber(shared("tax2"), { max: 100 }).error}
              />
            </Pair>
          )}
        </>
      )}
    </Section>
  );
};

/** One item, with its price and tax rate. */
const LineFields = ({
  line,
  draft,
  onChange,
}: {
  line: BillingLine;
  draft: BillingDraft;
  onChange: (patch: Partial<BillingLine>) => void;
}) => {
  const read = readBillingLine(line);
  return (
    <>
      <TextField
        label="Description"
        value={line.description}
        onChange={(description) => onChange({ description })}
      />
      <TextField
        label="More detail (optional)"
        value={line.details}
        onChange={(details) => onChange({ details })}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <NumberField
          label="Quantity"
          value={line.quantity}
          onChange={(quantity) => onChange({ quantity })}
          error={read.quantity.error}
        />
        <TextField
          label="Unit"
          placeholder="hours, pcs"
          value={line.unit}
          onChange={(unit) => onChange({ unit })}
        />
        <NumberField
          label="Price each"
          value={line.rate}
          onChange={(rate) => onChange({ rate })}
          error={read.rate.error}
        />
        {draft.taxMode === "tax" && (
          <NumberField
            label={draft.taxName.trim() || "Tax"}
            suffix="%"
            value={line.tax}
            onChange={(tax) => onChange({ tax })}
            error={read.tax.error}
          />
        )}
        {hasSecondTax(draft) && (
          <NumberField
            label={draft.taxName2.trim()}
            suffix="%"
            value={line.tax2}
            onChange={(tax2) => onChange({ tax2 })}
            error={read.tax2.error}
          />
        )}
      </div>
    </>
  );
};

/** The items and the discount on all of them. */
const ItemsSection = ({
  draft,
  totals,
  onChange,
}: Omit<EditorProps, "config"> & { totals: BillingTotals }) => {
  const { lines } = draft;
  return (
    <Section title="Items" open>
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
          <LineFields
            line={line}
            draft={draft}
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
        onClick={() => onChange({ lines: [...lines, newBillingLine(lines)] })}
      >
        <Plus aria-hidden="true" />
        Add item
      </Button>
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <NumberField
            label="Discount on everything (optional)"
            value={draft.discount}
            onChange={(discount) => onChange({ discount })}
            error={
              readNumber(
                draft.discount,
                draft.discountKind === "percent" ? { max: 100 } : {},
              ).error
            }
          />
        </div>
        <SegmentedControl
          label="Discount in"
          options={DISCOUNT_KINDS}
          value={draft.discountKind}
          onChange={(discountKind) => onChange({ discountKind })}
        />
      </div>
    </Section>
  );
};

/** What is paid already or asked for up front, and how to pay. */
const PaymentSection = ({ config, draft, onChange }: EditorProps) => (
  <Section title="Payment" open={config.bill}>
    {config.bill ? (
      <NumberField
        label="Already paid (optional)"
        value={draft.paid}
        onChange={(paid) => onChange({ paid })}
        hint="A deposit, for example. The balance due is then shown"
        error={readNumber(draft.paid).error}
      />
    ) : (
      <NumberField
        label="Deposit to start (optional)"
        suffix="%"
        value={draft.deposit}
        onChange={(deposit) => onChange({ deposit })}
        error={readNumber(draft.deposit, { max: 100 }).error}
      />
    )}
    <TextField
      label="How to pay"
      rows={3}
      placeholder={
        "Bank, account number, IBAN or routing number\nor a payment link"
      }
      value={draft.howToPay}
      onChange={(howToPay) => onChange({ howToPay })}
      hint={
        config.bill
          ? "Customers abroad also need your bank's SWIFT code"
          : "Shown when you ask for a deposit"
      }
    />
  </Section>
);

/** The whole form, in the order people fill one in. */
export const BillingEditor = ({ config, draft, onChange }: EditorProps) => {
  const totals = useMemo(() => computeBilling(draft), [draft]);
  const [shipOpen, setShipOpen] = useState(false);
  const shipping = shipOpen || draft.shipTo !== "";

  return (
    <div className="space-y-4">
      <Section title="Your business" open>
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
          label="Tax or company number (optional)"
          placeholder="VAT GB123456789"
          value={draft.taxNumber}
          onChange={(taxNumber) => onChange({ taxNumber })}
          hint="Printed as you type it, so write what it is: VAT, ABN, EIN, TRN"
        />
      </Section>
      <Section title="Customer" open>
        <PartyFields
          party={draft.buyer}
          onChange={(buyer) => onChange({ buyer })}
          showGstin={false}
          showState={false}
        />
        <TextField
          label="Customer's tax number (optional)"
          value={draft.buyerTaxNumber}
          onChange={(buyerTaxNumber) => onChange({ buyerTaxNumber })}
          hint={
            draft.taxMode === "reverse"
              ? "Needed for reverse charge"
              : undefined
          }
        />
        <Checkbox
          label="Deliver to a different address"
          checked={shipping}
          onChange={(event) => {
            setShipOpen(event.target.checked);
            if (!event.target.checked) onChange({ shipTo: "" });
          }}
        />
        {shipping && (
          <TextField
            label="Delivery address"
            rows={3}
            value={draft.shipTo}
            onChange={(shipTo) => onChange({ shipTo })}
          />
        )}
      </Section>
      <DetailsSection config={config} draft={draft} onChange={onChange} />
      <TaxSection draft={draft} onChange={onChange} />
      <ItemsSection draft={draft} totals={totals} onChange={onChange} />
      <PaymentSection config={config} draft={draft} onChange={onChange} />
      <Section title="Notes, signature and color">
        <TextField
          label="Notes"
          rows={2}
          value={draft.notes}
          onChange={(notes) => onChange({ notes })}
        />
        <TextField
          label="Terms"
          rows={3}
          value={draft.terms}
          onChange={(terms) => onChange({ terms })}
        />
        <SignatureFields draft={draft} onChange={onChange} />
        <AccentField
          value={draft.accent}
          onChange={(accent) => onChange({ accent })}
        />
      </Section>
    </div>
  );
};
