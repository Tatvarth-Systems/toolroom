"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { columnKey } from "../_table/column-picker";
import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import {
  CsvOutput,
  ResultPreview,
  useCsvTable,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { useBrowserModule } from "../_table/use-browser-module";
import { homeCountry } from "./home-country";
import type { CountryCode, FormatSummary, PhoneFormat } from "./logic";

/** Loads the phone rules in the browser only, so the server bundle never carries them. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const FORMATS = [
  { value: "e164", label: "+14155552671" },
  { value: "international", label: "+1 415 555 2671" },
  { value: "national", label: "(415) 555-2671" },
  { value: "digits", label: "14155552671" },
] as const satisfies readonly { value: PhoneFormat; label: string }[];

const PLACES = [
  { value: "add", label: "New column" },
  { value: "replace", label: "Replace the old one" },
] as const;

const SAMPLE = `name,phone,country
Maria Lopez,(415) 555-2671,USA
James Carter,020 7946 0018,UK
Priya Nair,98200 12345,India
Lena Vogel,0049 30 901820,Germany
Omar Aziz,971501234567,
Tom Reed,+61 412 345 678,Australia
Maria L.,+1 415-555-2671,USA
Old entry,12345,UK
Exported twice,9.71501E+11,UAE`;

/** Says how many numbers were fine, repaired, doubtful, unusable and repeated. */
const summaryText = (summary: FormatSummary): string => {
  const good = summary.ok + summary.repaired;
  return [
    `${formatCount(good)} good`,
    summary.repaired && `${formatCount(summary.repaired)} of them repaired`,
    summary.unlikely && `${formatCount(summary.unlikely)} doubtful`,
    summary.invalid && `${formatCount(summary.invalid)} invalid`,
    summary.empty && `${formatCount(summary.empty)} blank`,
    summary.repeats && `${formatCount(summary.repeats)} repeated`,
  ]
    .filter(Boolean)
    .join(" · ");
};

/** Formats a column of phone numbers from any country, marks bad and repeated ones, and writes the list again. */
const PhoneNumberFormatter = () => {
  const source = useDataSource();
  const output = useCsvWriteOptions();
  const logic = useBrowserModule(loadLogic);
  const [headerChoice, setHeaderChoice] = useState<boolean>();
  const [country, setCountry] = useState<CountryCode>();
  const [columns, setColumns] = useState<{
    key: string;
    phone?: string;
    country?: string;
  }>({ key: "" });
  const [format, setFormat] = useState<PhoneFormat>("e164");
  const [place, setPlace] = useState<(typeof PLACES)[number]["value"]>("add");
  const [details, setDetails] = useState(true);
  const [dropInvalid, setDropInvalid] = useState(false);
  const [dropRepeats, setDropRepeats] = useState(false);

  const text = useDeferredValue(source.text);
  const { parsed } = useCsvTable(text, false);
  const hasHeader =
    headerChoice ?? (parsed && logic ? logic.guessHeader(parsed.rows) : true);
  const { table } = useCsvTable(text, hasHeader);
  const key = columnKey(table?.headers);
  const picked = columns.key === key ? columns : { key };
  const countries = useMemo(() => logic?.listCountries() ?? [], [logic]);
  const guessed = useMemo(
    () =>
      logic && table
        ? {
            phone: logic.guessPhoneColumn(table),
            country: logic.guessCountryColumn(table),
          }
        : { phone: 0, country: -1 },
    [logic, table],
  );
  const column = Number(picked.phone ?? guessed.phone);
  const countryColumn = Number(picked.country ?? guessed.country);
  // The module only loads in the browser, so the device can be asked here.
  const home = country ?? (logic ? homeCountry() : "US");

  const result = useMemo(
    () =>
      logic && table
        ? logic.formatTable(table, {
            column,
            countryColumn,
            country: home,
            format,
            replace: place === "replace",
            details,
            dropInvalid,
            dropRepeats,
          })
        : null,
    [
      logic,
      table,
      column,
      countryColumn,
      home,
      format,
      place,
      details,
      dropInvalid,
      dropRepeats,
    ],
  );
  const rows = useMemo(
    () =>
      result &&
      (hasHeader
        ? [result.table.headers, ...result.table.rows]
        : result.table.rows),
    [result, hasHeader],
  );
  const columnOptions = (table?.headers ?? []).map((header, index) => ({
    value: String(index),
    label: header,
  }));

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="Phone numbers"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Paste numbers, one on each line, or a contact list from a spreadsheet, or drop a CSV file"
        sample={SAMPLE}
        compact
      />

      {table && logic && (
        <>
          <OptionBar>
            <InlineSelect
              label="Numbers without a country code are from"
              value={home}
              options={countries}
              onChange={setCountry}
            />
            {table.headers.length > 1 && (
              <>
                <InlineSelect
                  label="Phone column"
                  value={String(column)}
                  options={columnOptions}
                  onChange={(phone) => setColumns({ ...picked, phone })}
                />
                <InlineSelect
                  label="Country column"
                  value={String(countryColumn)}
                  options={[{ value: "-1", label: "None" }, ...columnOptions]}
                  onChange={(next) => setColumns({ ...picked, country: next })}
                />
              </>
            )}
          </OptionBar>
          <OptionBar>
            <InlineSelect
              label="Write as"
              value={format}
              options={FORMATS}
              onChange={setFormat}
            />
            <SegmentedControl
              label="Put the result in"
              options={PLACES}
              value={place}
              onChange={setPlace}
            />
            <Checkbox
              label="Add country, type and check"
              checked={details}
              onChange={(event) => setDetails(event.target.checked)}
            />
            <Checkbox
              label="Leave out invalid numbers"
              checked={dropInvalid}
              onChange={(event) => setDropInvalid(event.target.checked)}
            />
            <Checkbox
              label="Leave out repeats"
              checked={dropRepeats}
              onChange={(event) => setDropRepeats(event.target.checked)}
            />
            <Checkbox
              label="First row is headers"
              checked={hasHeader}
              onChange={(event) => setHeaderChoice(event.target.checked)}
            />
          </OptionBar>
        </>
      )}

      {result && <StatusLine success={summaryText(result.summary)} />}

      {rows && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ResultPreview
            rows={rows}
            hasHeader={hasHeader}
            caption="List with formatted phone numbers"
          />
          <CsvOutput
            id="phone-output"
            rows={rows}
            inputDelimiter={parsed?.delimiter}
            options={output}
            fileName={source.file?.name}
            suffix="phones"
            placeholder="The cleaned list appears here"
          />
        </div>
      )}
    </div>
  );
};

export default PhoneNumberFormatter;
