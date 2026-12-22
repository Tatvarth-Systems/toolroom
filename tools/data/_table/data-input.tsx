"use client";

import {
  useCallback,
  useId,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import { Eraser, FileText, FolderOpen, Sparkles, X } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { readFileText } from "./decode";
import { formatBytes, formatCount } from "./format";

/** Text longer than this is kept out of the text box, which would make typing slow. */
export const LARGE_TEXT = 1_000_000;

export type LoadedFile = { name: string; size: number; encoding: string };

export type DataSource = {
  text: string;
  file: LoadedFile | null;
  error: string;
  setText: (text: string) => void;
  loadFile: (file: File) => Promise<void>;
  clear: () => void;
};

/** Keeps the text a data tool works on, whether it was typed, pasted or read from a file. */
export const useDataSource = (): DataSource => {
  const [text, setTextState] = useState("");
  const [file, setFile] = useState<LoadedFile | null>(null);
  const [error, setError] = useState("");

  /** Replaces the text with something typed or pasted, forgetting any file. */
  const setText = useCallback((next: string) => {
    setTextState(next);
    setFile(null);
    setError("");
  }, []);

  /** Reads a chosen or dropped file on this device. */
  const loadFile = useCallback(async (chosen: File) => {
    try {
      const decoded = await readFileText(chosen);
      setTextState(decoded.text);
      setFile({
        name: chosen.name,
        size: chosen.size,
        encoding: decoded.encoding,
      });
      setError("");
    } catch {
      setError(
        `${chosen.name} couldn't be read. Try saving it again as plain text.`,
      );
    }
  }, []);

  /** Empties the input. */
  const clear = useCallback(() => {
    setTextState("");
    setFile(null);
    setError("");
  }, []);

  return { text, file, error, setText, loadFile, clear };
};

type DataInputProps = {
  source: DataSource;
  label: string;
  /** File types the Open button offers, e.g. ".csv,.tsv,.txt". */
  accept: string;
  placeholder: string;
  sample?: string;
  /** Extra controls shown beside the label, such as a separator picker. */
  controls?: ReactNode;
  /** Uses a shorter box, for tools where the result matters more than the input. */
  compact?: boolean;
  /** Wraps long lines, for input such as a token that is one long line. */
  wrapText?: boolean;
  /** Lets a tool take over pasting, e.g. to read the HTML version of copied content. */
  onPaste?: (event: ClipboardEvent<HTMLTextAreaElement>) => void;
  className?: string;
};

/** Input box for a data tool: paste or type, drop a file anywhere on it, or open one. Files never leave the device. */
export const DataInput = ({
  source,
  label,
  accept,
  placeholder,
  sample,
  controls,
  compact = false,
  wrapText = false,
  onPaste,
  className,
}: DataInputProps) => {
  const id = useId();
  const [dragging, setDragging] = useState(false);
  const large = source.text.length > LARGE_TEXT;

  /** Loads the first dropped file. */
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
        {large ? (
          <div
            id={id}
            className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-md border border-border bg-surface-muted/50 p-6 text-center text-sm"
          >
            <FileText className="size-6 text-muted" aria-hidden="true" />
            <p className="font-medium">
              {source.file?.name ?? "Pasted text"} is loaded (
              {source.file
                ? formatBytes(source.file.size)
                : `${formatCount(source.text.length)} characters`}
              ).
            </p>
            <p className="max-w-md text-muted">
              It is too large to edit comfortably here, so it isn&apos;t shown.
              Everything below still uses the whole file.
            </p>
          </div>
        ) : (
          <Textarea
            id={id}
            value={source.text}
            onChange={(event) => source.setText(event.target.value)}
            onPaste={onPaste}
            placeholder={placeholder}
            className={cn(
              "font-mono text-[13px] leading-5",
              compact ? "min-h-32" : "min-h-56 lg:min-h-72",
              wrapText && "break-all",
            )}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap={wrapText ? "soft" : "off"}
          />
        )}
        {dragging && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-accent-soft/90 text-sm font-medium text-foreground">
            Drop the file to open it on this device
          </div>
        )}
      </div>

      {(source.file || source.error) && (
        <p
          className={cn(
            "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs",
            source.error ? "text-danger" : "text-muted",
          )}
        >
          {source.error || (
            <>
              <FileText className="size-3.5" aria-hidden="true" />
              <span className="font-medium text-foreground">
                {source.file?.name}
              </span>
              <span>
                {formatBytes(source.file?.size ?? 0)} · read as{" "}
                {source.file?.encoding}
              </span>
              <button
                type="button"
                onClick={source.clear}
                className="inline-flex cursor-pointer items-center gap-0.5 hover:text-foreground"
              >
                <X className="size-3" aria-hidden="true" />
                Remove
              </button>
            </>
          )}
        </p>
      )}
    </div>
  );
};
