"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  SignatureFields,
} from "../_documents/fields";
import {
  daysInMonth,
  readSlip,
  type EarningRow,
  type Employee,
  type PayRow,
  type SlipDraft,
} from "./logic";

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
].map((label, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label,
}));

/** Years offered on each side of the one chosen. */
const YEAR_SPAN = 5;

type SlipEditorProps = {
  draft: SlipDraft;
  onChange: (patch: Partial<SlipDraft>) => void;
};

/** Returns an id no row has yet. */
const nextId = (rows: readonly PayRow[]): string =>
  String(Math.max(0, ...rows.map((row) => Number(row.id) || 0)) + 1);

/** A list of named amounts that can grow and shrink. */
const PayRows = <R extends PayRow>({
  rows,
  word,
  onChange,
  make,
  children,
}: {
  rows: readonly R[];
  /** What one row is called, e.g. "earning". */
  word: string;
  onChange: (rows: R[]) => void;
  make: (id: string) => R;
  /** Draws anything extra a row needs. */
  children?: (row: R, change: (row: R) => void) => React.ReactNode;
}) => (
  <>
    {rows.map((row, index) => {
      /** Puts a changed row back in its place. */
      const change = (next: R) =>
        onChange(rows.map((other) => (other.id === row.id ? next : other)));
      return (
        <fieldset key={row.id} className="space-y-2">
          <legend className="sr-only">
            {word} {index + 1}
          </legend>
          <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] items-end gap-2">
            <TextField
              label="Name"
              value={row.label}
              onChange={(label) => change({ ...row, label })}
            />
            <NumberField
              label="Amount"
              prefix="₹"
              value={row.amount}
              onChange={(amount) => change({ ...row, amount })}
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${row.label || `${word} ${index + 1}`}`}
              onClick={() =>
                onChange(rows.filter((other) => other.id !== row.id))
              }
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
          {children?.(row, change)}
        </fieldset>
      );
    })}
    <Button
      variant="secondary"
      size="sm"
      disabled={rows.length >= MAX_LINES}
      onClick={() => onChange([...rows, make(nextId(rows))])}
    >
      <Plus aria-hidden="true" />
      Add {word}
    </Button>
  </>
);

/** The salary slip form: who, which month, what was earned and what was held back. */
export const SlipEditor = ({ draft, onChange }: SlipEditorProps) => {
  const { employee } = draft;
  const figures = readSlip(draft);
  const [year, month] = draft.month.split("-");

  /** Changes one detail of the employee. */
  const setEmployee = (patch: Partial<Employee>) =>
    onChange({ employee: { ...employee, ...patch } });

  return (
    <div className="space-y-4">
      <Section title="Employee" open>
        <TextField
          label="Employee's name"
          value={employee.name}
          onChange={(name) => setEmployee({ name })}
        />
        <Pair>
          <TextField
            label="Designation"
            value={employee.designation}
            onChange={(designation) => setEmployee({ designation })}
          />
          <TextField
            label="Father, mother or spouse"
            value={employee.guardian}
            onChange={(guardian) => setEmployee({ guardian })}
            hint="The government's form asks for one name"
          />
          <TextField
            label="Employee ID (optional)"
            value={employee.code}
            onChange={(code) => setEmployee({ code })}
          />
          <TextField
            label="Department (optional)"
            value={employee.department}
            onChange={(department) => setEmployee({ department })}
          />
          <TextField
            label="UAN"
            inputMode="numeric"
            value={employee.uan}
            onChange={(uan) => setEmployee({ uan })}
            hint="The PF account number, if they have one"
          />
          <TextField
            label="Bank account number"
            value={employee.account}
            onChange={(account) => setEmployee({ account })}
          />
          <TextField
            label="ESI number (optional)"
            inputMode="numeric"
            value={employee.esi}
            onChange={(esi) => setEmployee({ esi })}
          />
          <TextField
            label="PAN (optional)"
            autoCapitalize="characters"
            spellCheck={false}
            value={employee.pan}
            onChange={(pan) => setEmployee({ pan: pan.toUpperCase() })}
          />
        </Pair>
      </Section>

      <Section title="Month and days" open>
        <Pair>
          <SelectField
            label="Month"
            value={month}
            onChange={(value) => onChange({ month: `${year}-${value}` })}
            options={MONTH_OPTIONS}
          />
          <SelectField
            label="Year"
            value={year}
            onChange={(value) => onChange({ month: `${value}-${month}` })}
            options={Array.from({ length: YEAR_SPAN * 2 + 1 }, (_, index) => {
              const value = String(Number(year) - YEAR_SPAN + index);
              return { value, label: value };
            })}
          />
          <NumberField
            label="Days to pay for"
            placeholder={String(figures.monthDays)}
            value={draft.paidDays}
            onChange={(paidDays) => onChange({ paidDays })}
            hint="Blank means the full month. Count paid leave and weekly offs"
            error={readNumber(draft.paidDays).error}
          />
          <NumberField
            label="Days in a full month"
            placeholder={String(daysInMonth(draft.month))}
            value={draft.monthDays}
            onChange={(monthDays) => onChange({ monthDays })}
            hint="Type 26 or 30 if you always divide by that"
            error={readNumber(draft.monthDays).error}
          />
        </Pair>
        <DateField
          label="Date of issue"
          value={draft.date}
          onChange={(date) => onChange({ date })}
          hint="On or before the day you pay"
        />
      </Section>

      <Section title="Earnings" open>
        <p className="text-sm text-muted">
          Type full-month amounts. Rows left blank stay off the slip.
        </p>
        <PayRows
          rows={draft.earnings}
          word="earning"
          onChange={(earnings) => onChange({ earnings })}
          make={(id): EarningRow => ({
            id,
            label: "",
            amount: "",
            prorate: true,
          })}
        >
          {(row, change) => (
            <Checkbox
              label="Cut for unpaid days"
              checked={row.prorate}
              onChange={(event) =>
                change({ ...row, prorate: event.target.checked })
              }
            />
          )}
        </PayRows>
        <p className="text-sm">
          Gross pay{" "}
          <span className="font-medium tabular-nums">
            {formatMoney(figures.gross)}
          </span>
        </p>
      </Section>

      <Section title="Deductions" open>
        <p className="text-sm text-muted">
          Type the amounts held back this month. They aren&apos;t worked out for
          you.
        </p>
        <PayRows
          rows={draft.deductions}
          word="deduction"
          onChange={(deductions) => onChange({ deductions })}
          make={(id): PayRow => ({ id, label: "", amount: "" })}
        />
        <p className="text-sm">
          Net pay{" "}
          <span className="font-medium tabular-nums">
            {formatMoney(figures.net)}
          </span>
        </p>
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
          showGstin={false}
          showState={false}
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
