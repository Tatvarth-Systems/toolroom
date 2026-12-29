"use client";

import { useMemo, useState } from "react";

import { ResultRows } from "@/components/tool/calculator";
import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";
import { SelectField } from "@/components/ui/select-field";
import { toCsv } from "@/lib/csv";

import { NumberPage, NumberVerdict } from "../_kit/number-page";
import { checkVatList, VAT_FORMATS, vatCountry, type VatRow } from "./logic";

const EXAMPLE = VAT_FORMATS.DE.example;

const COUNTRY_OPTIONS = [
  { value: "", label: "Read it from the number" },
  ...Object.keys(VAT_FORMATS)
    .map((prefix) => ({
      value: prefix,
      label: `${vatCountry(prefix)} (${prefix})`,
    }))
    .toSorted((a, b) => a.label.localeCompare(b.label)),
];

/** Builds the CSV of a checked list. */
const vatCsv = (rows: readonly VatRow[]): string =>
  toCsv([
    ["VAT number", "Result", "Country", "Problem", "Suggested", "Repeated"],
    ...rows.map((row) => [
      row.number,
      row.valid ? "Valid format" : "Not valid",
      row.country ?? "",
      row.problem ?? "",
      row.suggestion ?? "",
      row.repeated ? "Yes" : "",
    ]),
  ]);

/** EU VAT number validator UI: checks one number in detail, or a whole pasted list. */
const EuVatNumberValidator = () => {
  const [text, setText] = useState(EXAMPLE);
  const [assumed, setAssumed] = useState("");
  const { rows, skipped } = useMemo(
    () => checkVatList(text, assumed),
    [text, assumed],
  );
  const listed = rows.map((row) => ({
    number: row.number,
    valid: row.valid,
    repeated: row.repeated,
    detail: row.problem ?? row.country,
    suggestion: row.suggestion,
  }));

  /** Draws the parts of the only number. */
  const single = () => {
    const { number, country, checked, problem } = rows[0];
    const prefix = number.slice(0, 2);
    return (
      <NumberVerdict row={{ ...listed[0], detail: problem }} onUse={setText}>
        <ResultRows
          rows={[
            { label: "Country", value: country ?? "" },
            { label: "Format", value: VAT_FORMATS[prefix]?.text ?? "" },
            {
              label: "Check digits",
              value: checked ? "They match" : "None for this kind of number",
            },
          ]}
        />
        <CopyButton value={number} label="Copy VAT number" />
      </NumberVerdict>
    );
  };

  return (
    <NumberPage
      name="VAT number"
      text={text}
      onText={setText}
      placeholder="Type or paste a VAT number"
      note={
        <>
          This finds typing errors. To see if a number is registered today, and
          to whom, look it up in{" "}
          <ExternalLink
            href="https://ec.europa.eu/taxation_customs/vies/"
            className="font-medium text-foreground underline underline-offset-4 hover:text-accent"
          >
            VIES
          </ExternalLink>
          , the free search of the European Commission.
        </>
      }
      options={
        <SelectField
          label="Country"
          value={assumed}
          onChange={setAssumed}
          options={COUNTRY_OPTIONS}
          hint="Only needed for numbers without the two letters in front"
        />
      }
      rows={listed}
      skipped={skipped}
      single={single}
      csv={() => vatCsv(rows)}
      fileName="vat-number-check.csv"
    />
  );
};

export default EuVatNumberValidator;
