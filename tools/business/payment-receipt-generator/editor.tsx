"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { readNumber } from "@/lib/money";

import {
  AccentField,
  ImageField,
  Pair,
  PartyFields,
  RATE_OPTIONS,
  Section,
  SignatureFields,
  STATE_OPTIONS,
} from "../_documents/fields";
import {
  METHODS,
  PLACE_UNKNOWN,
  type ReceiptDraft,
  type ReceiptKind,
} from "./logic";

const KIND_OPTIONS = [
  { value: "plain", label: "Payment receipt" },
  { value: "voucher", label: "GST receipt voucher for an advance" },
] as const;

const METHOD_OPTIONS = METHODS.map((method) => ({
  value: method,
  label: method,
}));

type ReceiptEditorProps = {
  draft: ReceiptDraft;
  onChange: (patch: Partial<ReceiptDraft>) => void;
};

/** The receipt form: what kind, who paid, how much and how. */
export const ReceiptEditor = ({ draft, onChange }: ReceiptEditorProps) => {
  const voucher = draft.kind === "voucher";

  return (
    <div className="space-y-4">
      <Section title="Type, number and date" open>
        <SelectField
          label="What are you making?"
          value={draft.kind}
          onChange={(value) => onChange({ kind: value as ReceiptKind })}
          options={KIND_OPTIONS}
          hint={
            voucher
              ? "For a registered business paid before the invoice is made"
              : "Proof that someone has paid you"
          }
        />
        <Pair>
          <TextField
            label="Receipt number"
            value={draft.number}
            onChange={(number) => onChange({ number })}
          />
          <DateField
            label="Date received"
            value={draft.date}
            onChange={(date) => onChange({ date })}
          />
        </Pair>
      </Section>

      <Section title="Payment" open>
        <Pair>
          <NumberField
            label="Amount received"
            prefix="₹"
            value={draft.amount}
            onChange={(amount) => onChange({ amount })}
            error={readNumber(draft.amount).error}
          />
          <SelectField
            label="Paid by"
            value={draft.method}
            onChange={(method) => onChange({ method })}
            options={METHOD_OPTIONS}
          />
        </Pair>
        <TextField
          label={
            draft.method === "Cheque"
              ? "Cheque number, date and bank"
              : "UTR or payment reference (optional)"
          }
          value={draft.transaction}
          onChange={(transaction) => onChange({ transaction })}
        />
        <TextField
          label={
            voucher ? "Goods or service the advance is for" : "What it was for"
          }
          rows={2}
          value={draft.purpose}
          onChange={(purpose) => onChange({ purpose })}
        />
        {voucher ? (
          <>
            <Pair>
              <SelectField
                label="GST rate"
                value={draft.gstRate}
                onChange={(gstRate) => onChange({ gstRate })}
                options={RATE_OPTIONS}
                hint="Not decided yet? The rule says use 18%"
              />
              <SelectField
                label="Place of supply"
                value={draft.placeOfSupply}
                onChange={(placeOfSupply) => onChange({ placeOfSupply })}
                options={[
                  { value: "", label: "Same as the customer's state" },
                  { value: PLACE_UNKNOWN, label: "Not known yet (IGST)" },
                  ...STATE_OPTIONS,
                ]}
              />
            </Pair>
            <Checkbox
              label="Customer pays the GST (reverse charge)"
              checked={draft.reverseCharge}
              onChange={(event) =>
                onChange({ reverseCharge: event.target.checked })
              }
            />
          </>
        ) : (
          <>
            <Pair>
              <TextField
                label="Invoice number (optional)"
                value={draft.invoice}
                onChange={(invoice) => onChange({ invoice })}
              />
              <DateField
                label="Invoice date (optional)"
                value={draft.invoiceDate}
                onChange={(invoiceDate) => onChange({ invoiceDate })}
              />
            </Pair>
            <NumberField
              label="Amount due before this payment (optional)"
              prefix="₹"
              value={draft.owed}
              onChange={(owed) => onChange({ owed })}
              hint="Adds the balance still to be paid"
              error={readNumber(draft.owed).error}
            />
          </>
        )}
        <Checkbox
          label="Leave a space for a revenue stamp"
          checked={draft.stamp}
          onChange={(event) => onChange({ stamp: event.target.checked })}
        />
      </Section>

      <Section title="Received from" open>
        <PartyFields
          party={draft.buyer}
          onChange={(buyer) => onChange({ buyer })}
          showGstin
          gstinHint="Leave blank if not registered"
          showState
        />
      </Section>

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
          showGstin
          gstinHint={voucher ? undefined : "Leave blank if not registered"}
          showState
        />
      </Section>

      <Section title="Notes, signature and look">
        <TextField
          label="Notes"
          rows={2}
          value={draft.notes}
          onChange={(notes) => onChange({ notes })}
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
