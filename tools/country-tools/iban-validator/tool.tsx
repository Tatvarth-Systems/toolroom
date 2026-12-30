"use client";

import { useMemo, useState } from "react";

import { ResultRows } from "@/components/tool/calculator";
import { CopyButton } from "@/components/ui/copy-button";
import { toCsv } from "@/lib/csv";

import { ibanLength } from "../_kit/iban";
import { NumberPage, NumberVerdict } from "../_kit/number-page";
import { checkIbanList, type IbanRow } from "./logic";

/** The example the German central bank and many others use; it belongs to nobody. */
const EXAMPLE = "DE89 3704 0044 0532 0130 00";

/** Builds the CSV of a checked list. */
const ibanCsv = (rows: readonly IbanRow[]): string =>
  toCsv([
    ["IBAN", "Result", "Country", "Bank code", "Problem", "Repeated"],
    ...rows.map((row) => [
      row.iban,
      row.valid ? "Valid format" : "Not valid",
      row.country ?? "",
      row.parts?.bankCode ?? "",
      row.problem ?? "",
      row.repeated ? "Yes" : "",
    ]),
  ]);

/** IBAN validator UI: checks one bank account number in detail, or a whole pasted list. */
const IbanValidator = () => {
  const [text, setText] = useState(EXAMPLE);
  const { rows, skipped } = useMemo(() => checkIbanList(text), [text]);
  const listed = rows.map((row) => ({
    number: row.iban,
    valid: row.valid,
    repeated: row.repeated,
    detail: row.problem ?? row.country,
  }));

  /** Draws the parts of the only IBAN. */
  const single = () => {
    const { iban, parts, country, problem } = rows[0];
    const compact = iban.replaceAll(" ", "");
    return (
      <NumberVerdict row={{ ...listed[0], detail: problem }}>
        <ResultRows
          rows={[
            { label: "Country", value: country ?? "" },
            {
              label: "Check digits",
              value: `${parts?.checkDigits}, they match`,
            },
            ...(parts?.bankCode
              ? [{ label: "Bank code", value: parts.bankCode }]
              : []),
            {
              label: "Length",
              value: `${ibanLength(compact.slice(0, 2))} characters`,
            },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <CopyButton value={compact} label="Copy without spaces" />
          <CopyButton value={iban} label="Copy with spaces" />
        </div>
      </NumberVerdict>
    );
  };

  return (
    <NumberPage
      name="IBAN"
      text={text}
      onText={setText}
      placeholder="Type or paste an IBAN"
      note="A valid IBAN can still belong to somebody else, or to a closed account. Before a large payment, confirm it with the person by phone."
      rows={listed}
      skipped={skipped}
      single={single}
      csv={() => ibanCsv(rows)}
      fileName="iban-check.csv"
    />
  );
};

export default IbanValidator;
