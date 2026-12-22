"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import {
  DELIMITER_OPTIONS,
  InlineSelect,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { writeCsv, type Delimiter } from "../_table/csv";
import { DataGrid } from "../_table/data-grid";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount, renameExtension } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { toTable } from "../_table/table";
import { contactsToRows, parseVcf, type CsvLayout } from "./logic";

const LAYOUTS = [
  { value: "simple", label: "One column per field" },
  { value: "columns", label: "Numbered columns" },
] as const;

const SAMPLE = `BEGIN:VCARD
VERSION:3.0
FN:Asha Rao
N:Rao;Asha;;;
ORG:Rao Clinic
TITLE:Doctor
TEL;TYPE=CELL:+91 98450 12345
TEL;TYPE=WORK:080 2222 3333
EMAIL;TYPE=WORK:asha@example.com
ADR;TYPE=WORK:;;12 MG Road;Bengaluru;Karnataka;560001;India
BDAY:1990-05-21
END:VCARD
BEGIN:VCARD
VERSION:2.1
N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:Kumar;=E0=A4=B0=E0=A4=BE=E0=A4=AE;;;
FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=E0=A4=B0=E0=A4=BE=E0=A4=AE Kumar
TEL;CELL;PREF:9876543210
END:VCARD`;

/** VCF to CSV converter: reads a contacts file exported from a phone or address book into a spreadsheet. */
const VcfToCsv = () => {
  const source = useDataSource();
  const [layout, setLayout] = useState<CsvLayout>("simple");
  const [dropEmpty, setDropEmpty] = useState(true);
  const [delimiter, setDelimiter] = useState<Delimiter>(",");
  const [bom, setBom] = useState(true);

  const text = useDeferredValue(source.text);
  const contacts = useMemo(() => (text.trim() ? parseVcf(text) : []), [text]);
  const rows = useMemo(
    () => contactsToRows(contacts, { layout, dropEmpty }),
    [contacts, layout, dropEmpty],
  );
  const output = useMemo(
    () => (contacts.length ? writeCsv(rows, { delimiter, bom }) : ""),
    [contacts, rows, delimiter, bom],
  );
  const preview = useMemo(() => toTable(rows, true), [rows]);

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Several phones or emails"
          options={LAYOUTS}
          value={layout}
          onChange={setLayout}
        />
        <Checkbox
          label="Hide empty columns"
          checked={dropEmpty}
          onChange={(event) => setDropEmpty(event.target.checked)}
        />
        <InlineSelect
          label="Separator"
          value={delimiter}
          options={DELIMITER_OPTIONS}
          onChange={setDelimiter}
        />
        <Checkbox
          label="UTF-8 marker for Excel"
          checked={bom}
          onChange={(event) => setBom(event.target.checked)}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="vCard (.vcf) contacts"
          accept=".vcf,.vcard,text/vcard,text/x-vcard,text/directory,.txt"
          placeholder={
            "Open or drop a .vcf file exported from your phone, Google Contacts, iCloud or Outlook.\nOr paste text that starts with BEGIN:VCARD."
          }
          sample={SAMPLE}
        />
        <OutputPanel
          id="vcf-output"
          label="CSV"
          value={output}
          filename={renameExtension(
            source.file?.name,
            delimiter === "\t" ? "tsv" : "csv",
            "contacts",
          )}
          mime="text/csv"
          placeholder="Your contacts appear here as CSV"
        />
      </div>

      {text.trim() !== "" && contacts.length === 0 ? (
        <StatusLine error="No contacts found. A vCard file has blocks that start with BEGIN:VCARD and end with END:VCARD." />
      ) : (
        contacts.length > 0 && (
          <>
            <StatusLine
              success={`${formatCount(contacts.length)} ${contacts.length === 1 ? "contact" : "contacts"} · ${formatCount(preview.headers.length)} columns`}
            />
            <DataGrid
              headers={preview.headers}
              rows={preview.rows}
              height={320}
              caption="Contacts preview"
            />
          </>
        )
      )}
    </div>
  );
};

export default VcfToCsv;
