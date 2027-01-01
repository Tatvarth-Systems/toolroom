"use client";

import type { ClipboardEvent, ReactNode } from "react";
import { FileSpreadsheet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadText } from "@/lib/download";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataInput, type DataSource } from "@/tools/data/_table/data-input";

import { joinItems, OUTPUT_SEPARATORS, type OutputSeparator } from "./extract";
import { TextOutput } from "./text-output";

type ExtractToolProps = {
  source: DataSource;
  input: { label: string; placeholder: string; sample: string };
  options?: ReactNode;
  /** The items found, in the order to show them. */
  items: readonly string[];
  separator: OutputSeparator;
  onSeparator: (separator: OutputSeparator) => void;
  output: { label: string; placeholder: string; filename: string };
  /** Builds the CSV download, with a header row. */
  csv: () => string;
  summary?: string;
  /** When pasting from a web page or email, read its HTML so addresses behind links are found too. */
  readCopiedHtml?: boolean;
  children?: ReactNode;
};

/** Layout for tools that pull emails, links or numbers out of text: input, found items, CSV download. */
export const ExtractTool = ({
  source,
  input,
  options,
  items,
  separator,
  onSeparator,
  output,
  csv,
  summary,
  readCopiedHtml = false,
  children,
}: ExtractToolProps) => {
  /** Takes the HTML of copied web content, so link targets hidden behind text are searched too. */
  const paste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const html = event.clipboardData.getData("text/html");
    if (!html) return;
    event.preventDefault();
    // Office writes the addresses of its own file formats into the page, which aren't links.
    source.setText(
      html.replace(/\sxmlns(?::\w+)?=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, ""),
    );
  };

  return (
    <div className="space-y-4">
      {options && <OptionBar>{options}</OptionBar>}
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          accept="text/*,.txt,.csv,.tsv,.html,.htm,.eml,.json,.md,.vcf,.log,.xml"
          wrapText
          onPaste={readCopiedHtml ? paste : undefined}
          {...input}
        />
        <TextOutput
          label={output.label}
          value={joinItems(items, separator)}
          placeholder={output.placeholder}
          filename={`${output.filename}.txt`}
          mono
          controls={
            <>
              <InlineSelect
                label="Separate with"
                value={separator}
                options={OUTPUT_SEPARATORS}
                onChange={onSeparator}
              />
              <Button
                variant="ghost"
                size="sm"
                disabled={!items.length}
                onClick={() =>
                  downloadText(csv(), `${output.filename}.csv`, "text/csv")
                }
              >
                <FileSpreadsheet aria-hidden="true" />
                CSV
              </Button>
            </>
          }
        />
      </div>
      <StatusLine success={source.text ? summary : undefined} />
      {children}
    </div>
  );
};
