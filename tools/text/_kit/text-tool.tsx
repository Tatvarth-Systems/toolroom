"use client";

import type { ReactNode } from "react";

import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { DataInput, type DataSource } from "@/tools/data/_table/data-input";

import { ProseInput } from "./prose-input";
import { TextOutput } from "./text-output";

type TextToolProps = {
  source: DataSource;
  /** The controls above the two boxes; leave out for none. */
  options?: ReactNode;
  /** Shows lists in a monospaced box that keeps one item per line, instead of a writing box. */
  list?: boolean;
  input: { label: string; placeholder: string; sample?: string };
  output: {
    label: string;
    value: string;
    placeholder: string;
    filename: string;
    mono?: boolean;
    /** Extra buttons beside the result's label, such as Shuffle again. */
    controls?: ReactNode;
  };
  /** A sentence saying what changed, such as "12 extra spaces removed". */
  summary?: string;
  error?: string;
  children?: ReactNode;
};

/** Layout for tools that turn one text or list into another: options, input and result side by side, and a summary. */
export const TextTool = ({
  source,
  options,
  list = false,
  input,
  output,
  summary,
  error,
  children,
}: TextToolProps) => (
  <div className="space-y-4">
    {options && <OptionBar>{options}</OptionBar>}
    <div className="grid gap-4 lg:grid-cols-2">
      {list ? (
        <DataInput
          source={source}
          accept="text/*,.txt,.csv,.tsv,.md,.log"
          {...input}
        />
      ) : (
        <ProseInput source={source} {...input} />
      )}
      <TextOutput
        mono={list}
        {...output}
        onUse={() => source.setText(output.value)}
      />
    </div>
    <StatusLine error={error} success={source.text ? summary : undefined} />
    {children}
  </div>
);
