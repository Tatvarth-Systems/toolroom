"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn, pluralize } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataGrid } from "@/tools/data/_table/data-grid";
import type { DateOrder } from "@/tools/data/_table/dates";
import { formatCount } from "@/tools/data/_table/format";

import { AutoTask } from "../_kit/auto-task";
import type { OutputFile } from "../_kit/document";
import { stem } from "../_kit/file-name";
import { usePageChoice } from "../_kit/page-choice";
import { writeRanges } from "../_kit/page-ranges";
import type { PageText } from "../_kit/page-text";
import { PagesField } from "../_kit/pages-field";
import { SinglePdf } from "../_kit/pdf-input";
import { readPages } from "../_kit/read-pages";
import { TaskBar } from "../_kit/run-bar";
import { readTable, type ReadTableOptions } from "../_kit/tables";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import { ColumnEditor } from "./column-editor";
import {
  findTables,
  isTurned,
  pickTables,
  writeCsvFiles,
  type Mode,
} from "./logic";
import {
  columnName,
  countValues,
  displayText,
  guessDecimal,
  guessOrder,
  toValues,
  type Decimal,
  type Value,
} from "./values";

const MODES = [
  { value: "tables", label: "Find tables" },
  { value: "pages", label: "Whole pages" },
] as const satisfies readonly { value: Mode; label: string }[];

const WRAPS = [
  { value: "space", label: "Join with a space" },
  { value: "tight", label: "Join without a space" },
  { value: "break", label: "Line break in the cell" },
  { value: "keep", label: "Rows of their own" },
] as const;

type Wrap = (typeof WRAPS)[number]["value"];

const WRAP_OPTIONS: Record<Wrap, ReadTableOptions> = {
  space: {},
  tight: { glue: "" },
  break: { glue: "\n" },
  keep: { wrap: false },
};

const FORMATS = [
  { value: "sheets", label: "Excel, a sheet each" },
  { value: "one", label: "Excel, all on one sheet" },
  { value: "csv", label: "CSV" },
] as const;

type Format = (typeof FORMATS)[number]["value"];

type SaveInput = {
  tables: { name: string; values: Value[][] }[];
  format: Format;
  base: string;
};

/** Writes the chosen tables. The Excel library is loaded when it is first needed. */
const saveTables: Task<SaveInput, OutputFile[]> = async ({
  tables,
  format,
  base,
}) => {
  if (format === "csv") return writeCsvFiles(tables, base);
  if (import.meta.env.SSR) return [];
  const { buildWorkbook } = await import("./workbook");
  return [
    { name: `${base}.xlsx`, data: buildWorkbook(tables, format === "one") },
  ];
};

/** Tables of the file with everything that can be changed about them. */
const Tables = ({
  pdf,
  pages,
}: {
  pdf: OpenPdf;
  pages: readonly PageText[];
}) => {
  const count = pages.length;
  const choice = usePageChoice(count, count > 1 ? `1-${count}` : "1");
  const [mode, setMode] = useState<Mode>("tables");
  const [wrap, setWrap] = useState<Wrap>("space");
  const [numbers, setNumbers] = useState<"auto" | "text" | Decimal>("auto");
  const [dates, setDates] = useState<"auto" | "text" | DateOrder>("auto");
  const [format, setFormat] = useState<Format>("sheets");
  /** Column lines that were moved, by table. */
  const [moved, setMoved] = useState<Readonly<Record<string, number[]>>>({});
  /** Tables that were ticked or unticked by hand. */
  const [ticked, setTicked] = useState<Readonly<Record<string, boolean>>>({});
  const [shown, setShown] = useState<string>();

  const found = useMemo(
    () => findTables(pages, choice.pages, mode),
    [pages, choice.pages, mode],
  );
  // The table may lag a little behind a line that is being dragged.
  const settled = useDeferredValue(moved);
  const rows = useMemo(
    () =>
      found.map((table) =>
        readTable(table, settled[table.key] ?? table.cuts, WRAP_OPTIONS[wrap]),
      ),
    [found, settled, wrap],
  );
  const guess = useMemo(
    () => ({ decimal: guessDecimal(rows), order: guessOrder(rows) }),
    [rows],
  );
  const values = useMemo(() => {
    const options = {
      decimal:
        numbers === "auto"
          ? guess.decimal
          : numbers === "text"
            ? null
            : numbers,
      order: dates === "auto" ? guess.order : dates === "text" ? null : dates,
    };
    return rows.map((table) => toValues(table, options));
  }, [rows, guess, numbers, dates]);
  const picks = useMemo(
    () => pickTables(rows.map((table) => table.flat().filter(Boolean).length)),
    [rows],
  );
  const input = useMemo((): SaveInput | null => {
    const tables = found.flatMap(({ key, blocks }, index) =>
      (ticked[key] ?? picks[index])
        ? {
            name: `Table ${index + 1} (page ${blocks[0].page + 1})`,
            values: values[index],
          }
        : [],
    );
    return tables.length ? { tables, format, base: stem(pdf.name) } : null;
  }, [found, ticked, picks, values, format, pdf.name]);

  const largest = rows.reduce(
    (best, table, index) =>
      table.length > (rows[best]?.length ?? 0) ? index : best,
    0,
  );
  const at = Math.max(
    0,
    shown === undefined ? largest : found.findIndex(({ key }) => key === shown),
  );
  const current = found[at];
  const sheet = values[at] ?? [];
  const width = Math.max(0, ...sheet.map((row) => row.length));
  const totals = useMemo(() => countValues(values[at] ?? []), [values, at]);
  const grid = useMemo(
    () => (values[at] ?? []).map((row) => row.map(displayText)),
    [values, at],
  );
  const turned = choice.pages.filter((page) => isTurned(pages[page]));
  const isEmpty = choice.pages.every((page) => !pages[page].layers.length);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
        <PagesField choice={choice} count={count} />
        <div className={cn(count > 1 && "sm:pt-7")}>
          <SegmentedControl
            label="What to take"
            options={MODES}
            value={mode}
            onChange={(next) => {
              setMode(next);
              setShown(undefined);
            }}
          />
        </div>
      </div>

      {turned.length > 0 && (
        <p className="flex items-start gap-1.5 text-sm text-warning">
          <TriangleAlert
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>
            The text on {turned.length === 1 ? "page" : "pages"}{" "}
            {writeRanges(turned)} runs sideways. Turn it with{" "}
            <Link href="/tools/rotate-pdf" className="font-medium underline">
              Rotate PDF
            </Link>{" "}
            and open the new file here.
          </span>
        </p>
      )}
      {!choice.error && !found.length && !turned.length && (
        <StatusLine
          error={
            isEmpty
              ? "There is no text on these pages. They are probably scans, which are pictures of a table, so there is nothing to read. OCR PDF can add text to them first."
              : "No table was found on these pages. Try Whole pages, and set the column lines yourself."
          }
        />
      )}

      {current && (
        <>
          <OptionBar>
            <InlineSelect
              label="Long entries"
              value={wrap}
              options={WRAPS}
              onChange={setWrap}
            />
            <InlineSelect
              label="Numbers"
              value={numbers}
              options={[
                {
                  value: "auto",
                  label: `Detect (${guess.decimal === "." ? "1,234.56" : "1.234,56"})`,
                },
                { value: ".", label: "1,234.56" },
                { value: ",", label: "1.234,56" },
                { value: "text", label: "Leave as text" },
              ]}
              onChange={setNumbers}
            />
            <InlineSelect
              label="Dates"
              value={dates}
              options={[
                {
                  value: "auto",
                  label: `Detect (${guess.order === "dmy" ? "day first" : "month first"})`,
                },
                { value: "dmy", label: "Day first" },
                { value: "mdy", label: "Month first" },
                { value: "text", label: "Leave as text" },
              ]}
              onChange={setDates}
            />
          </OptionBar>

          {found.length > 1 && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium">
                {pluralize(found.length, "table")} found. Tick the ones to save.
              </legend>
              <ul className="grid max-h-60 gap-1.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                {found.map(({ key, blocks }, index) => {
                  const name = `Table ${index + 1}`;
                  const numbersOfPages = writeRanges(
                    blocks.map(({ page }) => page),
                  );
                  return (
                    <li
                      key={key}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg border px-3",
                        index === at
                          ? "border-accent bg-accent-soft"
                          : "border-border",
                      )}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Save ${name}`}
                        className="size-4 shrink-0 accent-accent"
                        checked={ticked[key] ?? picks[index]}
                        onChange={(event) => {
                          const { checked } = event.target;
                          setTicked((now) => ({ ...now, [key]: checked }));
                        }}
                      />
                      <button
                        type="button"
                        aria-pressed={index === at}
                        onClick={() => setShown(key)}
                        className="min-w-0 flex-1 cursor-pointer truncate py-2 text-left text-sm"
                      >
                        <span className="font-medium">{name}</span>{" "}
                        <span className="text-muted">
                          {blocks.length > 1 ? "pages" : "page"}{" "}
                          {numbersOfPages} ·{" "}
                          {pluralize(rows[index].length, "row")}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="min-w-0 space-y-2">
              <h3 className="font-sans text-sm font-medium">
                Columns{" "}
                <span className="font-normal text-muted">
                  Drag a line if two columns ran together.
                </span>
              </h3>
              <ColumnEditor
                key={current.key}
                pdf={pdf}
                blocks={current.blocks}
                cuts={moved[current.key] ?? current.cuts}
                isChanged={Boolean(moved[current.key])}
                onChange={(cuts) =>
                  setMoved((now) => ({ ...now, [current.key]: cuts }))
                }
                onReset={() =>
                  setMoved((now) =>
                    Object.fromEntries(
                      Object.entries(now).filter(
                        ([key]) => key !== current.key,
                      ),
                    ),
                  )
                }
              />
            </section>
            <section className="min-w-0 space-y-2">
              <h3 className="text-sm font-medium">
                Result{" "}
                <span className="font-normal text-muted">
                  {pluralize(sheet.length, "row")}, {pluralize(width, "column")}
                  {totals.numbers > 0 &&
                    `, ${formatCount(totals.numbers)} numbers`}
                  {totals.dates > 0 && `, ${formatCount(totals.dates)} dates`}
                </span>
              </h3>
              <DataGrid
                caption={`Table ${at + 1}`}
                headers={Array.from({ length: width }, (_, column) =>
                  columnName(column),
                )}
                rows={grid}
                height={680}
              />
            </section>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              label="Save as"
              options={FORMATS}
              value={format}
              onChange={setFormat}
            />
          </div>
          <TaskBar
            task={saveTables}
            input={input}
            label={
              input && input.tables.length > 1
                ? `Save ${input.tables.length} tables`
                : "Save table"
            }
            busyLabel="Writing the file"
            hint={!input && "Tick at least one table."}
            zipName={`${stem(pdf.name)}-tables.zip`}
          />
        </>
      )}
    </div>
  );
};

/** Reads all pages with their drawn lines, which often frame a table. */
const readFile: Task<{ pdf: OpenPdf }, PageText[]> = ({ pdf }, options) =>
  readPages(pdf, { rules: true }, options);

/** Reads the opened file as soon as it is there. */
const TableReader = ({ pdf }: { pdf: OpenPdf }) => {
  const input = useMemo(() => ({ pdf }), [pdf]);
  return (
    <AutoTask task={readFile} input={input} label="Looking for tables">
      {(pages) => <Tables pdf={pdf} pages={pages} />}
    </AutoTask>
  );
};

/** PDF to Excel: finds the tables in a PDF and saves them as a spreadsheet. */
const PdfToExcel = () => (
  <SinglePdf
    title="Drop the PDF with the table"
    sample="statement"
    warn={false}
  >
    {(pdf) => <TableReader key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfToExcel;
