"use client";

import { useState, type DragEvent, type ReactNode } from "react";
import { FolderOpen, Upload } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FileDropProps = {
  /** File types the Open button offers, e.g. ".xlsx,.xls". */
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  /** Main line, e.g. "Drop an Excel file here". */
  title: string;
  /** Smaller line under it, e.g. the formats accepted. */
  hint: ReactNode;
  className?: string;
};

/** Large drop target with an Open button, for tools that take whole files rather than pasted text. Files stay on the device. */
export const FileDrop = ({
  accept,
  multiple = false,
  onFiles,
  title,
  hint,
  className,
}: FileDropProps) => {
  const [dragging, setDragging] = useState(false);

  /** Hands over the dropped files. */
  const drop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const files = [...event.dataTransfer.files];
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={drop}
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border-strong bg-surface-muted/40 px-6 py-8 text-center transition-colors",
        dragging && "border-ring bg-accent-soft",
        className,
      )}
    >
      <Upload className="size-6 text-muted" aria-hidden="true" />
      <div className="space-y-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      <label
        className={cn(
          buttonVariants({ variant: "secondary", size: "sm" }),
          "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
        )}
      >
        <FolderOpen aria-hidden="true" />
        {multiple ? "Choose files" : "Choose a file"}
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            if (files.length) onFiles(files);
            // Lets the same file be picked again later.
            event.target.value = "";
          }}
        />
      </label>
    </div>
  );
};
