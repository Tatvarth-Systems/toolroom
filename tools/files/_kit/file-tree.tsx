"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ChevronDown,
  ChevronRight,
  File as FileIcon,
  Folder,
  Search,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatBytes, formatCount } from "@/tools/data/_table/format";

import {
  buildTree,
  findRows,
  startClosed,
  treeRows,
  type TreeItem,
  type TreeRow,
} from "./tree";

const ROW_HEIGHT = 36;
const OVERSCAN = 10;
/** Files from which on a search box helps. */
const SEARCHABLE = 12;

/** Checkbox that can also show that only a part of a folder is chosen. */
const RowCheckbox = ({
  label,
  checked,
  partly,
  onChange,
}: {
  label: string;
  checked: boolean;
  partly: boolean;
  onChange: () => void;
}) => {
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (box.current) box.current.indeterminate = partly;
  }, [partly]);
  return (
    <input
      ref={box}
      type="checkbox"
      className="size-4 shrink-0 cursor-pointer accent-accent"
      aria-label={label}
      checked={checked}
      onChange={onChange}
    />
  );
};

type FileTreeProps = {
  items: readonly TreeItem[];
  label: string;
  /** Ids of the chosen items; adds checkboxes. */
  selected?: ReadonlySet<number>;
  onSelect?: (selected: ReadonlySet<number>) => void;
  /** Makes file names clickable, for example for a preview. */
  onOpen?: (id: number) => void;
  /** Buttons at the end of a row. */
  actions?: (row: TreeRow) => ReactNode;
  height?: number;
  /** For lists of folders alone: leaves out sizes and numbers of files. */
  folders?: boolean;
};

/** Files in their folders, with sizes. Draws only the rows in view, so thousands of files stay smooth. */
export const FileTree = ({
  items,
  label,
  selected,
  onSelect,
  onOpen,
  actions,
  height = 396,
  folders = false,
}: FileTreeProps) => {
  const tree = useMemo(() => buildTree(items), [items]);
  const [query, setQuery] = useState("");
  /** Folders the visitor opened or closed, by key; the others follow the start. */
  const [toggled, setToggled] = useState<ReadonlyMap<string, boolean>>(
    new Map(),
  );
  const [scrollTop, setScrollTop] = useState(0);

  const rows = useMemo(() => {
    if (query.trim()) return findRows(items, query);
    const closed = new Set(startClosed(tree, items.length));
    for (const [key, open] of toggled)
      if (open) closed.delete(key);
      else closed.add(key);
    return treeRows(tree, closed);
  }, [items, query, toggled, tree]);

  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(
    rows.length,
    Math.ceil((scrollTop + height) / ROW_HEIGHT) + OVERSCAN,
  );

  /** Chooses everything in a row, or drops it when all of it is chosen. */
  const toggle = (ids: readonly number[], all: boolean) => {
    const next = new Set(selected);
    for (const id of ids)
      if (all) next.delete(id);
      else next.add(id);
    onSelect?.(next);
  };

  return (
    <div className="space-y-2">
      {items.length >= SEARCHABLE && !folders && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-3 left-3 size-4 text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setScrollTop(0);
            }}
            placeholder="Find a file"
            aria-label="Find a file by name"
            className="pl-9"
          />
        </div>
      )}
      <div
        className="overflow-y-auto rounded-md border border-border bg-surface"
        style={{ maxHeight: height }}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        tabIndex={0}
        role="region"
        aria-label={label}
      >
        <ul
          style={{
            paddingTop: first * ROW_HEIGHT,
            paddingBottom: (rows.length - last) * ROW_HEIGHT,
          }}
        >
          {rows.slice(first, last).map((row, offset) => {
            const chosen = selected
              ? row.ids.reduce((sum, id) => sum + (selected.has(id) ? 1 : 0), 0)
              : 0;
            const all = chosen > 0 && chosen === row.ids.length;
            return (
              <li
                key={row.key}
                aria-setsize={rows.length}
                aria-posinset={first + offset + 1}
                className="flex items-center gap-2 border-b border-border px-3 text-sm last:border-b-0 hover:bg-surface-muted/60"
                style={{
                  height: ROW_HEIGHT,
                  // Deep folders stop moving right, so that names stay readable on phones.
                  paddingLeft: 12 + Math.min(row.depth, 6) * 16,
                }}
              >
                {selected && (
                  <RowCheckbox
                    label={`Choose ${row.name}`}
                    checked={all}
                    partly={chosen > 0 && !all}
                    onChange={() => toggle(row.ids, all)}
                  />
                )}
                {row.folder ? (
                  <button
                    type="button"
                    aria-expanded={row.open}
                    onClick={() =>
                      setToggled(new Map(toggled).set(row.key, !row.open))
                    }
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left font-medium"
                  >
                    {row.open ? (
                      <ChevronDown
                        className="size-4 shrink-0 text-muted"
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronRight
                        className="size-4 shrink-0 text-muted"
                        aria-hidden="true"
                      />
                    )}
                    <Folder
                      className="size-4 shrink-0 text-cyan-600 dark:text-cyan-400"
                      aria-hidden="true"
                    />
                    <span className="truncate">{row.name}</span>
                    {!folders && (
                      <span className="shrink-0 text-xs font-normal text-muted">
                        {formatCount(row.count)}
                      </span>
                    )}
                  </button>
                ) : (
                  <span className="flex min-w-0 flex-1 items-center gap-1.5">
                    <FileIcon
                      className="ml-5 size-4 shrink-0 text-muted"
                      aria-hidden="true"
                    />
                    {onOpen && row.item ? (
                      <button
                        type="button"
                        title={row.name}
                        onClick={() => onOpen(row.ids[0])}
                        className="min-w-0 cursor-pointer truncate text-left underline-offset-2 hover:underline"
                      >
                        {row.name}
                      </button>
                    ) : (
                      <span className="truncate" title={row.name}>
                        {row.name}
                      </span>
                    )}
                    {row.item?.note && (
                      <span className="shrink-0 rounded bg-warning-soft px-1.5 text-xs text-warning">
                        {row.item.note}
                      </span>
                    )}
                  </span>
                )}
                <span
                  className={cn(
                    "shrink-0 text-xs text-muted tabular-nums",
                    !actions && "min-w-16 text-right",
                  )}
                >
                  {!folders && formatBytes(row.size)}
                </span>
                {actions?.(row)}
              </li>
            );
          })}
        </ul>
        {rows.length === 0 && (
          <p className="p-6 text-center text-sm text-muted">
            {query ? "No file has this in its name." : "Nothing here."}
          </p>
        )}
      </div>
    </div>
  );
};
