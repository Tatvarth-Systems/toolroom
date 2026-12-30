"use client";

import { useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";

export type Row<T> = T & { id: number };

/**
 * Keeps a list of entries the visitor can add to, change and remove, each with a steady id. Until the
 * first change it shows the example, which may still change to suit the visitor's region.
 */
export const useRows = <T extends object>(
  example: readonly T[],
  blank: T,
  max: number,
) => {
  const [edited, setEdited] = useState<Row<T>[]>();
  const rows = edited ?? example.map((row, id) => ({ ...row, id }));
  /** Changes the list as it stands, starting from the example. */
  const setRows = (change: (current: Row<T>[]) => Row<T>[]) =>
    setEdited((current) => change(current ?? rows));
  return {
    rows,
    full: rows.length >= max,
    /** Changes some fields of one row. */
    change: (id: number, patch: Partial<T>) =>
      setRows((current) =>
        current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
      ),
    /** Adds a row at the end, blank unless given values. */
    add: (values: Partial<T> = {}) =>
      setRows((current) =>
        current.length >= max
          ? current
          : [
              ...current,
              {
                ...blank,
                ...values,
                id: Math.max(-1, ...current.map((row) => row.id)) + 1,
              },
            ],
      ),
    /** Removes one row. */
    remove: (id: number) =>
      setRows((current) => current.filter((row) => row.id !== id)),
    /** Empties the list down to a number of blank rows. */
    clear: (count = 1) =>
      setRows((current) => {
        const next = Math.max(-1, ...current.map((row) => row.id)) + 1;
        return Array.from({ length: count }, (_, index) => ({
          ...blank,
          id: next + index,
        }));
      }),
  };
};

/** One entry of an editable list, with its fields and a remove button. */
export const RowCard = ({
  title,
  onRemove,
  children,
}: {
  title: string;
  /** Left out when the list can't get any shorter. */
  onRemove?: () => void;
  children: ReactNode;
}) => (
  <li className="rounded-card border border-border bg-surface-muted/40 p-3">
    <div className="mb-2 flex h-8 items-center justify-between gap-3">
      <p className="text-sm font-medium">{title}</p>
      {onRemove && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Remove ${title}`}
          onClick={onRemove}
        >
          <X aria-hidden="true" />
        </Button>
      )}
    </div>
    {children}
  </li>
);

/** Button that adds an entry to an editable list. */
export const AddRow = ({
  disabled,
  onClick,
  children,
}: {
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <Button variant="secondary" size="sm" disabled={disabled} onClick={onClick}>
    <Plus aria-hidden="true" />
    {children}
  </Button>
);
