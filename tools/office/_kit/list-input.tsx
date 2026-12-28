"use client";

import { useRef, useState } from "react";
import { FolderOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { writeCsv } from "@/tools/data/_table/csv";

import { toList } from "./merge";

/** Reads the first sheet of a file; the code for Excel is only fetched when a file is opened. */
const readFirst = async (file: File): Promise<string> => {
  const { readSheets } = await import("@/tools/business/_match/read-sheets");
  const { columns, rows } = toList((await readSheets(file))[0]?.rows ?? []);
  if (!rows.length) throw new Error("Empty");
  return writeCsv([columns, ...rows], { delimiter: "\t" });
};

/** Lets the visitor paste a list or open it from Excel. The text box holds the list in both cases. */
export const ListInput = ({
  label,
  hint,
  value,
  onChange,
  rows = 8,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  /** Opens a file and shows its rows. */
  const open = async (file: File) => {
    try {
      onChange(await readFirst(file));
      setError("");
    } catch {
      setError(
        `No rows could be read from ${file.name}. Save it as Excel or CSV with one row for each person.`,
      );
    }
  };
  return (
    <div className="space-y-2">
      <TextField
        label={label}
        hint={hint}
        error={error}
        rows={rows}
        spellCheck={false}
        value={value}
        onChange={(next) => {
          setError("");
          onChange(next);
        }}
      />
      <Button
        variant="secondary"
        size="sm"
        onClick={() => input.current?.click()}
      >
        <FolderOpen aria-hidden="true" />
        Open Excel or CSV
      </Button>
      <input
        ref={input}
        type="file"
        accept=".xlsx,.xls,.ods,.csv,.tsv"
        className="hidden"
        aria-label="Open a list"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void open(file);
        }}
      />
    </div>
  );
};
