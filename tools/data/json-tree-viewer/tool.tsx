"use client";

import {
  useDeferredValue,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronDown, ChevronRight, ChevronUp, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

import {
  errorText,
  InlineSelect,
  Notes,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { DataGrid, gridSummary } from "../_table/data-grid";
import { DataInput, useDataSource } from "../_table/data-input";
import { parseExactJson, repeatedNote, writeExact } from "../_table/exact-json";
import { formatBytes, formatCount } from "../_table/format";
import {
  jsonKind,
  pathKey,
  toJsonPath,
  toJsonPointer,
  type Segment,
} from "../_table/json-path";
import { API_RESPONSE_JSON } from "../_table/samples";
import {
  asTable,
  childrenOf,
  containersToDepth,
  jsonStats,
  searchJson,
  summarize,
  valueAt,
} from "./logic";

const PAGE = 100;
const DETAIL_LIMIT = 20_000;
const ROOT = pathKey([]);

const DEPTH_OPTIONS = [
  { value: "1", label: "Level 1" },
  { value: "2", label: "Level 2" },
  { value: "3", label: "Level 3" },
  { value: "all", label: "Everything" },
] as const;

type Depth = (typeof DEPTH_OPTIONS)[number]["value"];

type ViewState = {
  /** The parsed value this state belongs to; a new document resets it. */
  root: unknown;
  open: Set<string>;
  /** Nodes the visitor closed, which stay closed even when a search would open them. */
  closed: Set<string>;
  limits: Map<string, number>;
  selected: Segment[];
};

type TreeContext = {
  isOpen: (key: string) => boolean;
  toggle: (key: string) => void;
  limit: (key: string) => number;
  showMore: (key: string) => void;
  select: (segments: Segment[]) => void;
  selectedKey: string;
  matchKeys: Set<string>;
};

const OPEN_LIMIT = 1_000;

/** Opens containers to a depth; "Everything" stops at a size the browser can draw comfortably. */
const openToDepth = (root: unknown, depth: Depth): Set<string> =>
  containersToDepth(
    root,
    depth === "all" ? Infinity : Number(depth),
    OPEN_LIMIT,
  );

/** Colours a primitive value by its type. */
const ValueText = ({ value }: { value: unknown }) => {
  const kind = jsonKind(value);
  const className = {
    string: "text-success",
    number: "text-chart-2",
    boolean: "text-accent",
    null: "text-muted italic",
    object: "text-muted",
    array: "text-muted",
  }[kind];
  return (
    <span className={cn("break-all", className)}>{summarize(value, 200)}</span>
  );
};

/** One node of the tree with its children, drawn only while it is open. */
const TreeNode = ({
  name,
  value,
  segments,
  tree,
}: {
  name?: Segment;
  value: unknown;
  segments: Segment[];
  tree: TreeContext;
}) => {
  const key = pathKey(segments);
  const children = childrenOf(value);
  const open = children.length > 0 && tree.isOpen(key);
  const shown = tree.limit(key);
  const label = name === undefined ? "root" : String(name);

  return (
    <li>
      <div
        data-path={key}
        className={cn(
          "flex items-start gap-1 rounded px-1 py-0.5",
          tree.matchKeys.has(key) && "bg-warning-soft",
          tree.selectedKey === key && "bg-accent-soft ring-1 ring-accent",
        )}
      >
        {children.length > 0 ? (
          <button
            type="button"
            aria-expanded={open}
            aria-label={`${open ? "Collapse" : "Expand"} ${label}`}
            onClick={() => tree.toggle(key)}
            className="mt-px rounded text-muted hover:text-foreground"
          >
            {open ? (
              <ChevronDown className="size-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="size-4" aria-hidden="true" />
            )}
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}
        <button
          type="button"
          onClick={() => tree.select(segments)}
          className="min-w-0 text-left"
        >
          {name !== undefined && (
            <span
              className={
                typeof name === "number" ? "text-muted" : "font-medium"
              }
            >
              {typeof name === "number" ? name : JSON.stringify(name)}
              <span className="text-muted">: </span>
            </span>
          )}
          {(!open || !children.length) && <ValueText value={value} />}
          {open && (
            <span className="text-muted">
              {Array.isArray(value)
                ? `[${children.length}]`
                : `{${children.length}}`}
            </span>
          )}
        </button>
      </div>
      {open && (
        <ul className="ml-[0.55rem] border-l border-border pl-2">
          {children.slice(0, shown).map(([segment, child]) => (
            <TreeNode
              key={String(segment)}
              name={segment}
              value={child}
              segments={[...segments, segment]}
              tree={tree}
            />
          ))}
          {children.length > shown && (
            <li>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => tree.showMore(key)}
              >
                Show {formatCount(Math.min(PAGE, children.length - shown))} more
                of {formatCount(children.length - shown)}
              </Button>
            </li>
          )}
        </ul>
      )}
    </li>
  );
};

/** A labelled path with a copy button. */
const PathLine = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center gap-2">
    <span className="w-24 shrink-0 text-xs text-muted">{label}</span>
    <code
      className="min-w-0 flex-1 rounded bg-surface-muted px-2 py-1 font-mono text-[13px] break-all"
      title={value}
    >
      {value || "(whole document)"}
    </code>
    <CopyButton value={value} variant="ghost" />
  </div>
);

/** Column for the tree or the details, with a header row above it. */
const Panel = ({
  title,
  children,
  className,
}: {
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section className={cn("space-y-2", className)}>
    <div className="flex min-h-9 items-center text-sm font-medium text-muted">
      {title}
    </div>
    {children}
  </section>
);

/** JSON tree viewer: a collapsible, searchable tree with paths, stats and a table view for lists of records. */
const JsonTreeViewer = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const parsed = useMemo(
    () => (text.trim() ? parseExactJson(text) : null),
    [text],
  );
  const root = parsed?.ok ? parsed.value : undefined;
  const stats = useMemo(
    () => (parsed?.ok ? jsonStats(parsed.value) : null),
    [parsed],
  );

  const [state, setState] = useState<ViewState | null>(null);
  const view: ViewState =
    state && state.root === root
      ? state
      : {
          root,
          open: openToDepth(root, "2"),
          closed: new Set(),
          limits: new Map(),
          selected: [],
        };
  /** Updates the view for the current document. */
  const update = (change: Partial<ViewState>) =>
    setState({ ...view, ...change });

  const [query, setQuery] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [mode, setMode] = useState<"tree" | "table">("tree");
  const [depth, setDepth] = useState<Depth>("2");
  const deferredQuery = useDeferredValue(query.trim());
  const search = useMemo(
    () =>
      parsed?.ok && deferredQuery
        ? searchJson(parsed.value, deferredQuery, caseSensitive)
        : null,
    [parsed, deferredQuery, caseSensitive],
  );
  const matchKeys = useMemo(
    () => new Set(search?.matches.map(pathKey)),
    [search],
  );
  const treeRef = useRef<HTMLUListElement>(null);

  const selected = parsed?.ok
    ? valueAt(parsed.value, view.selected)
    : undefined;
  const selectedKey = pathKey(view.selected);
  const table = useMemo(
    () => (parsed?.ok ? (asTable(selected) ?? asTable(root)) : null),
    [parsed, selected, root],
  );
  const fullDetail = useMemo(() => writeExact(selected, 2) ?? "", [selected]);
  const detail =
    fullDetail.length > DETAIL_LIMIT
      ? `${fullDetail.slice(0, DETAIL_LIMIT)}\n…`
      : fullDetail;
  const size = useMemo(() => new TextEncoder().encode(text).length, [text]);

  /** Selects a node and scrolls it into view once it has been drawn. */
  const select = (segments: Segment[], open?: Set<string>) => {
    update({ selected: segments, ...(open && { open, closed: new Set() }) });
    requestAnimationFrame(() =>
      treeRef.current
        ?.querySelector(`[data-path="${CSS.escape(pathKey(segments))}"]`)
        ?.scrollIntoView({ block: "nearest" }),
    );
  };

  /** Moves to the next or previous search match, opening its parents. */
  const step = (direction: 1 | -1) => {
    if (!search?.matches.length) return;
    const current = search.matches.findIndex(
      (match) => pathKey(match) === selectedKey,
    );
    // With nothing selected, Previous starts from the end.
    const next =
      ((current < 0 && direction < 0 ? 0 : current) +
        direction +
        search.matches.length) %
      search.matches.length;
    select(search.matches[next], new Set([...view.open, ...search.open]));
  };

  const tree: TreeContext = {
    isOpen: (key) =>
      view.open.has(key) ||
      (!view.closed.has(key) && (search?.open.has(key) ?? false)),
    toggle: (key) => {
      const open = new Set(view.open);
      const closed = new Set(view.closed);
      if (tree.isOpen(key)) {
        open.delete(key);
        closed.add(key);
      } else {
        open.add(key);
        closed.delete(key);
      }
      update({ open, closed });
    },
    limit: (key) => view.limits.get(key) ?? PAGE,
    showMore: (key) =>
      update({
        limits: new Map(view.limits).set(
          key,
          (view.limits.get(key) ?? PAGE) + PAGE,
        ),
      }),
    select: (segments) => select(segments),
    selectedKey,
    matchKeys,
  };

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="JSON"
        accept=".json,.geojson,.txt,application/json,text/plain"
        placeholder="Paste JSON, such as an API response, or drop a .json file"
        sample={API_RESPONSE_JSON}
        compact
      />

      {parsed && !parsed.ok && <StatusLine error={errorText(parsed.error)} />}
      {parsed?.ok && <Notes notes={repeatedNote(parsed.repeated)} />}

      {stats && (
        <>
          <p className="text-sm text-muted" role="status">
            {formatCount(stats.values)} values · {formatCount(stats.objects)}{" "}
            objects · {formatCount(stats.arrays)} lists ·{" "}
            {formatCount(stats.keys)} distinct keys · {stats.depth}{" "}
            {stats.depth === 1 ? "level" : "levels"} deep · {formatBytes(size)}
          </p>

          <OptionBar>
            <SegmentedControl
              label="View"
              value={table ? mode : "tree"}
              options={
                table
                  ? [
                      { value: "tree", label: "Tree" },
                      { value: "table", label: "Table" },
                    ]
                  : [{ value: "tree", label: "Tree" }]
              }
              onChange={setMode}
            />
            {(mode === "tree" || !table) && (
              <>
                <InlineSelect
                  label="Open to"
                  value={depth}
                  options={DEPTH_OPTIONS}
                  onChange={(chosen) => {
                    setDepth(chosen);
                    update({
                      open: openToDepth(root, chosen),
                      closed: new Set(),
                      limits: new Map(),
                    });
                  }}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    update({ open: new Set([ROOT]), closed: new Set() })
                  }
                >
                  Collapse all
                </Button>
              </>
            )}
          </OptionBar>

          {mode === "table" && table ? (
            <DataGrid
              headers={table.headers}
              rows={table.rows}
              height={480}
              caption={gridSummary(
                table.rows.length,
                table.rows.length,
                table.headers.length,
              )}
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <Panel
                title={
                  <div className="flex w-full flex-wrap items-center gap-2">
                    <label className="relative min-w-48 flex-1">
                      <span className="sr-only">Search keys and values</span>
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
                        aria-hidden="true"
                      />
                      <Input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter")
                            step(event.shiftKey ? -1 : 1);
                        }}
                        placeholder="Search keys and values"
                        className="h-9 pl-9"
                      />
                    </label>
                    <Checkbox
                      label="Match case"
                      checked={caseSensitive}
                      onChange={(event) =>
                        setCaseSensitive(event.target.checked)
                      }
                    />
                    {search && (
                      <span className="flex items-center gap-1 text-sm font-normal text-muted">
                        {search.total === 0
                          ? "No matches"
                          : `${formatCount(search.total)} ${search.total === 1 ? "match" : "matches"}${search.total > search.matches.length ? ` (first ${formatCount(search.matches.length)} shown)` : ""}`}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Previous match"
                          disabled={!search.total}
                          onClick={() => step(-1)}
                        >
                          <ChevronUp aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Next match"
                          disabled={!search.total}
                          onClick={() => step(1)}
                        >
                          <ChevronDown aria-hidden="true" />
                        </Button>
                      </span>
                    )}
                  </div>
                }
              >
                <div className="max-h-140 overflow-auto rounded-lg border border-border bg-surface-muted/30 p-2 font-mono text-[13px] leading-6">
                  <ul ref={treeRef} aria-label="JSON tree">
                    <TreeNode value={root} segments={[]} tree={tree} />
                  </ul>
                </div>
              </Panel>

              <Panel
                title={<h3>Selected</h3>}
                className="lg:sticky lg:top-20 lg:self-start"
              >
                <div className="space-y-2 rounded-lg border border-border p-3">
                  <PathLine
                    label="JSONPath"
                    value={toJsonPath(view.selected)}
                  />
                  <PathLine
                    label="JSON Pointer"
                    value={toJsonPointer(view.selected)}
                  />
                  <p className="text-xs text-muted">
                    {jsonKind(selected)}
                    {childrenOf(selected).length > 0 &&
                      ` · ${summarize(selected)}`}
                  </p>
                  <pre className="max-h-80 overflow-auto rounded bg-surface-muted p-2 font-mono text-[13px] leading-5 whitespace-pre-wrap">
                    {detail}
                  </pre>
                  <CopyButton value={fullDetail} label="Copy value" />
                </div>
              </Panel>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default JsonTreeViewer;
