"use client";

import { useId, type ReactNode } from "react";
import { ArrowUpToLine, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/textarea";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";

type TextOutputProps = {
  label: string;
  value: string;
  placeholder: string;
  /** Name of the downloaded file, such as "clean.txt". */
  filename: string;
  /** Puts the result back into the input, to run another step on it. */
  onUse?: () => void;
  /** Shows the result in a monospaced font, for code and lists. */
  mono?: boolean;
  /** Extra controls shown beside the label. */
  controls?: ReactNode;
  className?: string;
};

/** Read-only result box for text tools, with Copy, Download and Use as input. */
export const TextOutput = ({
  label,
  value,
  placeholder,
  filename,
  onUse,
  mono = false,
  controls,
  className,
}: TextOutputProps) => {
  const id = useId();

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex min-h-8 flex-wrap items-center gap-2">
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
        value={value}
        readOnly
        placeholder={placeholder}
        className={cn(
          "min-h-48 bg-surface-muted/50 lg:min-h-72",
          mono ? "font-mono text-[13px] leading-5" : "text-base",
        )}
        spellCheck={false}
      />
      <div className="flex flex-wrap gap-2">
        <CopyButton value={value} label="Copy result" variant="primary" />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => downloadText(value, filename, "text/plain")}
          disabled={!value}
        >
          <Download aria-hidden="true" />
          Download
        </Button>
        {onUse && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onUse}
            disabled={!value}
            title="Put the result in the input box to change it again"
          >
            <ArrowUpToLine aria-hidden="true" />
            Use as input
          </Button>
        )}
      </div>
    </div>
  );
};
