"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { CURRENCY_WORDS } from "@/lib/amount-in-words";
import { formatMoney, readNumber } from "@/lib/money";
import { isUpiId } from "@/lib/upi";

import { MAX_LINES, newLine } from "./draft";
import {
  AccentField,
  ImageField,
  Pair,
  PartyFields,
  RATE_OPTIONS,
  Section,
  SignatureFields,
  STATE_OPTIONS,
} from "./fields";
import {
  chargesGst,
  computeTotals,
  readLine,
  type DocumentTotals,
} from "./totals";
import type {
  CopyChoice,
  DocumentConfig,
  DocumentDraft,
  DraftLine,
  TaxMode,
} from "./types";
import { modeOf, reasonsOf, variantOf } from "./view";

const CURRENCY_OPTIONS = Object.entries(CURRENCY_WORDS).map(
  ([value, names]) => ({ value, label: `${value} – ${names.main[1]}` }),
);

const COPY_OPTIONS = {
  invoice: [
    { value: "single", label: "One, with no label" },
    { value: "original", label: "One, marked Original for recipient" },
    { value: "services", label: "Two for services: original and duplicate" },
    {
      value: "goods",
      label: "Three for goods: original, duplicate and triplicate",
    },
  ],
  challan: [
    { value: "single", label: "One, with no label" },
    { value: "goods", label: "Three: consignee, transporter and consigner" },
    { value: "services", label: "Two: consignee and consigner" },
  ],
} as const satisfies Record<
  string,
  readonly { value: CopyChoice; label: string }[]
>;

type Change = (patch: Partial<DocumentDraft>) => void;

type EditorProps = {
  config: DocumentConfig;
  draft: DocumentDraft;
  totals: DocumentTotals;
  onChange: Change;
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
  packing,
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
  /** Asks for a box and a weight in place of a price. */
  packing: boolean;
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
        {packing ? (
          <>
            <TextField
              label="Box number"
              placeholder="1 or 4-6"
              value={line.box ?? ""}
              onChange={(box) => set({ box })}
            />
            <NumberField
              label="Net weight, kg"
              value={line.weight ?? ""}
              onChange={(weight) => set({ weight })}
              error={readNumber(line.weight ?? "").error}
            />
          </>
        ) : (
          <>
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
          </>
        )}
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
const ItemsSection = ({ config, draft, totals, onChange }: EditorProps) => {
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
      {config.optionalPrices && (
        <p className="text-sm text-muted">
          Leave every price blank to keep prices off the {config.noun}.
        </p>
      )}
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
          total={
            config.packing
              ? line.box?.trim()
                ? `Box ${line.box.trim()}`
                : ""
              : formatMoney(totals.lines[index].total, currency)
          }
          symbol={symbol}
          showGst={showGst}
          showCode={draft.mode !== "none" || Boolean(config.packing)}
          packing={Boolean(config.packing)}
          onChange={(next) =>
            onChange({ lines: lines.map((old) => (old === line ? next : old)) })
          }
          onMove={(by) => move(index, by)}
          onRemove={() =>
            onChange({ lines: lines.filter((old) => old !== line) })
          }
        />
      ))}
      {config.packing && (
        <NumberField
          label="Gross weight of everything packed, kg (optional)"
          value={draft.grossWeight}
          onChange={(grossWeight) => onChange({ grossWeight })}
          hint="Goods, boxes and padding together"
          error={readNumber(draft.grossWeight).error}
        />
      )}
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
  const mode = modeOf(config, draft);
  const { due, reference, variants } = config;
  const variant = variantOf(config, draft);
  const reasons = reasonsOf(config, draft);

  /** Switches between close relatives, changing the number's prefix when it still has the old one. */
  const switchVariant = (value: string) => {
    const next = variants?.find((option) => option.value === value);
    if (!next || !variant) return;
    const number = draft.number.startsWith(`${variant.prefix}/`)
      ? next.prefix + draft.number.slice(variant.prefix.length)
      : draft.number;
    onChange({ variant: value, number, reason: "" });
  };

  const isExport = draft.mode === "export";
  const domestic = draft.mode === "gst" || draft.mode === "supply";

  return (
    <Section title="Type, number and dates" open>
      {variants && variant && (
        <SelectField
          label="What are you making?"
          value={variant.value}
          onChange={switchVariant}
          options={variants}
          hint={variant.hint}
        />
      )}
      {config.modes.length > 1 && (
        <SelectField
          label={variants ? "GST" : "What are you making?"}
          value={draft.mode}
          onChange={(value) => onChange({ mode: value as TaxMode })}
          options={config.modes}
          hint={mode.hint}
        />
      )}
      {reasons && (
        <SelectField
          label="Reason"
          value={draft.reason}
          onChange={(reason) => onChange({ reason })}
          options={[
            { value: "", label: "Choose a reason" },
            ...reasons.map((reason) => ({
              value: reason,
              label: reason,
            })),
          ]}
        />
      )}
      {config.invoice && draft.mode === "supply" && (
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
            {config.invoice && !draft.exportWithTax && (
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
          hint={
            config.statutory && draft.mode !== "none"
              ? "Up to 16 characters"
              : undefined
          }
        />
        <DateField
          label="Date"
          value={draft.date}
          onChange={(date) => onChange({ date })}
        />
        <TextField
          label={reference.form}
          value={draft.reference}
          onChange={(value) => onChange({ reference: value })}
        />
        {reference.date && (
          <DateField
            label={reference.date.form}
            value={draft.referenceDate}
            onChange={(referenceDate) => onChange({ referenceDate })}
          />
        )}
        {due && (
          <DateField
            label={due.form}
            value={draft.dueDate}
            onChange={(dueDate) => onChange({ dueDate })}
          />
        )}
      </Pair>
      {domestic && (
        <SelectField
          label="Place of supply"
          value={draft.placeOfSupply}
          onChange={(placeOfSupply) => onChange({ placeOfSupply })}
          options={[
            {
              value: "",
              label: config.issuerBuys
                ? "Same as your state"
                : `Same as the ${config.party.word}'s state`,
            },
            ...STATE_OPTIONS,
          ]}
          hint={
            draft.mode === "gst" ? "Decides CGST and SGST, or IGST" : undefined
          }
        />
      )}
      {config.invoice && draft.mode === "gst" && (
        <Checkbox
          label="Buyer pays the GST (reverse charge)"
          checked={draft.reverseCharge}
          onChange={(event) =>
            onChange({ reverseCharge: event.target.checked })
          }
        />
      )}
      {!config.packing && (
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
      )}
      {!config.packing && draft.currency === "INR" && (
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
  config,
  draft,
  onChange,
}: Omit<EditorProps, "totals">) => {
  const { bank, upiId } = draft;
  return (
    <Section title="Payment">
      {config.advance ? (
        <NumberField
          label="Advance needed (optional)"
          suffix="%"
          value={draft.advance}
          onChange={(advance) => onChange({ advance })}
          hint="The QR code then asks for this part only"
          error={readNumber(draft.advance, { max: 100 }).error}
        />
      ) : (
        <NumberField
          label="Already received (optional)"
          value={draft.received}
          onChange={(received) => onChange({ received })}
        />
      )}
      <TextField
        label="UPI ID (optional)"
        value={upiId}
        autoCapitalize="none"
        spellCheck={false}
        onChange={(value) => onChange({ upiId: value })}
        hint="Adds a QR code for the amount due, when the currency is rupees"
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
  config,
  draft,
  onChange,
}: Omit<EditorProps, "totals">) => (
  <Section title="Notes, signature and look">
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
    {config.copySet && (
      <SelectField
        label="Copies"
        value={draft.copies}
        onChange={(copies) => onChange({ copies: copies as CopyChoice })}
        options={COPY_OPTIONS[config.copySet]}
        hint={`GST rules ask for labelled copies of a printed ${config.noun}`}
      />
    )}
  </Section>
);

/** How the goods travel. */
const TransportSection = ({
  draft,
  onChange,
}: Pick<EditorProps, "draft" | "onChange">) => (
  <Section title="Transport" open>
    <TextField
      label="Transporter or person carrying the goods"
      value={draft.transporter}
      onChange={(transporter) => onChange({ transporter })}
    />
    <Pair>
      <TextField
        label="Vehicle number"
        autoCapitalize="characters"
        spellCheck={false}
        value={draft.vehicle}
        onChange={(vehicle) => onChange({ vehicle: vehicle.toUpperCase() })}
      />
      <TextField
        label="E-way bill number"
        inputMode="numeric"
        value={draft.ewayBill}
        onChange={(ewayBill) => onChange({ ewayBill })}
      />
    </Pair>
  </Section>
);

/** The whole form for a document that lists items, in the order people fill one in. */
export const DocumentEditor = ({
  config,
  draft,
  onChange,
}: Omit<EditorProps, "totals">) => {
  const totals = useMemo(() => computeTotals(draft, config), [draft, config]);
  const showGstin =
    draft.mode !== "none" || Boolean(modeOf(config, draft).optionalGstin);
  const isExport = draft.mode === "export";
  const [shipOpen, setShipOpen] = useState(false);
  const { party } = config;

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
          showGstin={showGstin}
          showState
        />
      </Section>
      <Section title={party.section} open>
        <PartyFields
          party={draft.buyer}
          onChange={(buyer) => onChange({ buyer })}
          showGstin={showGstin}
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
      {config.transport && (
        <TransportSection draft={draft} onChange={onChange} />
      )}
      <ItemsSection
        config={config}
        draft={draft}
        totals={totals}
        onChange={onChange}
      />
      {config.payment && (
        <PaymentSection config={config} draft={draft} onChange={onChange} />
      )}
      <FinishSection config={config} draft={draft} onChange={onChange} />
    </div>
  );
};
