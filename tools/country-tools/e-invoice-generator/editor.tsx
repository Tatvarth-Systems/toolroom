"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";

import { InlineText } from "@/components/tool/inline-text";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { readNumber } from "@/lib/money";
import { LineHeader, moveLine } from "@/tools/business/_billing/line-tools";
import { moneyIn } from "@/tools/business/_billing/totals";
import { MAX_LINES } from "@/tools/business/_documents/draft";
import { Pair, Section } from "@/tools/business/_documents/fields";

import { UNITS } from "../_einvoice/model";
import { checkIban, cleanIban } from "../_kit/iban";
import { newItem } from "./draft";
import {
  buildInvoice,
  readItem,
  TREATMENTS,
  TYPE_OPTIONS,
  type AddressDraft,
  type EInvoiceDraft,
  type ItemDraft,
  type Treatment,
} from "./logic";

/**
 * Countries that German businesses trade with most, Germany first. The names are written out, because
 * servers and browsers don't agree on some of them, which would break the first render.
 */
const COUNTRY_OPTIONS = Object.entries({
  DE: "Germany",
  AU: "Australia",
  AT: "Austria",
  BE: "Belgium",
  BR: "Brazil",
  BG: "Bulgaria",
  CA: "Canada",
  CN: "China",
  HR: "Croatia",
  CY: "Cyprus",
  CZ: "Czechia",
  DK: "Denmark",
  EE: "Estonia",
  FI: "Finland",
  FR: "France",
  GR: "Greece",
  HK: "Hong Kong",
  HU: "Hungary",
  IS: "Iceland",
  IN: "India",
  IE: "Ireland",
  IL: "Israel",
  IT: "Italy",
  JP: "Japan",
  LV: "Latvia",
  LI: "Liechtenstein",
  LT: "Lithuania",
  LU: "Luxembourg",
  MT: "Malta",
  MX: "Mexico",
  MC: "Monaco",
  NL: "Netherlands",
  NZ: "New Zealand",
  NO: "Norway",
  PL: "Poland",
  PT: "Portugal",
  RO: "Romania",
  RS: "Serbia",
  SG: "Singapore",
  SK: "Slovakia",
  SI: "Slovenia",
  ZA: "South Africa",
  KR: "South Korea",
  ES: "Spain",
  SE: "Sweden",
  CH: "Switzerland",
  TR: "Türkiye",
  UA: "Ukraine",
  AE: "United Arab Emirates",
  GB: "United Kingdom",
  US: "United States",
}).map(([value, label]) => ({ value, label }));

const UNIT_OPTIONS = Object.entries(UNITS).map(([value, label]) => ({
  value,
  label,
}));

const RATE_OPTIONS = [
  { value: "19", label: "19%" },
  { value: "7", label: "7%" },
  { value: "0", label: "0% (solar panels)" },
];

const TREATMENT_OPTIONS = Object.entries(TREATMENTS).map(
  ([value, { label }]) => ({ value, label }),
);

type EditorProps = {
  draft: EInvoiceDraft;
  onChange: (patch: Partial<EInvoiceDraft>) => void;
};

/** Street, postcode, city and country, each in a field of its own as the XML wants them. */
const AddressFields = ({
  value,
  onChange,
}: {
  value: AddressDraft;
  onChange: (value: AddressDraft) => void;
}) => {
  /** Changes one part of the address. */
  const set = (patch: Partial<AddressDraft>) =>
    onChange({ ...value, ...patch });
  return (
    <Pair>
      <TextField
        label="Street and number"
        value={value.street}
        onChange={(street) => set({ street })}
      />
      <TextField
        label="Postcode"
        value={value.zip}
        onChange={(zip) => set({ zip })}
      />
      <TextField
        label="City"
        value={value.city}
        onChange={(city) => set({ city })}
      />
      <SelectField
        label="Country"
        value={value.country}
        onChange={(country) => set({ country })}
        options={COUNTRY_OPTIONS}
      />
    </Pair>
  );
};

/** The seller's details; XRechnung wants a person, a phone number and an email address. */
const SellerSection = ({ draft, onChange }: EditorProps) => {
  const { seller } = draft;
  return (
    <Section title="Your business" open>
      <TextField
        label="Business name"
        value={seller.name}
        onChange={(name) => onChange({ seller: { ...seller, name } })}
      />
      <AddressFields
        value={draft.sellerAddress}
        onChange={(sellerAddress) => onChange({ sellerAddress })}
      />
      <Pair>
        <TextField
          label="Contact person"
          value={draft.contact}
          onChange={(contact) => onChange({ contact })}
          hint="Your business name is used when this is blank"
        />
        <TextField
          label="Phone"
          inputMode="tel"
          value={seller.phone}
          onChange={(phone) => onChange({ seller: { ...seller, phone } })}
        />
        <TextField
          label="Email"
          inputMode="email"
          autoCapitalize="none"
          value={seller.email}
          onChange={(email) => onChange({ seller: { ...seller, email } })}
        />
        <TextField
          label="VAT ID (USt-IdNr.)"
          placeholder="DE123456788"
          value={draft.vatId}
          onChange={(vatId) => onChange({ vatId })}
        />
        <TextField
          label="Tax number (Steuernummer)"
          value={draft.steuernummer}
          onChange={(steuernummer) => onChange({ steuernummer })}
          hint="Needed when you have no VAT ID"
        />
      </Pair>
    </Section>
  );
};

/** The customer's details and the reference that brings the invoice to the right desk. */
const BuyerSection = ({ draft, onChange }: EditorProps) => (
  <Section title="Customer" open>
    <TextField
      label="Customer's name"
      value={draft.buyerName}
      onChange={(buyerName) => onChange({ buyerName })}
    />
    <AddressFields
      value={draft.buyerAddress}
      onChange={(buyerAddress) => onChange({ buyerAddress })}
    />
    <Pair>
      <TextField
        label="Email for invoices"
        inputMode="email"
        autoCapitalize="none"
        value={draft.buyerEmail}
        onChange={(buyerEmail) => onChange({ buyerEmail })}
      />
      <TextField
        label="Customer's VAT ID (optional)"
        value={draft.buyerVatId}
        onChange={(buyerVatId) => onChange({ buyerVatId })}
      />
    </Pair>
    <TextField
      label="Buyer reference or Leitweg-ID"
      placeholder="04011000-12345-03"
      value={draft.buyerReference}
      onChange={(buyerReference) => onChange({ buyerReference })}
      hint="Public offices give you a Leitweg-ID. For a company, use its order number, a cost center or a name"
    />
  </Section>
);

/** Type, number and dates. */
const DetailsSection = ({ draft, onChange }: EditorProps) => (
  <Section title="Number and dates" open>
    <Pair>
      <SelectField
        label="Type"
        value={draft.type}
        onChange={(type) => onChange({ type })}
        options={TYPE_OPTIONS}
      />
      <TextField
        label="Invoice number"
        value={draft.number}
        onChange={(number) => onChange({ number })}
      />
      {draft.type !== "380" && (
        <TextField
          label="Number of the first invoice"
          value={draft.previous}
          onChange={(previous) => onChange({ previous })}
        />
      )}
      <DateField
        label="Date"
        value={draft.date}
        onChange={(date) => onChange({ date })}
      />
      <DateField
        label="Date of delivery or service"
        value={draft.deliveryDate}
        onChange={(deliveryDate) => onChange({ deliveryDate })}
      />
      {draft.type !== "381" && (
        <DateField
          label="Payment due"
          value={draft.dueDate}
          onChange={(dueDate) => onChange({ dueDate })}
        />
      )}
      <TextField
        label="Order number (optional)"
        value={draft.order}
        onChange={(order) => onChange({ order })}
      />
    </Pair>
  </Section>
);

/** One item with its unit, price and VAT rate. */
const ItemFields = ({
  item,
  taxed,
  onChange,
}: {
  item: ItemDraft;
  taxed: boolean;
  onChange: (patch: Partial<ItemDraft>) => void;
}) => {
  const read = readItem(item);
  return (
    <>
      <TextField
        label="Name"
        value={item.name}
        onChange={(name) => onChange({ name })}
      />
      <TextField
        label="More detail (optional)"
        value={item.details}
        onChange={(details) => onChange({ details })}
      />
      <div className="grid grid-cols-2 gap-3">
        <NumberField
          label="Quantity"
          value={item.quantity}
          onChange={(quantity) => onChange({ quantity })}
          error={read.quantity.error}
        />
        <SelectField
          label="Unit"
          value={item.unit}
          onChange={(unit) => onChange({ unit })}
          options={UNIT_OPTIONS}
        />
        <NumberField
          label="Price each, before VAT"
          prefix="€"
          value={item.price}
          onChange={(price) => onChange({ price })}
          error={read.price.error}
        />
        {taxed && (
          <SelectField
            label="VAT"
            value={item.rate}
            onChange={(rate) => onChange({ rate })}
            options={RATE_OPTIONS}
          />
        )}
      </div>
    </>
  );
};

/** VAT treatment, the items and a discount on all of them. */
const ItemsSection = ({ draft, onChange }: EditorProps) => {
  const invoice = useMemo(() => buildInvoice(draft), [draft]);
  const { lines } = draft;
  return (
    <Section title="VAT and items" open>
      <SelectField
        label="VAT"
        value={draft.treatment}
        onChange={(value) => onChange({ treatment: value as Treatment })}
        options={TREATMENT_OPTIONS}
      />
      {lines.map((item, index) => (
        <fieldset
          key={item.id}
          className="space-y-3 rounded-md border border-border bg-surface-muted/50 p-3"
        >
          <legend className="sr-only">Item {index + 1}</legend>
          <LineHeader
            index={index}
            count={lines.length}
            amount={moneyIn(invoice.lines[index].net ?? 0, "EUR")}
            onMove={(by) => onChange({ lines: moveLine(lines, index, by) })}
            onRemove={() =>
              onChange({ lines: lines.filter((old) => old !== item) })
            }
          />
          <ItemFields
            item={item}
            taxed={draft.treatment === "vat"}
            onChange={(patch) =>
              onChange({
                lines: lines.map((old) =>
                  old === item ? { ...item, ...patch } : old,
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
        onClick={() => onChange({ lines: [...lines, newItem(lines)] })}
      >
        <Plus aria-hidden="true" />
        Add item
      </Button>
      <Pair>
        <NumberField
          label="Discount on everything (optional)"
          suffix="%"
          value={draft.discount}
          onChange={(discount) => onChange({ discount })}
          error={readNumber(draft.discount, { max: 100 }).error}
        />
        <NumberField
          label="Already paid (optional)"
          prefix="€"
          value={draft.paid}
          onChange={(paid) => onChange({ paid })}
          error={readNumber(draft.paid).error}
        />
      </Pair>
    </Section>
  );
};

/** The whole e-invoice form, in the order of a paper invoice. */
export const EInvoiceEditor = ({ draft, onChange }: EditorProps) => {
  const iban = checkIban(draft.iban);
  // Only complain once the number could be complete.
  const complete = cleanIban(draft.iban).length >= 15;
  return (
    <div className="space-y-4">
      <SellerSection draft={draft} onChange={onChange} />
      <BuyerSection draft={draft} onChange={onChange} />
      <DetailsSection draft={draft} onChange={onChange} />
      <ItemsSection draft={draft} onChange={onChange} />
      <Section title="Payment and notes" open>
        <TextField
          label="IBAN"
          value={draft.iban}
          onChange={(value) => onChange({ iban: value })}
          spellCheck={false}
          autoCapitalize="characters"
          error={complete && !iban.valid ? `${iban.problem}.` : undefined}
        />
        <Pair>
          <TextField
            label="Account holder (optional)"
            value={draft.accountName}
            onChange={(accountName) => onChange({ accountName })}
            hint="If it isn't your business name"
          />
          <TextField
            label="BIC (optional)"
            value={draft.bic}
            onChange={(bic) => onChange({ bic })}
            spellCheck={false}
            autoCapitalize="characters"
          />
        </Pair>
        <TextField
          label="Terms of payment"
          rows={2}
          value={draft.terms}
          onChange={(terms) => onChange({ terms })}
        />
        <TextField
          label="Notes (optional)"
          rows={2}
          value={draft.notes}
          onChange={(notes) => onChange({ notes })}
        />
        <p className="text-sm text-muted">
          <InlineText text="Want to see the file the way your customer's software reads it? Open it in the [e-invoice viewer](/tools/e-invoice-viewer)." />
        </p>
      </Section>
    </div>
  );
};
