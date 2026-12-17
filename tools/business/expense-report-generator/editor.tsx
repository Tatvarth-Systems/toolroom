"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatMoney, readNumber } from "@/lib/money";

import { MAX_LINES } from "../_documents/draft";
import {
  AccentField,
  ImageField,
  Pair,
  PartyFields,
  Section,
} from "../_documents/fields";
import {
  CATEGORIES,
  OWN_VEHICLE,
  readClaim,
  type ExpenseDraft,
  type ExpenseRow,
} from "./logic";

const CATEGORY_OPTIONS = CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

type ExpenseEditorProps = {
  draft: ExpenseDraft;
  onChange: (patch: Partial<ExpenseDraft>) => void;
};

/** One expense: when, what, how much and the bill behind it. */
const ExpenseCard = ({
  row,
  index,
  amount,
  removable,
  onChange,
  onRemove,
}: {
  row: ExpenseRow;
  index: number;
  amount: number;
  removable: boolean;
  onChange: (row: ExpenseRow) => void;
  onRemove: () => void;
}) => {
  const own = row.category === OWN_VEHICLE;
  /** Changes one field of the expense. */
  const set = (patch: Partial<ExpenseRow>) => onChange({ ...row, ...patch });

  return (
    <fieldset className="space-y-3 rounded-md border border-border bg-surface-muted/50 p-3">
      <legend className="sr-only">Expense {index + 1}</legend>
      <div className="flex min-h-9 items-center gap-1">
        <p className="mr-auto text-sm font-medium">
          Expense {index + 1}
          <span className="ml-2 font-normal text-muted tabular-nums">
            {formatMoney(amount)}
          </span>
        </p>
        {removable && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove expense ${index + 1}`}
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        )}
      </div>
      <Pair>
        <DateField
          label="Date"
          value={row.date}
          onChange={(date) => set({ date })}
        />
        <SelectField
          label="Category"
          value={row.category}
          onChange={(category) => set({ category })}
          options={CATEGORY_OPTIONS}
        />
      </Pair>
      <TextField
        label="Details"
        placeholder={own ? "From, to and why" : "What you paid for"}
        value={row.details}
        onChange={(details) => set({ details })}
      />
      <Pair>
        {own ? (
          <NumberField
            label="Distance"
            suffix="km"
            value={row.km}
            onChange={(km) => set({ km })}
            error={readNumber(row.km).error}
          />
        ) : (
          <NumberField
            label="Amount"
            prefix="₹"
            value={row.amount}
            onChange={(value) => set({ amount: value })}
            error={readNumber(row.amount).error}
          />
        )}
        <TextField
          label={own ? "Reference (optional)" : "Bill number"}
          value={row.bill}
          onChange={(bill) => set({ bill })}
        />
      </Pair>
    </fieldset>
  );
};

/** The expense claim form: who and why, each expense, then the advance and where to pay. */
export const ExpenseEditor = ({ draft, onChange }: ExpenseEditorProps) => {
  const { rows } = draft;
  const { amounts, total, balance } = readClaim(draft);
  const driving = rows.some((row) => row.category === OWN_VEHICLE);

  /** Adds an empty expense with the last one's date and category, since bills come in runs. */
  const add = () => {
    const last = rows.at(-1);
    const id = Math.max(0, ...rows.map((row) => Number(row.id) || 0)) + 1;
    onChange({
      rows: [
        ...rows,
        {
          id: String(id),
          date: last?.date ?? "",
          category: last?.category ?? CATEGORIES[0],
          details: "",
          bill: "",
          amount: "",
          km: "",
        },
      ],
    });
  };

  return (
    <div className="space-y-4">
      <Section title="You and the claim" open>
        <TextField
          label="Your name"
          value={draft.employee}
          onChange={(employee) => onChange({ employee })}
        />
        <Pair>
          <TextField
            label="Employee ID (optional)"
            value={draft.code}
            onChange={(code) => onChange({ code })}
          />
          <TextField
            label="Department (optional)"
            value={draft.department}
            onChange={(department) => onChange({ department })}
          />
        </Pair>
        <TextField
          label="What the expenses were for"
          placeholder="Customer visit, training, monthly expenses"
          value={draft.purpose}
          onChange={(purpose) => onChange({ purpose })}
        />
        <Pair>
          <DateField
            label="From (optional)"
            value={draft.from}
            onChange={(from) => onChange({ from })}
          />
          <DateField
            label="To (optional)"
            value={draft.to}
            onChange={(to) => onChange({ to })}
          />
          <TextField
            label="Claim number"
            value={draft.number}
            onChange={(number) => onChange({ number })}
          />
          <DateField
            label="Date of the claim"
            value={draft.date}
            onChange={(date) => onChange({ date })}
          />
        </Pair>
      </Section>

      <Section title="Expenses" open>
        {rows.map((row, index) => (
          <ExpenseCard
            key={row.id}
            row={row}
            index={index}
            amount={amounts[index]}
            removable={rows.length > 1}
            onChange={(next) =>
              onChange({ rows: rows.map((old) => (old === row ? next : old)) })
            }
            onRemove={() =>
              onChange({ rows: rows.filter((old) => old !== row) })
            }
          />
        ))}
        <Button
          variant="secondary"
          size="sm"
          disabled={rows.length >= MAX_LINES}
          onClick={add}
        >
          <Plus aria-hidden="true" />
          Add expense
        </Button>
        {driving && (
          <NumberField
            label="Rate for your own vehicle, ₹ per km"
            value={draft.kmRate}
            onChange={(kmRate) => onChange({ kmRate })}
            hint="Use the rate in your company's travel policy"
            error={readNumber(draft.kmRate).error}
          />
        )}
      </Section>

      <Section title="Advance and payment" open>
        <NumberField
          label="Advance you took (optional)"
          prefix="₹"
          value={draft.advance}
          onChange={(advance) => onChange({ advance })}
          error={readNumber(draft.advance).error}
        />
        {balance > 0 && (
          <TextField
            label="Pay me at (optional)"
            placeholder="UPI ID, or account number and IFSC"
            value={draft.payTo}
            onChange={(payTo) => onChange({ payTo })}
          />
        )}
        <p className="text-sm">
          Spent{" "}
          <span className="font-medium tabular-nums">{formatMoney(total)}</span>
          {", "}
          {balance < 0 ? "to return" : "to be paid"}{" "}
          <span className="font-medium tabular-nums">
            {formatMoney(Math.abs(balance))}
          </span>
        </p>
      </Section>

      <Section title="Company" open>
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
          contact={false}
        />
      </Section>

      <Section title="Notes, signature and look">
        <TextField
          label="Notes"
          rows={2}
          value={draft.notes}
          onChange={(notes) => onChange({ notes })}
          hint="Explain a missing bill here"
        />
        <ImageField
          label="Your signature"
          hint="Leave it out to sign the printed copy by hand."
          value={draft.signature}
          onChange={(signature) => onChange({ signature })}
        />
        <AccentField
          value={draft.accent}
          onChange={(accent) => onChange({ accent })}
        />
      </Section>
    </div>
  );
};
