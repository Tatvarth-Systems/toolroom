"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown, ImagePlus, X } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { MONTH_NAMES } from "@/lib/dates";
import { GST_RATES, OLD_GST_RATES } from "@/lib/gst";
import { checkGstin, GST_STATES } from "@/lib/gstin";
import { cn } from "@/lib/utils";

import { ACCENTS } from "./draft";
import { IMAGE_TYPES, readImage } from "./image";
import type { BaseDraft, Party } from "./types";

/** States for a dropdown, in alphabetical order. */
export const STATE_OPTIONS = Object.entries(GST_STATES)
  .map(([value, label]) => ({ value, label }))
  .sort((a, b) => a.label.localeCompare(b.label));

/** GST rates for a dropdown, most used first. */
export const RATE_OPTIONS = [
  ...GST_RATES.map((rate) => ({ value: String(rate), label: `${rate}%` })),
  ...OLD_GST_RATES.map((rate) => ({
    value: String(rate),
    label: `${rate}% (old)`,
  })),
];

/** A titled part of the form that can be folded away. */
export const Section = ({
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
export const Pair = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
);

const MONTH_OPTIONS = MONTH_NAMES.map((label, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label,
}));

/** Years offered on each side of the one chosen. */
const YEAR_SPAN = 5;

/** Two dropdowns for a YYYY-MM month, because not every browser has a month picker. */
export const MonthFields = ({
  label = "Month",
  yearLabel = "Year",
  value,
  onChange,
}: {
  label?: string;
  yearLabel?: string;
  value: string;
  onChange: (month: string) => void;
}) => {
  const [year, month] = value.split("-");
  return (
    <>
      <SelectField
        label={label}
        value={month}
        onChange={(next) => onChange(`${year}-${next}`)}
        options={MONTH_OPTIONS}
      />
      <SelectField
        label={yearLabel}
        value={year}
        onChange={(next) => onChange(`${next}-${month}`)}
        options={Array.from({ length: YEAR_SPAN * 2 + 1 }, (_, index) => {
          const option = String(Number(year) - YEAR_SPAN + index);
          return { value: option, label: option };
        })}
      />
    </>
  );
};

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
export const PartyFields = ({
  party,
  onChange,
  showGstin,
  gstinHint,
  showState,
  contact = true,
}: {
  party: Party;
  onChange: (party: Party) => void;
  showGstin: boolean;
  gstinHint?: string;
  showState: boolean;
  /** Phone and email fields. */
  contact?: boolean;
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
      {contact && (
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
      )}
    </>
  );
};

/** Lets the visitor add or remove a picture, such as a logo. */
export const ImageField = ({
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

/** Signature picture and the name under it. */
export const SignatureFields = ({
  draft,
  onChange,
}: {
  draft: BaseDraft;
  onChange: (patch: Partial<BaseDraft>) => void;
}) => (
  <>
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
  </>
);

/** Lets the visitor pick the document's colour. */
export const AccentField = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (accent: string) => void;
}) => (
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
            checked={value === accent.value}
            onChange={() => onChange(accent.value)}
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
);
