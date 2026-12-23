"use client";

import { useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";

import { CodeOutput } from "../_kit/code-output";
import { Slider } from "../_kit/slider";
import {
  between,
  cardColumns,
  cardCss,
  columnsAt,
  gridCss,
  gridHtml,
  isTrack,
  MAX_TRACKS,
  namedAreas,
  overlaps,
  withoutTrack,
  type Area,
  type Cell,
} from "./logic";

const MODES = [
  { value: "blocks", label: "Page layout" },
  { value: "cards", label: "Row of cards" },
] as const;

const PLACEMENTS = [
  { value: "names", label: "By name" },
  { value: "lines", label: "By line number" },
] as const;

const CARD_WIDTHS = [
  { value: "stretch", label: "Stretch few cards" },
  { value: "keep", label: "Keep their size" },
] as const;

type Layout = { columns: string[]; rows: string[]; areas: Area[] };

/** Builds a layout from names with their column, row, width and height. */
const layout = (
  columns: string[],
  rows: string[],
  blocks: Record<string, readonly [number, number, number, number]>,
): Layout => ({
  columns,
  rows,
  areas: Object.entries(blocks).map(
    ([name, [column, row, wide, tall]], id) => ({
      id,
      name,
      column,
      row,
      wide,
      tall,
    }),
  ),
});

const LAYOUTS: readonly { name: string; layout: Layout }[] = [
  {
    name: "Page with sidebar",
    layout: layout(["200px", "1fr", "1fr"], ["auto", "1fr", "auto"], {
      header: [0, 0, 3, 1],
      menu: [0, 1, 1, 1],
      main: [1, 1, 2, 1],
      footer: [0, 2, 3, 1],
    }),
  },
  {
    name: "Tiles",
    layout: layout(["1fr", "1fr", "1fr", "1fr"], ["1fr", "1fr", "1fr"], {
      welcome: [0, 0, 2, 2],
      weather: [2, 0, 1, 1],
      clock: [3, 0, 1, 1],
      calendar: [2, 1, 2, 1],
      notes: [0, 2, 1, 1],
      photos: [1, 2, 3, 1],
    }),
  },
  {
    name: "Front page",
    layout: layout(["2fr", "1fr", "1fr"], ["1fr", "1fr", "auto"], {
      story: [0, 0, 1, 2],
      culture: [1, 0, 2, 1],
      sport: [1, 1, 1, 1],
      opinion: [2, 1, 1, 1],
      shorts: [0, 2, 3, 1],
    }),
  },
  { name: "Empty", layout: layout(["1fr", "1fr", "1fr"], ["1fr", "1fr"], {}) },
];

const COLORS = [
  "bg-teal-200 text-teal-950",
  "bg-amber-200 text-amber-950",
  "bg-sky-200 text-sky-950",
  "bg-rose-200 text-rose-950",
  "bg-violet-200 text-violet-950",
  "bg-lime-200 text-lime-950",
];

/** Fields for the sizes of all columns or all rows. */
const TrackFields = ({
  name,
  tracks,
  onChange,
  onRemove,
}: {
  name: "Column" | "Row";
  tracks: readonly string[];
  onChange: (tracks: string[]) => void;
  onRemove: (index: number) => void;
}) => (
  <fieldset className="space-y-2">
    <legend className="text-sm font-medium">{name}s</legend>
    <div className="flex flex-wrap gap-2">
      {tracks.map((track, index) => (
        <div key={index} className="relative w-32">
          <Input
            aria-label={`${name} ${index + 1}`}
            aria-invalid={!isTrack(track)}
            value={track}
            onChange={(event) =>
              onChange(
                tracks.map((old, i) =>
                  i === index ? event.target.value : old,
                ),
              )
            }
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            className="pr-8 font-mono text-sm"
          />
          {tracks.length > 1 && (
            <button
              type="button"
              aria-label={`Remove ${name.toLowerCase()} ${index + 1}`}
              onClick={() => onRemove(index)}
              className="absolute inset-y-0 right-0 grid w-8 cursor-pointer place-items-center text-muted hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      ))}
      <Button
        variant="secondary"
        disabled={tracks.length >= MAX_TRACKS}
        onClick={() => onChange([...tracks, "1fr"])}
        className="h-10"
      >
        <Plus aria-hidden="true" />
        {name}
      </Button>
    </div>
    {tracks.some((track) => !isTrack(track)) && (
      <p role="alert" className="text-xs text-danger">
        Use sizes such as 1fr, 200px, 12rem, auto or minmax(100px, 1fr).
      </p>
    )}
  </fieldset>
);

/** Draws page layouts by marking cells, and writes the grid behind them. */
const BlockLayout = () => {
  const [{ columns, rows, areas }, setLayout] = useState(LAYOUTS[0].layout);
  const [columnGap, setColumnGap] = useState(12);
  const [rowGap, setRowGap] = useState(12);
  const [placement, setPlacement] = useState<"names" | "lines">("names");
  const [stack, setStack] = useState(true);
  const [fullHeight, setFullHeight] = useState(true);
  const [picked, setPicked] = useState<number>();
  const [start, setStart] = useState<Cell>();
  const [end, setEnd] = useState<Cell>();
  const [note, setNote] = useState("");
  const pressed = useRef<Cell>(undefined);

  const selected = areas.find(({ id }) => id === picked);
  // While a size is being typed, the preview and the code go on with 1fr.
  const sizes = {
    columns: columns.map((size) => (isTrack(size) ? size : "1fr")),
    rows: rows.map((size) => (isTrack(size) ? size : "1fr")),
  };
  const marked = start && between(start, end ?? start);
  const names = new Map(namedAreas(areas).map(({ id, name }) => [id, name]));

  /** Changes part of the layout. */
  const change = (part: Partial<Layout>) =>
    setLayout({ columns, rows, areas, ...part });

  /** Forgets the cells marked so far. */
  const reset = () => {
    setStart(undefined);
    setEnd(undefined);
    pressed.current = undefined;
  };

  /** Turns the cells between two corners into a block, unless another block is in the way. */
  const add = (a: Cell, b: Cell) => {
    reset();
    const box = between(a, b);
    const blocker = areas.find((area) => overlaps(area, box));
    if (blocker) {
      setNote(`“${blocker.name}” is in the way. Blocks can't overlap here.`);
      return;
    }
    const id = Math.max(-1, ...areas.map((area) => area.id)) + 1;
    change({ areas: [...areas, { ...box, id, name: `block-${id + 1}` }] });
    setPicked(id);
    setNote("");
  };

  /** Takes away a column or row and adjusts the blocks. */
  const remove = (axis: "column" | "row", index: number) => {
    reset();
    change({
      [axis === "column" ? "columns" : "rows"]: (axis === "column"
        ? columns
        : rows
      ).filter((_, i) => i !== index),
      areas: withoutTrack(areas, axis, index),
    });
  };

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Ready-made layouts"
        className="flex flex-wrap gap-2"
      >
        {LAYOUTS.map(({ name, layout: ready }) => (
          <Button
            key={name}
            variant="secondary"
            size="sm"
            onClick={() => {
              setLayout(ready);
              setPicked(undefined);
              setNote("");
              reset();
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <div className="space-y-2">
        <div className="overflow-x-auto rounded-card border border-border-strong bg-surface-muted p-3">
          <div
            className="grid min-h-96 select-none"
            style={{
              gridTemplateColumns: sizes.columns.join(" "),
              gridTemplateRows: sizes.rows.join(" "),
              columnGap,
              rowGap,
            }}
            onPointerLeave={() => pressed.current && reset()}
            onPointerUp={() => {
              // Cells clear this themselves, so the mouse was let go over a block or a gap.
              if (pressed.current) reset();
            }}
          >
            {rows.flatMap((_, row) =>
              columns.map((__, column) => {
                const cell = { column, row };
                const isMarked =
                  marked && overlaps(marked, { ...cell, wide: 1, tall: 1 });
                return (
                  <button
                    key={`${row}-${column}`}
                    type="button"
                    aria-label={`Cell in column ${column + 1}, row ${row + 1}`}
                    aria-pressed={Boolean(isMarked)}
                    style={{ gridColumn: column + 1, gridRow: row + 1 }}
                    className={cn(
                      "min-h-12 min-w-6 cursor-crosshair rounded-md border border-dashed border-border-strong hover:bg-accent-soft",
                      isMarked && "border-solid border-accent bg-accent-soft",
                    )}
                    onPointerDown={(event) => {
                      if (event.pointerType === "mouse") pressed.current = cell;
                    }}
                    onPointerEnter={() => {
                      if (pressed.current) setStart(pressed.current);
                      if (pressed.current || start) setEnd(cell);
                    }}
                    onPointerUp={() => {
                      const from = pressed.current;
                      pressed.current = undefined;
                      // Without a move to another cell, the click below takes over.
                      if (from && (from.column !== column || from.row !== row))
                        add(from, cell);
                    }}
                    onClick={() => {
                      if (start) add(start, cell);
                      else {
                        setStart(cell);
                        setEnd(undefined);
                        setNote("");
                      }
                    }}
                  />
                );
              }),
            )}
            {areas.map((area) => (
              <button
                key={area.id}
                type="button"
                aria-pressed={area.id === picked}
                onClick={() => {
                  setPicked(area.id);
                  reset();
                }}
                style={{
                  gridColumn: `${area.column + 1} / span ${area.wide}`,
                  gridRow: `${area.row + 1} / span ${area.tall}`,
                }}
                className={cn(
                  "z-10 min-w-0 cursor-pointer truncate rounded-md px-2 py-3 text-sm font-medium",
                  COLORS[area.id % COLORS.length],
                  area.id === picked &&
                    "outline-3 -outline-offset-3 outline-accent",
                )}
              >
                {names.get(area.id)}
              </button>
            ))}
          </div>
        </div>
        <p role="status" className="text-sm text-muted">
          {note ||
            (start
              ? "Now pick the opposite corner. The same cell again makes a small block."
              : "Drag over empty cells to make a block, or tap two corners.")}
        </p>
      </div>
      {selected && (
        <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border p-4">
          <TextField
            label="Name of the block"
            value={selected.name}
            onChange={(name) =>
              change({
                areas: areas.map((area) =>
                  area.id === picked ? { ...area, name } : area,
                ),
              })
            }
            maxLength={30}
            autoCapitalize="none"
            spellCheck={false}
          />
          <Button
            variant="secondary"
            className="h-10"
            onClick={() =>
              change({ areas: areas.filter(({ id }) => id !== picked) })
            }
          >
            <Trash2 aria-hidden="true" />
            Remove block
          </Button>
        </div>
      )}
      <TrackFields
        name="Column"
        tracks={columns}
        onChange={(next) => change({ columns: next })}
        onRemove={(index) => remove("column", index)}
      />
      <TrackFields
        name="Row"
        tracks={rows}
        onChange={(next) => change({ rows: next })}
        onRemove={(index) => remove("row", index)}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider
          label="Space between columns"
          unit="px"
          min={0}
          max={64}
          value={columnGap}
          onChange={setColumnGap}
        />
        <Slider
          label="Space between rows"
          unit="px"
          min={0}
          max={64}
          value={rowGap}
          onChange={setRowGap}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <SegmentedControl
          label="Place blocks"
          options={PLACEMENTS}
          value={placement}
          onChange={setPlacement}
        />
        <Checkbox
          label="Stack blocks on phones"
          checked={stack}
          onChange={(event) => setStack(event.target.checked)}
        />
        <Checkbox
          label="At least as tall as the screen"
          checked={fullHeight}
          onChange={(event) => setFullHeight(event.target.checked)}
        />
      </div>
      <CodeOutput label="HTML" code={gridHtml(areas)} />
      <CodeOutput
        label="CSS"
        code={gridCss({
          ...sizes,
          areas,
          columnGap,
          rowGap,
          placement,
          stack,
          fullHeight,
        })}
      />
    </div>
  );
};

/** Sets up cards that find their own number of columns. */
const CardLayout = () => {
  const [min, setMin] = useState(200);
  const [gap, setGap] = useState(16);
  const [stretch, setStretch] = useState(true);
  const [count, setCount] = useState(5);
  const [width, setWidth] = useState(100);
  const settings = { min, gap, stretch };

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-border-strong bg-surface-muted p-3">
        <div className="min-h-64" style={{ width: `${width}%` }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: cardColumns(settings),
              gap,
            }}
          >
            {Array.from({ length: count }, (_, index) => (
              <div
                key={index}
                className={cn(
                  "grid h-24 place-items-center rounded-md text-sm font-medium",
                  COLORS[index % COLORS.length],
                )}
              >
                {index + 1}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider
          label="Width of the preview"
          unit="%"
          min={30}
          max={100}
          value={width}
          onChange={setWidth}
        />
        <Slider
          label="Cards in the preview"
          min={1}
          max={12}
          value={count}
          onChange={setCount}
        />
        <Slider
          label="Narrowest card"
          unit="px"
          min={80}
          max={480}
          step={10}
          value={min}
          onChange={setMin}
        />
        <Slider
          label="Space between cards"
          unit="px"
          min={0}
          max={64}
          value={gap}
          onChange={setGap}
        />
      </div>
      <SegmentedControl
        label="When there are few cards"
        options={CARD_WIDTHS}
        value={stretch ? "stretch" : "keep"}
        onChange={(value) => setStretch(value === "stretch")}
      />
      <p role="status" className="text-sm text-muted">
        {`Columns that fit: ${[360, 768, 1024, 1440]
          .map((space) => `${columnsAt(space, settings)} in ${space}px`)
          .join(", ")}.`}
      </p>
      <CodeOutput label="CSS" code={cardCss(settings)} />
    </div>
  );
};

/** Builds CSS grids: page layouts with named blocks, or cards that wrap by themselves. */
const CssGridGenerator = () => {
  const [mode, setMode] = useState<"blocks" | "cards">("blocks");
  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Kind of grid"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      {mode === "blocks" ? <BlockLayout /> : <CardLayout />}
    </div>
  );
};

export default CssGridGenerator;
