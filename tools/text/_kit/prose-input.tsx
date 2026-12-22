"use client";

import { useId, useState, type DragEvent, type ReactNode } from "react";
import { Eraser, FolderOpen, Sparkles } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { DataSource } from "@/tools/data/_table/data-input";

type ProseInputProps = {
  source: DataSource;
  label: string;
  placeholder: string;
  sample?: string;
  /** File types the Open button offers. */
  accept?: string;
  /** Extra controls shown beside the label. */
  controls?: ReactNode;
  className?: string;
  /** Classes for the text box itself, e.g. its height. */
  boxClassName?: string;
};

/** Writing box for text tools: readable type, spell check, and Open file, Sample and Clear. Files stay on the device. */
export const ProseInput = ({
  source,
  label,
  placeholder,
  sample,
  accept = "text/*,.txt,.md,.csv,.html,.srt,.vtt",
  controls,
  className,
  boxClassName,
}: ProseInputProps) => {
  const id = useId();
  const [dragging, setDragging] = useState(false);

  /** Opens the first dropped file. */
  const drop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped) void source.loadFile(dropped);
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="text-sm font-medium text-muted">
          {label}
        </label>
        <div className="ml-auto flex flex-wrap items-center gap-1">
          {controls}
          <label
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
            )}
          >
            <FolderOpen aria-hidden="true" />
            Open file
            <input
              type="file"
              accept={accept}
              className="sr-only"
              onChange={(event) => {
                const chosen = event.target.files?.[0];
                if (chosen) void source.loadFile(chosen);
                // Lets the same file be picked again after clearing.
                event.target.value = "";
              }}
            />
          </label>
          {sample !== undefined && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => source.setText(sample)}
            >
              <Sparkles aria-hidden="true" />
              Sample
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={source.clear}
            disabled={!source.text && !source.file}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={cn(
          "relative rounded-md",
          dragging && "ring-2 ring-ring ring-offset-2 ring-offset-surface",
        )}
      >
        <Textarea
          id={id}
          value={source.text}
          onChange={(event) => source.setText(event.target.value)}
          placeholder={placeholder}
          className={cn("min-h-48 text-base lg:min-h-72", boxClassName)}
          spellCheck
        />
        {dragging && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-accent-soft/90 text-sm font-medium text-foreground">
            Drop the file to open it on this device
          </div>
        )}
      </div>

      {source.error && <p className="text-xs text-danger">{source.error}</p>}
      {source.file && !source.error && (
        <p className="text-xs text-muted">
          Opened{" "}
          <span className="font-medium text-foreground">
            {source.file.name}
          </span>{" "}
          · read as {source.file.encoding}
        </p>
      )}
    </div>
  );
};
