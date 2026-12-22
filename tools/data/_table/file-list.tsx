"use client";

import { useCallback, useState } from "react";
import { FileText, X } from "lucide-react";

import { readFileText } from "./decode";
import { formatBytes } from "./format";

export type TextFile = {
  id: number;
  name: string;
  size: number;
  encoding: string;
  text: string;
};

let nextId = 1;

/** Keeps a list of text files the visitor added, read on the device, in the order they were added. */
export const useTextFiles = () => {
  const [files, setFiles] = useState<TextFile[]>([]);
  const [error, setError] = useState("");

  /** Reads and appends files; ones that can't be read are named in the error. */
  const add = useCallback(async (chosen: readonly File[]) => {
    const failed: string[] = [];
    const read = await Promise.all(
      chosen.map(async (file) => {
        try {
          const decoded = await readFileText(file);
          return {
            id: nextId++,
            name: file.name,
            size: file.size,
            encoding: decoded.encoding,
            text: decoded.text,
          };
        } catch {
          failed.push(file.name);
          return null;
        }
      }),
    );
    setFiles((current) => [
      ...current,
      ...read.filter((file): file is TextFile => file !== null),
    ]);
    setError(failed.length ? `Couldn't read ${failed.join(", ")}.` : "");
  }, []);

  /** Removes one file from the list. */
  const remove = useCallback(
    (id: number) =>
      setFiles((current) => current.filter((file) => file.id !== id)),
    [],
  );

  /** Empties the list. */
  const clear = useCallback(() => {
    setFiles([]);
    setError("");
  }, []);

  return { files, error, add, remove, clear };
};

/** Lists added files as removable chips with their size and encoding. */
export const FileChips = ({
  files,
  onRemove,
}: {
  files: readonly TextFile[];
  onRemove: (id: number) => void;
}) =>
  files.length > 0 && (
    <ul className="flex flex-wrap gap-2">
      {files.map((file) => (
        <li
          key={file.id}
          className="flex max-w-full items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm"
        >
          <FileText className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <span className="truncate font-medium">{file.name}</span>
          <span className="shrink-0 text-xs text-muted">
            {formatBytes(file.size)}
          </span>
          <button
            type="button"
            onClick={() => onRemove(file.id)}
            className="cursor-pointer rounded p-0.5 text-muted hover:bg-surface-muted hover:text-foreground"
            aria-label={`Remove ${file.name}`}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
