"use client";

import { useMemo, useState } from "react";

import { parseCsv } from "@/tools/data/_table/csv";

import { findLayout, type FieldSpec, type Layout, type Sheet } from "./columns";
import { readSheets } from "./read-sheets";

export type LaidOut = { sheet: Sheet; layout: Layout };

/** Which sheets a tool reads by itself; everything else is left to the visitor. */
export type SheetChooser = (sheets: readonly Sheet[]) => Sheet[];

/** Picks the sheet where most fields are found, the longer one when two are equal. */
const bestSheet = (
  sheets: readonly Sheet[],
  fields: readonly FieldSpec[],
): Sheet[] =>
  sheets
    .map((sheet) => ({
      sheet,
      found: Object.keys(findLayout(sheet, fields).columns).length,
    }))
    .toSorted(
      (a, b) => b.found - a.found || b.sheet.rows.length - a.sheet.rows.length,
    )
    .slice(0, 1)
    .map(({ sheet }) => sheet);

/** Keeps one of the two lists of a matching tool: its file, the sheet in use and the columns. */
export const useSide = (
  fields: readonly FieldSpec[],
  {
    choose,
    readJson,
  }: { choose?: SheetChooser; readJson?: (text: string) => Sheet[] } = {},
) => {
  const [name, setName] = useState("");
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [picked, setPicked] = useState("");
  const [changes, setChanges] = useState<Record<string, number>>({});
  const [error, setError] = useState("");

  /** Shows new sheets and forgets the choices made for the old ones. */
  const accept = (next: Sheet[], from: string) => {
    if (!next.some(({ rows }) => rows.length > 0)) {
      setError("There are no rows in this file.");
      return;
    }
    setName(from);
    setSheets(next);
    setPicked("");
    setChanges({});
    setError("");
  };

  /** Reads a chosen file. */
  const open = async (file: File) => {
    try {
      accept(await readSheets(file, readJson), file.name);
    } catch {
      setError(
        `${file.name} couldn't be read. Save it again as Excel or CSV and try once more.`,
      );
    }
  };

  /** Reads rows pasted from a spreadsheet, or a sample. */
  const paste = (text: string, from = "Pasted rows") =>
    accept([{ name: from, rows: parseCsv(text).rows }], from);

  const automatic = useMemo(
    () => (sheets.length ? (choose?.(sheets) ?? []) : []),
    [sheets, choose],
  );
  const used = useMemo((): LaidOut[] => {
    const chosen = sheets.filter((sheet) => sheet.name === picked);
    const list = chosen.length
      ? chosen
      : automatic.length
        ? automatic
        : bestSheet(sheets, fields);
    return list.map((sheet, index) => {
      const layout = findLayout(sheet, fields);
      // Changes are made on the first sheet; a second one, such as credit notes, keeps its own guess.
      return {
        sheet,
        layout: index
          ? layout
          : { ...layout, columns: { ...layout.columns, ...changes } },
      };
    });
  }, [sheets, picked, automatic, changes, fields]);

  return {
    fields,
    name,
    sheets,
    used,
    error,
    open,
    paste,
    /** Name of the sheet picked by hand, or blank when the tool chose. */
    picked,
    pick: (sheet: string) => {
      setPicked(sheet);
      setChanges({});
    },
    /** Uses another column for a field; -1 leaves the field out. */
    setColumn: (id: string, column: number) =>
      setChanges((current) => ({ ...current, [id]: column })),
    clear: () => {
      setSheets([]);
      setName("");
      setError("");
    },
  };
};

export type Side = ReturnType<typeof useSide>;
