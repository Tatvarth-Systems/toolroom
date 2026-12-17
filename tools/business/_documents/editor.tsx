"use client";

import { useId, useState, type ReactNode } from "react";
import {
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { CURRENCY_WORDS } from "@/lib/amount-in-words";
import { GST_RATES, OLD_GST_RATES } from "@/lib/gst";
import { checkGstin, GST_STATES } from "@/lib/gstin";
import { formatMoney } from "@/lib/money";
import { isUpiId } from "@/lib/upi";
import { cn } from "@/lib/utils";

import { ACCENTS, MAX_LINES, newLine } from "./draft";
import { IMAGE_TYPES, readImage } from "./image";
import { chargesGst, readLine, type DocumentTotals } from "./totals";
import type {
  CopyChoice,
  DocumentConfig,
  DocumentDraft,
  DraftLine,
  Party,
  TaxMode,
} from "./types";

const STATE_OPTIONS = Object.entries(GST_STATES)
  .map(([value, label]) => ({ value, label }))
  .sort((a, b) => a.label.localeCompare(b.label));

const RATE_OPTIONS = [
  ...GST_RATES.map((rate) => ({ value: String(rate), label: `${rate}%` })),
  ...OLD_GST_RATES.map((rate) => ({
    value: String(rate),
    label: `${rate}% (old)`,
  })),
];

const CURRENCY_OPTIONS = Object.entries(CURRENCY_WORDS).map(
  ([value, names]) => ({ value, label: `${value} – ${names.main[1]}` }),
);

const COPY_OPTIONS: readonly { value: CopyChoice; label: string }[] = [
  { value: "single", label: "One, with no label" },
  { value: "original", label: "One, marked Original for recipient" },
  { value: "services", label: "Two for services: original and duplicate" },
  {
    value: "goods",
    label: "Three for goods: original, duplicate and triplicate",
  },
];

type Change = (patch: Partial<DocumentDraft>) => void;

type EditorProps = {
  config: DocumentConfig;
  draft: DocumentDraft;
  totals: DocumentTotals;
  onChange: Change;
};

/** A titled part of the form that can be folded away. */
const Section = ({
  title,
  open = false,
  children,
}: {
  title: string;
  open?: boolean;
  children: ReactNode;
}) => (
  <details
    open={open}
    className="group rounded-card border border-border [&>summary]:hover:bg-surface-muted"
  >
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-card px-4 py-3 font-medium transition-colors [&::-webkit-details-marker]:hidden">
      {title}
      <ChevronDown
        className="size-4 text-muted transition-transform group-open:rotate-180"
        aria-hidden="true"
      />
    </summary>
    <div className="space-y-4 px-4 pt-1 pb-4">{children}</div>
  </details>
);

/** Two columns that fold into one on narrow screens. */
const Pair = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
);

/** GSTIN input that checks the number once all 15 characters are in. */
const GstinField = ({
  value,
  onChange,
  hint,
}: {
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) => {
  const result = checkGstin(value);
  const complete = result.gstin.length >= 15;
  const suggestion = result.suggestion && ` Did you mean ${result.suggestion}?`;
  return (
    <TextField
      label="GSTIN"
      value={value}
      onChange={(text) => onChange(text.toUpperCase())}
      autoCapitalize="characters"
      spellCheck={false}
      hint={result.parts ? `Valid format, ${result.parts.state}` : hint}
      error={
        complete && !result.valid
          ? `${result.problem}.${suggestion ?? ""}`
          : undefined
      }
    />
  );
};

/** Name, address, GSTIN, state and contact fields for the seller or the buyer. */
const PartyFields = ({
  party,
  onChange,
  showGstin,
  gstinHint,
  showState,
}: {
  party: Party;
  onChange: (party: Party) => void;
  showGstin: boolean;
  gstinHint?: string;
  showState: boolean;
}) => {
  /** Changes one field of the party. */
  const set = (patch: Partial<Party>) => onChange({ ...party, ...patch });
  const fromGstin = showGstin && checkGstin(party.gstin).parts?.stateCode;

  return (
    <>
      <TextField
        label="Name"
        value={party.name}
        onChange={(name) => set({ name })}
      />
      <TextField
        label="Address"
        rows={3}
        value={party.address}
        onChange={(address) => set({ address })}
      />
      {(showGstin || showState) && (
        <Pair>
          {showGstin && (
            <GstinField
              value={party.gstin}
              onChange={(gstin) => set({ gstin })}
              hint={gstinHint}
            />
          )}
          {showState && (
            <SelectField
              label="State"
              value={fromGstin || party.state}
              disabled={Boolean(fromGstin)}
              onChange={(state) => set({ state })}
              options={[
                { value: "", label: "Choose a state" },
                ...STATE_OPTIONS,
              ]}
              hint={fromGstin ? "Read from the GSTIN" : undefined}
            />
          )}
        </Pair>
      )}
      <Pair>
        <TextField
          label="Phone"
          inputMode="tel"
          value={party.phone}
          onChange={(phone) => set({ phone })}
        />
        <TextField
          label="Email"
          inputMode="email"
          autoCapitalize="none"
          value={party.email}
          onChange={(email) => set({ email })}
        />
      </Pair>
    </>
  );
};

/** Lets the visitor add or remove a picture, such as a logo. */
const ImageField = ({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) => {
  const id = useId();
  const [error, setError] = useState("");

  /** Reads the chosen file; an unreadable one leaves the current picture alone. */
  const choose = async (file: File | undefined) => {
    if (!file) return;
    try {
      onChange(await readImage(file));
      setError("");
    } catch {
      setError("That file can't be read as a picture. Try a PNG or JPG.");
    }
  };

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium" id={`${id}-label`}>
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          // eslint-disable-next-line @next/next/no-img-element -- a data URL from this page
          <img
            src={value}
            alt={`Your ${label.toLowerCase()}`}
            className="max-h-12 max-w-36 rounded border border-border bg-white p-1"
          />
        )}
        <label
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
          )}
        >
          <ImagePlus aria-hidden="true" />
          {value ? "Change" : "Add picture"}
          <input
            type="file"
            accept={IMAGE_TYPES}
            className="sr-only"
            aria-label={`${value ? "Change" : "Add"} ${label.toLowerCase()}`}
            aria-describedby={`${id}-message`}
            onChange={(event) => {
              void choose(event.target.files?.[0]);
              // Lets the same file be picked again after removing it.
              event.target.value = "";
            }}
          />
        </label>
        {value && (
          <Button variant="ghost" size="sm" onClick={() => onChange("")}>
            <X aria-hidden="true" />
            Remove
          </Button>
        )}
      </div>
      <p
        id={`${id}-message`}
        className={cn("text-xs", error ? "text-danger" : "text-muted")}
      >
        {error || hint}
      </p>
    </div>
  );
};

/** One item of the bill. */
const LineCard = ({
  line,
  index,
  count,
  total,
  symbol,
  showGst,
  showCode,
  onChange,
  onMove,
  onRemove,
}: {
  line: DraftLine;
  index: number;
  count: number;
  total: string;
  symbol: string;
  showGst: boolean;
  showCode: boolean;
  onChange: (line: DraftLine) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) => {
  const read = readLine(line);
  const name = `item ${index + 1}`;
  /** Changes one field of the line. */
  const set = (patch: Partial<DraftLine>) => onChange({ ...line, ...patch });

  return (
    <fieldset className="space-y-3 rounded-md border border-border bg-surface-muted/50 p-3">
      <legend className="sr-only">Item {index + 1}</legend>
      <div className="flex items-center gap-1">
        <p className="mr-auto text-sm font-medium">
          Item {index + 1}
          <span className="ml-2 font-normal text-muted tabular-nums">
            {total}
          </span>
        </p>
        {count > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Move ${name} up`}
              disabled={index === 0}
              onClick={() => onMove(-1)}
            >
              <ChevronUp aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Move ${name} down`}
              disabled={index === count - 1}
              onClick={() => onMove(1)}
            >
              <ChevronDown aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${name}`}
              onClick={onRemove}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
      <TextField
        label="Description"
        value={line.description}
        onChange={(description) => set({ description })}
      />
      <TextField
        label="More detail (optional)"
        value={line.details}
        onChange={(details) => set({ details })}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <NumberField
          label="Quantity"
          value={line.quantity}
          onChange={(quantity) => set({ quantity })}
          error={read.quantity.error}
        />
        <TextField
          label="Unit"
          placeholder="pcs, kg, hrs"
          value={line.unit}
          onChange={(unit) => set({ unit })}
        />
        <NumberField
          label="Price each"
          prefix={symbol}
          value={line.rate}
          onChange={(rate) => set({ rate })}
          error={read.rate.error}
        />
        <NumberField
          label="Discount"
          suffix="%"
          value={line.discount}
          onChange={(discount) => set({ discount })}
          error={read.discount.error}
        />
        {showCode && (
          <TextField
            label="HSN or SAC"
            inputMode="numeric"
            value={line.code}
            onChange={(code) => set({ code })}
          />
        )}
        {showGst && (
          <SelectField
            label="GST rate"
            value={line.gstRate}
            onChange={(gstRate) => set({ gstRate })}
            options={RATE_OPTIONS}
          />
        )}
      </div>
    </fieldset>
  );
};

/** The list of items, with adding, moving and removing. */
const ItemsSection = ({
  draft,
  totals,
  onChange,
}: Omit<EditorProps, "config">) => {
  const { lines, currency } = draft;
  const symbol = formatMoney(0, currency).replace(/[\d.,\s]/g, "");
  const showGst = chargesGst(draft);

  /** Swaps a line with its neighbour. */
  const move = (index: number, by: -1 | 1) => {
    const next = [...lines];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange({ lines: next });
  };

  return (
    <Section title="Items" open>
      {showGst && (
        <Checkbox
          label="My prices already include GST"
          checked={draft.pricesIncludeGst}
          onChange={(event) =>
            onChange({ pricesIncludeGst: event.target.checked })
          }
        />
      )}
      {lines.map((line, index) => (
        <LineCard
          key={line.id}
          line={line}
          index={index}
          count={lines.length}
          total={formatMoney(totals.lines[index].total, currency)}
          symbol={symbol}
          showGst={showGst}
          showCode={draft.mode !== "none"}
          onChange={(next) =>
            onChange({ lines: lines.map((old) => (old === line ? next : old)) })
          }
          onMove={(by) => move(index, by)}
          onRemove={() =>
            onChange({ lines: lines.filter((old) => old !== line) })
          }
        />
      ))}
      <Button
        variant="secondary"
        size="sm"
        disabled={lines.length >= MAX_LINES}
        onClick={() => onChange({ lines: [...lines, newLine(lines)] })}
      >
        <Plus aria-hidden="true" />
        Add item
      </Button>
    </Section>
  );
};

/** Number, dates and the choices that decide which tax applies. */
const DetailsSection = ({
  config,
  draft,
  onChange,
}: Omit<EditorProps, "totals">) => {
  const mode = config.modes.find((option) => option.value === draft.mode);
  const isExport = draft.mode === "export";
  const domestic = draft.mode === "gst" || draft.mode === "supply";

  return (
    <Section title="Type, number and dates" open>
      <SelectField
        label="What are you making?"
        value={draft.mode}
        onChange={(value) => onChange({ mode: value as TaxMode })}
        options={config.modes}
        hint={mode?.hint}
      />
      {draft.mode === "supply" && (
        <Checkbox
          label="I'm under the composition scheme"
          checked={draft.composition}
          onChange={(event) => onChange({ composition: event.target.checked })}
        />
      )}
      {isExport && (
        <>
          <SelectField
            label="GST on this export"
            value={draft.exportWithTax ? "paid" : "lut"}
            onChange={(value) => onChange({ exportWithTax: value === "paid" })}
            options={[
              { value: "lut", label: "No GST, under an LUT or bond" },
              { value: "paid", label: "IGST paid, refund claimed later" },
            ]}
          />
          <Pair>
            {!draft.exportWithTax && (
              <TextField
                label="LUT or bond number"
                value={draft.lut}
                onChange={(lut) => onChange({ lut })}
              />
            )}
            <TextField
              label="Country of destination"
              value={draft.country}
              onChange={(country) => onChange({ country })}
              hint="India, for an SEZ unit"
            />
          </Pair>
        </>
      )}
      <Pair>
        <TextField
          label={`${config.noun[0].toUpperCase()}${config.noun.slice(1)} number`}
          value={draft.number}
          onChange={(number) => onChange({ number })}
          hint={draft.mode !== "none" ? "Up to 16 characters" : undefined}
        />
        <TextField
          label="PO or reference (optional)"
          value={draft.reference}
          onChange={(reference) => onChange({ reference })}
        />
        <DateField
          label="Date"
          value={draft.date}
          onChange={(date) => onChange({ date })}
        />
        <DateField
          label="Due date (optional)"
          value={draft.dueDate}
          onChange={(dueDate) => onChange({ dueDate })}
        />
      </Pair>
      {domestic && (
        <SelectField
          label="Place of supply"
          value={draft.placeOfSupply}
          onChange={(placeOfSupply) => onChange({ placeOfSupply })}
          options={[
            { value: "", label: "Same as the customer's state" },
            ...STATE_OPTIONS,
          ]}
          hint={
            draft.mode === "gst" ? "Decides CGST and SGST, or IGST" : undefined
          }
        />
      )}
      {draft.mode === "gst" && (
        <Checkbox
          label="Buyer pays the GST (reverse charge)"
          checked={draft.reverseCharge}
          onChange={(event) =>
            onChange({ reverseCharge: event.target.checked })
          }
        />
      )}
      <Pair>
        <SelectField
          label="Currency"
          value={draft.currency}
          onChange={(currency) => onChange({ currency })}
          options={CURRENCY_OPTIONS}
        />
        {draft.currency !== "INR" && (
          <NumberField
            label={`₹ for 1 ${draft.currency} (optional)`}
            value={draft.exchangeRate}
            onChange={(exchangeRate) => onChange({ exchangeRate })}
            hint="Adds the total in rupees"
          />
        )}
      </Pair>
      {draft.currency === "INR" && (
        <Checkbox
          label="Round the total to the nearest rupee"
          checked={draft.roundOff}
          onChange={(event) => onChange({ roundOff: event.target.checked })}
        />
      )}
    </Section>
  );
};

/** What has been paid, and where to send the rest. */
const PaymentSection = ({
  draft,
  onChange,
}: Omit<EditorProps, "config" | "totals">) => {
  const { bank, upiId } = draft;
  return (
    <Section title="Payment">
      <NumberField
        label="Already received (optional)"
        value={draft.received}
        onChange={(received) => onChange({ received })}
      />
      <TextField
        label="UPI ID (optional)"
        value={upiId}
        autoCapitalize="none"
        spellCheck={false}
        onChange={(value) => onChange({ upiId: value })}
        hint="Adds a QR code for the balance, on bills in rupees"
        error={
          upiId.includes("@") && !upiId.endsWith("@") && !isUpiId(upiId)
            ? "That doesn't look like a UPI ID. It should be like name@bank."
            : undefined
        }
      />
      <Pair>
        <TextField
          label="Account name"
          value={bank.accountName}
          onChange={(accountName) =>
            onChange({ bank: { ...bank, accountName } })
          }
        />
        <TextField
          label="Account number"
          inputMode="numeric"
          value={bank.accountNumber}
          onChange={(accountNumber) =>
            onChange({ bank: { ...bank, accountNumber } })
          }
        />
        <TextField
          label="IFSC"
          autoCapitalize="characters"
          spellCheck={false}
          value={bank.ifsc}
          onChange={(ifsc) =>
            onChange({ bank: { ...bank, ifsc: ifsc.toUpperCase() } })
          }
        />
        {draft.currency !== "INR" && (
          <TextField
            label="SWIFT code"
            autoCapitalize="characters"
            spellCheck={false}
            value={bank.swift}
            onChange={(swift) =>
              onChange({ bank: { ...bank, swift: swift.toUpperCase() } })
            }
            hint="Your client's bank needs this to pay you"
          />
        )}
        <TextField
          label="Bank and branch"
          value={bank.bankName}
          onChange={(bankName) => onChange({ bank: { ...bank, bankName } })}
        />
      </Pair>
    </Section>
  );
};

/** Notes, signature, colour and number of copies. */
const FinishSection = ({
  draft,
  onChange,
}: Omit<EditorProps, "config" | "totals">) => (
  <Section title="Notes, signature and look">
    <TextField
      label="Notes"
      rows={2}
      value={draft.notes}
      onChange={(notes) => onChange({ notes })}
    />
    <TextField
      label="Terms"
      rows={2}
      value={draft.terms}
      onChange={(terms) => onChange({ terms })}
    />
    <ImageField
      label="Signature"
      hint="Leave it out to sign the printed copy by hand."
      value={draft.signature}
      onChange={(signature) => onChange({ signature })}
    />
    <TextField
      label="Name or role under the signature"
      placeholder="Authorised signatory"
      value={draft.signatory}
      onChange={(signatory) => onChange({ signatory })}
    />
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Colour</legend>
      <div className="flex flex-wrap gap-2">
        {ACCENTS.map((accent) => (
          <label
            key={accent.value}
            className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-sm has-checked:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              name="accent"
              className="sr-only"
              checked={draft.accent === accent.value}
              onChange={() => onChange({ accent: accent.value })}
            />
            <span
              className="size-4 rounded-full border border-border-strong"
              style={{ backgroundColor: accent.value }}
              aria-hidden="true"
            />
            {accent.label}
          </label>
        ))}
      </div>
    </fieldset>
    <SelectField
      label="Copies"
      value={draft.copies}
      onChange={(copies) => onChange({ copies: copies as CopyChoice })}
      options={COPY_OPTIONS}
      hint="GST rules ask for labelled copies of printed invoices"
    />
  </Section>
);

/** The whole form for a document, in the order people fill one in. */
export const DocumentEditor = ({
  config,
  draft,
  totals,
  onChange,
}: EditorProps) => {
  const underGst = draft.mode !== "none";
  const isExport = draft.mode === "export";
  const [shipOpen, setShipOpen] = useState(false);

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
          showGstin={underGst}
          showState
        />
      </Section>
      <Section title="Customer" open>
        <PartyFields
          party={draft.buyer}
          onChange={(buyer) => onChange({ buyer })}
          showGstin={underGst}
          gstinHint={
            isExport ? "Only for an SEZ unit" : "Leave blank if not registered"
          }
          showState={!isExport}
        />
        <Checkbox
          label="Deliver to a different address"
          checked={shipOpen || draft.shipTo !== ""}
          onChange={(event) => {
            setShipOpen(event.target.checked);
            if (!event.target.checked) onChange({ shipTo: "" });
          }}
        />
        {(shipOpen || draft.shipTo !== "") && (
          <TextField
            label="Delivery address"
            rows={3}
            value={draft.shipTo}
            onChange={(shipTo) => onChange({ shipTo })}
          />
        )}
      </Section>
      <DetailsSection config={config} draft={draft} onChange={onChange} />
      <ItemsSection draft={draft} totals={totals} onChange={onChange} />
      <PaymentSection draft={draft} onChange={onChange} />
      <FinishSection draft={draft} onChange={onChange} />
    </div>
  );
};
