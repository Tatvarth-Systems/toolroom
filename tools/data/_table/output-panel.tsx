"use client";

import { useMemo, type ReactNode } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/textarea";
import { downloadText } from "@/lib/download";

import { byteSize, formatBytes, formatCount } from "./format";

/** Output longer than this is shown cut short; Copy and Download still use all of it. */
const PREVIEW_LIMIT = 200_000;

type OutputPanelProps = {
  id: string;
  label: string;
  value: string;
  filename: string;
  /** MIME type of the downloaded file, e.g. "application/json". */
  mime: string;
  placeholder: string;
  /** Extra controls shown beside the label, such as output options. */
  controls?: ReactNode;
};

/** Read-only result box with its size, plus Copy and Download buttons. */
export const OutputPanel = ({
  id,
  label,
  value,
  filename,
  mime,
  placeholder,
  controls,
}: OutputPanelProps) => {
  const cut = value.length > PREVIEW_LIMIT;
  const bytes = useMemo(() => byteSize(value), [value]);
  const lines = useMemo(() => value.split("\n").length, [value]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="text-sm font-medium text-muted">
          {label}
        </label>
        {controls && (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {controls}
          </div>
        )}
      </div>
      <Textarea
        id={id}
        value={cut ? `${value.slice(0, PREVIEW_LIMIT)}\n…` : value}
        readOnly
        placeholder={placeholder}
        className="min-h-56 bg-surface-muted/50 font-mono text-[13px] leading-5 lg:min-h-72"
        spellCheck={false}
        wrap="off"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">
          {value &&
            (cut
              ? `${formatBytes(bytes)}. Showing the first ${formatCount(PREVIEW_LIMIT)} characters; Copy and Download include everything.`
              : `${formatBytes(bytes)} · ${formatCount(lines)} lines`)}
        </p>
        <div className="flex gap-2">
          <CopyButton value={value} label="Copy" />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => downloadText(value, filename, mime)}
            disabled={!value}
          >
            <Download aria-hidden="true" />
            Download
          </Button>
        </div>
      </div>
    </div>
  );
};
