"use client";

import type { ReactNode } from "react";

import { errorText, OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DataInput, type DataSource } from "@/tools/data/_table/data-input";
import { renameExtension } from "@/tools/data/_table/format";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import type { JsonError } from "../json-formatter/logic";

type CodeToolProps = {
  source: DataSource;
  /** The controls above the two boxes. */
  options: ReactNode;
  input: { label: string; accept: string; placeholder: string; sample: string };
  output: {
    label: string;
    value: string;
    /** Extension of the downloaded file, such as "sql". */
    extension: string;
    mime: string;
    placeholder: string;
    /** File name to use when the input wasn't a file, without its extension. */
    name?: string;
  };
  error?: JsonError;
  success?: string;
  /** Sentences about anything that was changed or left out. */
  notes?: readonly string[];
  children?: ReactNode;
};

/** Layout for tools that turn one piece of code into another: options, input, output and a status line. */
export const CodeTool = ({
  source,
  options,
  input,
  output,
  error,
  success,
  notes = [],
  children,
}: CodeToolProps) => (
  <div className="space-y-4">
    <OptionBar>{options}</OptionBar>
    <div className="grid gap-4 lg:grid-cols-2">
      <DataInput source={source} {...input} />
      <OutputPanel
        id="code-output"
        label={output.label}
        value={output.value}
        filename={renameExtension(
          source.file?.name,
          output.extension,
          output.name,
        )}
        mime={output.mime}
        placeholder={output.placeholder}
      />
    </div>
    <StatusLine error={error && errorText(error)} success={success} />
    {notes.length > 0 && (
      <ul className="space-y-1 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    )}
    {children}
  </div>
);
