"use client";

import { CalendarRange } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { readNumber } from "@/lib/money";
import { isPan, normalisePan } from "@/lib/pan";

import { AccentField, MonthFields, Pair, Section } from "../_documents/fields";
import { countMonths, financialYearOf, METHODS, type RentDraft } from "./logic";

const METHOD_OPTIONS = METHODS.map((method) => ({
  value: method,
  label: method,
}));

type RentEditorProps = {
  draft: RentDraft;
  onChange: (patch: Partial<RentDraft>) => void;
};

/** The rent receipt form: the rent, the months, the tenant and home, then the landlord. */
export const RentReceiptEditor = ({ draft, onChange }: RentEditorProps) => {
  const { seller } = draft;
  const single = countMonths(draft.from, draft.to) <= 1;
  const pan = normalisePan(draft.pan);

  return (
    <div className="space-y-4">
      <Section title="Rent and months" open>
        <Pair>
          <NumberField
            label="Rent for one month"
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
        <div className="grid grid-cols-[3fr_2fr] gap-4">
          <MonthFields
            label="First month"
            value={draft.from}
            onChange={(from) =>
              // Moving the start past the end means a new period, so the end follows.
              onChange(
                countMonths(from, draft.to) === 0
                  ? { from, to: from }
                  : { from },
              )
            }
          />
          <MonthFields
            label="Last month"
            value={draft.to}
            onChange={(to) => onChange({ to })}
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(financialYearOf(draft.from))}
        >
          <CalendarRange aria-hidden="true" />
          Full year, April to March
        </Button>
        <Pair>
          <NumberField
            label="Day of the month rent was paid"
            placeholder="5"
            value={draft.payDay}
            onChange={(payDay) => onChange({ payDay })}
            hint={
              single
                ? "Dates the receipt"
                : "Dates every receipt. If it varied, make those months one at a time"
            }
            error={readNumber(draft.payDay, { max: 31 }).error}
          />
          <TextField
            label={single ? "Receipt number" : "First receipt number"}
            value={draft.number}
            onChange={(number) => onChange({ number })}
            hint={single ? undefined : "The rest follow on from it"}
          />
        </Pair>
        {single && (
          <TextField
            label={
              draft.method === "Cheque"
                ? "Cheque number and bank"
                : "UTR or payment reference (optional)"
            }
            value={draft.transaction}
            onChange={(transaction) => onChange({ transaction })}
          />
        )}
        <Checkbox
          label="Leave a space for a revenue stamp"
          checked={draft.stamp}
          onChange={(event) => onChange({ stamp: event.target.checked })}
        />
      </Section>

      <Section title="Tenant and home" open>
        <TextField
          label="Tenant's name"
          value={draft.tenant}
          onChange={(tenant) => onChange({ tenant })}
          hint="As it appears in your employer's records, if this is for HRA"
        />
        <TextField
          label="Address of the rented home"
          rows={2}
          value={draft.property}
          onChange={(property) => onChange({ property })}
        />
      </Section>

      <Section title="Landlord" open>
        <TextField
          label="Landlord's name"
          value={seller.name}
          onChange={(name) => onChange({ seller: { ...seller, name } })}
          hint="As on the PAN card and the rent agreement"
        />
        <TextField
          label="Landlord's address"
          rows={2}
          value={seller.address}
          onChange={(address) => onChange({ seller: { ...seller, address } })}
        />
        <TextField
          label="Landlord's PAN"
          autoCapitalize="characters"
          spellCheck={false}
          value={draft.pan}
          onChange={(value) => onChange({ pan: value.toUpperCase() })}
          hint="Needed for HRA when the year's rent is over ₹1,00,000"
          error={
            pan.length >= 10 && !isPan(pan)
              ? "A PAN has five letters, four digits and a letter"
              : undefined
          }
        />
      </Section>

      <Section title="Notes and colour">
        <TextField
          label="Notes"
          rows={2}
          value={draft.notes}
          onChange={(notes) => onChange({ notes })}
        />
        <AccentField
          value={draft.accent}
          onChange={(accent) => onChange({ accent })}
        />
      </Section>
    </div>
  );
};
