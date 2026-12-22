"use client";

import type { ReactNode } from "react";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type PairRow = { key: string; value: string };

/** Editable list of names and values, such as headers or query parameters. */
export const PairRows = <T extends PairRow>({
  label,
  rows,
  onChange,
  empty,
  keyLabel = "Name",
  valueLabel = "Value",
  addLabel,
  suggestions,
  note,
}: {
  label: string;
  rows: readonly T[];
  onChange: (rows: T[]) => void;
  /** Row to add. */
  empty: T;
  keyLabel?: string;
  valueLabel?: string;
  addLabel: string;
  /** Names offered while typing. */
  suggestions?: { id: string; names: readonly string[] };
  /** Extra controls or a remark under a row. */
  note?: (row: T, index: number) => ReactNode;
}) => {
  /** Changes one row. */
  const edit = (index: number, change: Partial<PairRow>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...change } : row)));

  return (
    <div role="group" aria-label={label} className="space-y-2">
      {rows.map((row, index) => (
        <div key={index} className="space-y-1">
          <div className="flex items-center gap-2">
            <Input
              aria-label={`${keyLabel} ${index + 1}`}
              placeholder={keyLabel}
              value={row.key}
              list={suggestions?.id}
              onChange={(event) => edit(index, { key: event.target.value })}
              className="w-2/5 font-mono text-[13px] sm:w-1/3"
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
            />
            <Input
              aria-label={`${valueLabel} ${index + 1}`}
              placeholder={valueLabel}
              value={row.value}
              onChange={(event) => edit(index, { value: event.target.value })}
              className="min-w-0 flex-1 font-mono text-[13px]"
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
            />
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Remove ${row.key || `row ${index + 1}`}`}
              onClick={() => onChange(rows.filter((_, i) => i !== index))}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          {note?.(row, index)}
        </div>
      ))}
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onChange([...rows, empty])}
      >
        <Plus aria-hidden="true" />
        {addLabel}
      </Button>
      {suggestions && (
        <datalist id={suggestions.id}>
          {suggestions.names.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      )}
    </div>
  );
};
