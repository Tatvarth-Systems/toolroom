"use client";

import { useId, useState } from "react";
import { ClipboardPaste, Eraser, FileSpreadsheet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatCount } from "@/tools/data/_table/format";

import type { Side } from "./use-side";

const NONE = "-1";

/** One of the two lists: a place for the file, and its columns once it is open. */
export const SideInput = ({
  title,
  hint,
  accept = ".xlsx,.xls,.ods,.csv,.tsv,.txt",
  side,
  rowCount,
  missing,
}: {
  title: string;
  hint: string;
  accept?: string;
  side: Side;
  /** Rows the tool could use. */
  rowCount: number;
  /** What keeps the list from being read, when something does. */
  missing?: string;
}) => {
  const id = useId();
  const [pasting, setPasting] = useState(false);
  const [text, setText] = useState("");
  const first = side.used[0];

  if (!first)
    return (
      <section aria-label={title} className="space-y-3">
        <h2 className="font-sans text-base font-semibold tracking-normal">
          {title}
        </h2>
        {pasting ? (
          <div className="space-y-2">
            <label htmlFor={id} className="text-sm text-muted">
              Copy the rows in Excel, with their headings, and paste them here
            </label>
            <Textarea
              id={id}
              value={text}
              onChange={(event) => setText(event.target.value)}
              spellCheck={false}
              className="font-mono text-xs"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={!text.trim()}
                onClick={() => {
                  side.paste(text);
                  setPasting(false);
                  setText("");
                }}
              >
                Use these rows
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPasting(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            <FileDrop
              accept={accept}
              onFiles={([file]) => void side.open(file)}
              title={`Drop the file here`}
              hint={hint}
            />
            <Button variant="ghost" size="sm" onClick={() => setPasting(true)}>
              <ClipboardPaste aria-hidden="true" />
              Paste rows instead
            </Button>
          </>
        )}
        {side.error && (
          <p role="alert" className="text-sm text-danger">
            {side.error}
          </p>
        )}
      </section>
    );

  const { headers, columns } = first.layout;
  const options = [
    { value: NONE, label: "Not in this file" },
    ...headers.map((header, index) => ({
      value: String(index),
      label: header,
    })),
  ];
  return (
    <section
      aria-label={title}
      className="min-w-0 space-y-3 rounded-card border border-border bg-surface p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-sans text-base font-semibold tracking-normal">
            {title}
          </h2>
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <FileSpreadsheet className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{side.name}</span>
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={side.clear}>
          <Eraser aria-hidden="true" />
          Change
        </Button>
      </div>
      <p
        role="status"
        className={missing ? "text-sm text-danger" : "text-sm text-success"}
      >
        {missing ??
          `${formatCount(rowCount)} ${rowCount === 1 ? "entry" : "entries"} read from ${side.used.map(({ sheet }) => sheet.name).join(" and ")}`}
      </p>
      <details open={Boolean(missing)} className="text-sm">
        <summary className="cursor-pointer font-medium">
          Check the columns
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {side.sheets.length > 1 && (
            <SelectField
              label="Sheet"
              value={side.picked}
              onChange={side.pick}
              options={[
                { value: "", label: "Chosen for you" },
                ...side.sheets.map(({ name }) => ({
                  value: name,
                  label: name,
                })),
              ]}
            />
          )}
          {side.fields.map(({ id: field, label }) => (
            <SelectField
              key={field}
              label={label}
              value={String(columns[field] ?? NONE)}
              onChange={(value) => side.setColumn(field, Number(value))}
              options={options}
            />
          ))}
        </div>
      </details>
    </section>
  );
};
