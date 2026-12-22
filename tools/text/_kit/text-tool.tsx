"use client";

import type { ReactNode } from "react";

import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import type { DataSource } from "@/tools/data/_table/data-input";

import { ProseInput } from "./prose-input";
import { TextOutput } from "./text-output";

type TextToolProps = {
  source: DataSource;
  /** The controls above the two boxes; leave out for none. */
  options?: ReactNode;
  input: { label: string; placeholder: string; sample?: string };
  output: {
    label: string;
    value: string;
    placeholder: string;
    filename: string;
    mono?: boolean;
  };
  /** A sentence saying what changed, such as "12 extra spaces removed". */
  summary?: string;
  error?: string;
  children?: ReactNode;
};

/** Layout for tools that turn one text into another: options, input and result side by side, and a summary. */
export const TextTool = ({
  source,
  options,
  input,
  output,
  summary,
  error,
  children,
}: TextToolProps) => (
  <div className="space-y-4">
    {options && <OptionBar>{options}</OptionBar>}
    <div className="grid gap-4 lg:grid-cols-2">
      <ProseInput source={source} {...input} />
      <TextOutput {...output} onUse={() => source.setText(output.value)} />
    </div>
    <StatusLine error={error} success={source.text ? summary : undefined} />
    {children}
  </div>
);
