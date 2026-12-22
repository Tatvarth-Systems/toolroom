"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Select } from "@/components/ui/select";

import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import { parseCsv } from "../_table/csv";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount, renameExtension } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { toTable } from "../_table/table";
import {
  FIELD_LABELS,
  guessMapping,
  tableToVcf,
  type ContactField,
  type VcardVersion,
} from "./logic";

const VERSIONS = [
  { value: "3.0", label: "vCard 3.0 (works everywhere)" },
  { value: "4.0", label: "vCard 4.0" },
] as const satisfies readonly { value: VcardVersion; label: string }[];

const COUNTRY_CODES = [
  { value: "91", label: "India (+91)" },
  { value: "1", label: "US / Canada (+1)" },
  { value: "44", label: "UK (+44)" },
  { value: "971", label: "UAE (+971)" },
  { value: "966", label: "Saudi Arabia (+966)" },
  { value: "65", label: "Singapore (+65)" },
  { value: "61", label: "Australia (+61)" },
  { value: "977", label: "Nepal (+977)" },
  { value: "", label: "Don't add" },
] as const;

const DATE_ORDERS = [
  { value: "dmy", label: "Day first (21/05/1990)" },
  { value: "mdy", label: "Month first (05/21/1990)" },
] as const;

const FIELD_OPTIONS = (Object.keys(FIELD_LABELS) as ContactField[]).map(
  (field) => ({
    value: field,
    label: FIELD_LABELS[field],
  }),
);

const SAMPLE = `Name,Mobile,Office Phone,Email,Company,City,PIN,Birthday,Groups
Asha Rao,98450 12345,080 2222 3333,asha@example.com,Rao Clinic,Bengaluru,560001,21/05/1990,Doctors
Rahul Mehta,+91 99000 11223,,rahul@example.com,Mehta Traders,Pune,411001,,Suppliers
Fatima Shaikh,98765 43210 / 91234 56789,,,,Mumbai,,03/11/1988,Family`;

/** CSV to VCF converter: turns a spreadsheet of names and numbers into a contacts file phones can import. */
const CsvToVcf = () => {
  const source = useDataSource();
  const [version, setVersion] = useState<VcardVersion>("3.0");
  const [countryCode, setCountryCode] = useState<string>("91");
  const [dateOrder, setDateOrder] = useState<"dmy" | "mdy">("dmy");
  const [chosen, setChosen] = useState<{
    key: string;
    mapping: ContactField[];
  } | null>(null);

  const text = useDeferredValue(source.text);
  const table = useMemo(
    () => (text.trim() ? toTable(parseCsv(text).rows, true) : null),
    [text],
  );
  const key = table?.headers.join("\u0000") ?? "";
  const mapping = useMemo(
    () =>
      chosen && chosen.key === key
        ? chosen.mapping
        : guessMapping(table?.headers ?? []),
    [chosen, key, table],
  );
  const result = useMemo(
    () =>
      table && tableToVcf(table, mapping, { version, countryCode, dateOrder }),
    [table, mapping, version, countryCode, dateOrder],
  );

  /** Changes what one column is used for. */
  const setField = (index: number, field: ContactField) =>
    setChosen({
      key,
      mapping: mapping.map((entry, i) => (i === index ? field : entry)),
    });

  const sampleRow = table?.rows.find((row) => row.some(Boolean)) ?? [];

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Format"
          value={version}
          options={VERSIONS}
          onChange={setVersion}
        />
        <InlineSelect
          label="Add country code"
          value={countryCode}
          options={COUNTRY_CODES}
          onChange={setCountryCode}
        />
        <InlineSelect
          label="Dates"
          value={dateOrder}
          options={DATE_ORDERS}
          onChange={setDateOrder}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="Contacts as CSV"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
          placeholder={
            "Paste a contact list with a header row, or cells copied from Excel or Google Sheets, e.g.\nName,Mobile,Email\nAsha Rao,98450 12345,asha@example.com"
          }
          sample={SAMPLE}
        />
        <OutputPanel
          id="vcf-output"
          label="vCard file"
          value={result?.output ?? ""}
          filename={renameExtension(source.file?.name, "vcf", "contacts")}
          mime="text/vcard"
          placeholder="The .vcf contacts file appears here"
        />
      </div>

      {table && result && (
        <StatusLine
          error={
            mapping.every((field) => field === "ignore")
              ? "No column was recognised. Choose which columns hold names and numbers below."
              : undefined
          }
          success={`${formatCount(result.contacts)} ${result.contacts === 1 ? "contact" : "contacts"}${
            result.skipped
              ? ` · ${formatCount(result.skipped)} empty ${result.skipped === 1 ? "row" : "rows"} skipped`
              : ""
          }`}
        />
      )}

      {table && table.headers.length > 0 && (
        <section aria-labelledby="vcf-mapping" className="space-y-2">
          <h2 id="vcf-mapping" className="text-sm font-medium">
            Columns
          </h2>
          <p className="text-sm text-muted">
            Each column was matched by its header. Change any that are wrong, or
            set them to Don&apos;t use.
          </p>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-surface-muted text-left">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Column
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    First value
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Use as
                  </th>
                </tr>
              </thead>
              <tbody>
                {table.headers.map((header, index) => (
                  <tr
                    key={`${header}-${index}`}
                    className="border-t border-border"
                  >
                    <td className="px-3 py-1.5 font-medium">{header}</td>
                    <td className="max-w-48 truncate px-3 py-1.5 text-muted">
                      {sampleRow[index]}
                    </td>
                    <td className="px-3 py-1.5">
                      <Select
                        aria-label={`Use ${header} as`}
                        value={mapping[index]}
                        onChange={(event) =>
                          setField(index, event.target.value as ContactField)
                        }
                      >
                        {FIELD_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default CsvToVcf;
