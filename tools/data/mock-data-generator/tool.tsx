"use client";

import {
  useDeferredValue,
  useMemo,
  useState,
  type ChangeEvent,
  type ComponentProps,
} from "react";
import { ArrowDown, ArrowUp, Dices, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";

import { InlineSelect, OptionBar } from "../_table/controls";
import { writeCsv } from "../_table/csv";
import { DataGrid } from "../_table/data-grid";
import { formatCount } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { csvToSql, type Dialect } from "../csv-to-sql/logic";
import {
  FIELD_TYPES,
  fieldDefaults,
  generateRows,
  MAX_ROWS,
  presetFields,
  toJsonRecords,
  toTextRows,
  type Field,
  type FieldType,
  type Locale,
  type Preset,
} from "./logic";

type Format = "csv" | "json" | "jsonl" | "sql";

const LOCALES = [
  { value: "in", label: "India" },
  { value: "us", label: "United States" },
  { value: "uk", label: "United Kingdom" },
] as const satisfies readonly { value: Locale; label: string }[];

const PRESETS: { value: Preset; label: string; india?: boolean }[] = [
  { value: "customers", label: "Customers" },
  { value: "orders", label: "Orders" },
  { value: "employees", label: "Employees" },
  { value: "gst-invoices", label: "GST invoices", india: true },
];

const DIALECTS = [
  { value: "mysql", label: "MySQL" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "sqlite", label: "SQLite" },
  { value: "sqlserver", label: "SQL Server" },
] as const satisfies readonly { value: Dialect; label: string }[];

const FORMAT_FILES: Record<Format, { extension: string; mime: string }> = {
  csv: { extension: "csv", mime: "text/csv" },
  json: { extension: "json", mime: "application/json" },
  jsonl: { extension: "jsonl", mime: "application/x-ndjson" },
  sql: { extension: "sql", mime: "application/sql" },
};

const GROUPS = [...new Set(FIELD_TYPES.map((type) => type.group))];
const PREVIEW_ROWS = 100;

/** Gives preset fields ids so they can be edited and reordered. */
const withIds = (fields: Omit<Field, "id">[]): Field[] =>
  fields.map((field, id) => ({ ...field, id }));

/** A fresh random seed from the browser's secure generator. */
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;

/** Reads a number input, keeping undefined for an empty box. */
const numberOrUndefined = (text: string) =>
  text.trim() === "" || Number.isNaN(Number(text)) ? undefined : Number(text);

/** Small labelled input for a field's options. */
const OptionInput = ({
  label,
  ...props
}: { label: string } & ComponentProps<typeof Input>) => (
  <label className="flex items-center gap-1.5 text-xs">
    <span className="text-muted">{label}</span>
    <Input {...props} className={`h-8 text-sm ${props.className ?? "w-24"}`} />
  </label>
);

/** The options that apply to one field's type, plus its empty-cell rate. */
const FieldOptions = ({
  field,
  onChange,
}: {
  field: Field;
  onChange: (change: Partial<Field>) => void;
}) => {
  /** Binds a numeric option to an input. */
  const numeric = (key: "min" | "max" | "decimals" | "blank") => ({
    type: "number",
    inputMode: "decimal" as const,
    value: field[key] ?? "",
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      onChange({ [key]: numberOrUndefined(event.target.value) }),
  });
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {(field.type === "integer" || field.type === "decimal") && (
        <>
          <OptionInput label="Min" {...numeric("min")} />
          <OptionInput label="Max" {...numeric("max")} />
          {field.type === "decimal" && (
            <OptionInput
              label="Decimals"
              {...numeric("decimals")}
              min={0}
              max={6}
              className="w-16"
            />
          )}
        </>
      )}
      {(field.type === "date" || field.type === "datetime") && (
        <>
          <OptionInput
            label="From"
            type="date"
            value={field.from ?? ""}
            onChange={(event) => onChange({ from: event.target.value })}
            className="w-40"
          />
          <OptionInput
            label="To"
            type="date"
            value={field.to ?? ""}
            onChange={(event) => onChange({ to: event.target.value })}
            className="w-40"
          />
        </>
      )}
      {field.type === "pick" && (
        <OptionInput
          label="Choices"
          value={field.values ?? ""}
          onChange={(event) => onChange({ values: event.target.value })}
          placeholder="Comma-separated"
          className="w-64"
        />
      )}
      {field.type === "sequence" && (
        <>
          <OptionInput
            label="Prefix"
            value={field.text ?? ""}
            onChange={(event) => onChange({ text: event.target.value })}
            className="w-28"
          />
          <OptionInput label="Start at" {...numeric("min")} />
        </>
      )}
      {field.type === "pattern" && (
        <OptionInput
          label="Pattern"
          value={field.text ?? ""}
          onChange={(event) => onChange({ text: event.target.value })}
          title="# is a digit, ? a capital letter, * a letter or digit; put \ before one to keep it as it is"
          className="w-40 font-mono"
        />
      )}
      <OptionInput
        label="Empty %"
        {...numeric("blank")}
        min={0}
        max={100}
        className="w-16"
      />
    </div>
  );
};

/** Mock data generator: builds realistic test rows from a list of fields and exports them as CSV, JSON or SQL. */
const MockDataGenerator = () => {
  const [locale, setLocale] = useState<Locale>("in");
  const [preset, setPreset] = useState<Preset | null>("customers");
  const [fields, setFields] = useState<Field[]>(() =>
    withIds(presetFields("customers", "in")),
  );
  const [rowText, setRowText] = useState("100");
  const [seed, setSeed] = useState(20261222);
  const [format, setFormat] = useState<Format>("csv");
  const [dialect, setDialect] = useState<Dialect>("mysql");
  const [tableName, setTableName] = useState("");

  const rowCount = Math.max(
    0,
    Math.min(MAX_ROWS, Math.floor(Number(rowText) || 0)),
  );
  const config = useMemo(
    () => ({ fields, rows: rowCount, locale, seed }),
    [fields, rowCount, locale, seed],
  );
  const deferred = useDeferredValue(config);
  const rows = useMemo(
    () =>
      deferred.fields.length ? generateRows(deferred.fields, deferred) : null,
    [deferred],
  );
  const textRows = useMemo(() => rows && toTextRows(rows), [rows]);
  const name = preset ?? "mock-data";
  const table = tableName.trim() || name.replace(/-/g, "_");

  const output = useMemo(() => {
    if (!rows || !textRows || rows.length < 2) return "";
    if (format === "csv") return writeCsv(textRows);
    if (format === "json") return JSON.stringify(toJsonRecords(rows), null, 2);
    if (format === "jsonl")
      return toJsonRecords(rows)
        .map((record) => JSON.stringify(record))
        .join("\n");
    return (
      csvToSql(writeCsv(textRows), {
        dialect,
        table,
        hasHeader: true,
        createTable: true,
        dropTable: false,
        batch: 500,
        emptyAsNull: true,
        detectTypes: true,
      })?.output ?? ""
    );
  }, [rows, textRows, format, dialect, table]);

  /** Replaces the field list with a preset for a locale. */
  const applyPreset = (next: Preset, nextLocale: Locale) => {
    setPreset(next);
    setFields(withIds(presetFields(next, nextLocale)));
  };
  /** Switches locale, refreshing an untouched preset so its ranges and names suit the country. */
  const changeLocale = (next: Locale) => {
    setLocale(next);
    if (preset)
      applyPreset(
        preset === "gst-invoices" && next !== "in" ? "customers" : preset,
        next,
      );
  };
  /** Edits one field; the list no longer matches a preset after this. */
  const updateField = (id: number, change: Partial<Field>) => {
    setPreset(null);
    setFields((current) =>
      current.map((field) =>
        field.id === id ? { ...field, ...change } : field,
      ),
    );
  };
  /** Moves a field up or down the list. */
  const moveField = (index: number, step: -1 | 1) => {
    setPreset(null);
    setFields((current) => {
      const next = [...current];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });
  };
  /** Adds a field at the end. */
  const addField = () => {
    setPreset(null);
    setFields((current) => [
      ...current,
      {
        id: Math.max(-1, ...current.map((field) => field.id)) + 1,
        name: `field_${current.length + 1}`,
        type: "words",
        blank: 0,
      },
    ]);
  };

  const hasIndianPhone =
    locale === "in" && fields.some((field) => field.type === "phone");

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Country"
          value={locale}
          options={LOCALES}
          onChange={changeLocale}
        />
        <InlineSelect
          label="Start from"
          value={preset ?? "custom"}
          options={[
            ...PRESETS.filter((entry) => !entry.india || locale === "in"),
            ...(preset
              ? []
              : [{ value: "custom" as const, label: "Your fields" }]),
          ]}
          onChange={(value) => value !== "custom" && applyPreset(value, locale)}
        />
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">Rows</span>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_ROWS}
            value={rowText}
            onChange={(event) => setRowText(event.target.value)}
            className="h-9 w-24"
          />
        </label>
        <div className="flex items-center gap-2 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-muted">Seed</span>
            <Input
              type="number"
              inputMode="numeric"
              value={seed}
              onChange={(event) =>
                setSeed(Math.abs(Math.floor(Number(event.target.value) || 0)))
              }
              className="h-9 w-28"
            />
          </label>
          <Button variant="ghost" size="sm" onClick={() => setSeed(newSeed())}>
            <Dices aria-hidden="true" />
            New seed
          </Button>
        </div>
      </OptionBar>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Columns</legend>
        <ol className="space-y-2">
          {fields.map((field, index) => (
            <li
              key={field.id}
              className="space-y-2 rounded-lg border border-border p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  aria-label={`Column ${index + 1} name`}
                  value={field.name}
                  onChange={(event) =>
                    updateField(field.id, { name: event.target.value })
                  }
                  className="h-9 min-w-0 flex-1 basis-36 font-mono text-sm"
                />
                <Select
                  aria-label={`Column ${index + 1} type`}
                  value={field.type}
                  onChange={(event) => {
                    const type = event.target.value as FieldType;
                    updateField(field.id, { type, ...fieldDefaults(type) });
                  }}
                  className="min-w-0 flex-1 basis-40"
                >
                  {GROUPS.map((group) => (
                    <optgroup key={group} label={group}>
                      {FIELD_TYPES.filter((type) => type.group === group).map(
                        (type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ),
                      )}
                    </optgroup>
                  ))}
                </Select>
                <div className="ml-auto flex">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${field.name} up`}
                    disabled={index === 0}
                    onClick={() => moveField(index, -1)}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${field.name} down`}
                    disabled={index === fields.length - 1}
                    onClick={() => moveField(index, 1)}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${field.name}`}
                    onClick={() => {
                      setPreset(null);
                      setFields((current) =>
                        current.filter((item) => item.id !== field.id),
                      );
                    }}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <FieldOptions
                field={field}
                onChange={(change) => updateField(field.id, change)}
              />
            </li>
          ))}
        </ol>
        <Button variant="secondary" size="sm" onClick={addField}>
          <Plus aria-hidden="true" />
          Add column
        </Button>
      </fieldset>

      <div className="space-y-1 rounded-lg border border-border bg-surface-muted px-4 py-3 text-sm text-muted">
        <p>
          Everything here is random test data. PANs and GSTINs follow the
          official format and check digit, emails use the reserved example.com
          domains, and US and UK phone numbers come from ranges set aside for
          fiction, but any match with a real person or business is chance.
          Don&apos;t use generated values as real records.
        </p>
        {hasIndianPhone && (
          <p className="text-warning">
            India has no reserved range for fictional mobile numbers, so a
            generated number may belong to someone. Don&apos;t call or message
            them.
          </p>
        )}
      </div>

      {textRows && textRows.length > 1 && (
        <DataGrid
          headers={textRows[0]}
          rows={textRows.slice(1, PREVIEW_ROWS + 1)}
          height={320}
          caption={
            textRows.length - 1 > PREVIEW_ROWS
              ? `Preview of the first ${PREVIEW_ROWS} of ${formatCount(textRows.length - 1)} rows`
              : `${formatCount(textRows.length - 1)} rows`
          }
        />
      )}

      <OutputPanel
        id="mock-output"
        label="Generated data"
        value={output}
        filename={`${name}.${FORMAT_FILES[format].extension}`}
        mime={FORMAT_FILES[format].mime}
        placeholder="Add a column and choose how many rows to generate"
        controls={
          <>
            <SegmentedControl
              label="Format"
              value={format}
              options={[
                { value: "csv", label: "CSV" },
                { value: "json", label: "JSON" },
                { value: "jsonl", label: "JSON Lines" },
                { value: "sql", label: "SQL" },
              ]}
              onChange={setFormat}
            />
            {format === "sql" && (
              <>
                <InlineSelect
                  label="Database"
                  value={dialect}
                  options={DIALECTS}
                  onChange={setDialect}
                />
                <label className="flex items-center gap-2 text-sm">
                  <span className="text-muted">Table</span>
                  <Input
                    value={tableName}
                    onChange={(event) => setTableName(event.target.value)}
                    placeholder={table}
                    className="h-9 w-36"
                  />
                </label>
              </>
            )}
          </>
        }
      />
    </div>
  );
};

export default MockDataGenerator;
