"use client";

import { useId, useRef, useState } from "react";
import { FolderOpen } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/** The largest file that is opened, because its text goes into a box on the page. */
const MOST_BYTES = 10 * 1024 * 1024;

/** Loads the sheet reader in the browser only, so the server bundle never carries the Excel code. */
const loadSheetRows = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Files are opened in the browser."))
    : import("./sheet-rows");

/** A box for columns pasted from Excel, with a button that fills it from a file. */
export const SheetInput = ({
  label,
  hint,
  value,
  onChange,
  error,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (text: string) => void;
  error?: string;
}) => {
  const id = useId();
  const round = useRef(0);
  const [message, setMessage] = useState<{ text: string; isError: boolean }>();

  /** Reads a file on this device into the box. */
  const open = async (file: File) => {
    const current = ++round.current;
    if (file.size > MOST_BYTES) {
      setMessage({
        text: "This file is larger than 10 MB. Paste only the columns that are needed.",
        isError: true,
      });
      return;
    }
    try {
      const [{ openSheet }, bytes] = await Promise.all([
        loadSheetRows(),
        file.arrayBuffer(),
      ]);
      const { text, note } = openSheet(file.name, new Uint8Array(bytes));
      if (current !== round.current) return;
      setMessage(
        text
          ? note
            ? { text: note, isError: false }
            : undefined
          : { text: "This file is empty.", isError: true },
      );
      if (text) onChange(text);
    } catch {
      if (current === round.current)
        setMessage({
          text: "This file couldn't be read. Check that it is Excel or CSV.",
          isError: true,
        });
    }
  };

  return (
    <div className="space-y-2">
      <Field
        id={id}
        label={label}
        hint={hint}
        error={message?.isError ? message.text : error}
      >
        <Textarea
          id={id}
          value={value}
          onChange={(event) => {
            round.current += 1;
            setMessage(undefined);
            onChange(event.target.value);
          }}
          rows={9}
          spellCheck={false}
          aria-invalid={Boolean(message?.isError || error)}
          aria-describedby={`${id}-message`}
          className="min-h-0 font-mono text-[13px] whitespace-pre"
        />
      </Field>
      {message && !message.isError && (
        <p className="text-xs text-muted">{message.text}</p>
      )}
      <label
        className={cn(
          buttonVariants({ variant: "secondary", size: "sm" }),
          "cursor-pointer focus-within:ring-2 focus-within:ring-ring",
        )}
      >
        <FolderOpen aria-hidden="true" />
        Open Excel or CSV
        <input
          type="file"
          accept=".xlsx,.xls,.xlsm,.ods,.csv,.tsv,.txt"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void open(file);
            event.target.value = "";
          }}
        />
      </label>
    </div>
  );
};
