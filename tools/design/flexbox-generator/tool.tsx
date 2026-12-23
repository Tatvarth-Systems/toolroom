"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";

import { CodeOutput } from "../_kit/code-output";
import { Slider } from "../_kit/slider";
import {
  ALIGN,
  ALIGN_LINES,
  ALIGN_SELF,
  asStyle,
  boxStyle,
  DIRECTIONS,
  flexCss,
  flexHtml,
  isColumn,
  itemStyle,
  JUSTIFY,
  MAX_ITEMS,
  plainItem,
  type Box,
  type Item,
} from "./logic";

const PLAIN: Box = {
  direction: "row",
  justify: "flex-start",
  align: "stretch",
  lines: "normal",
  wrap: false,
  gap: 12,
  height: 0,
};

/** Numbers labels and adds the settings that differ. */
const items = (...entries: (string | [string, Partial<Item>])[]): Item[] =>
  entries.map((entry, id) =>
    typeof entry === "string"
      ? plainItem(id, entry)
      : { ...plainItem(id, entry[0]), ...entry[1] },
  );

const PRESETS: readonly { name: string; box: Box; items: Item[] }[] = [
  {
    name: "Navigation bar",
    box: { ...PLAIN, align: "center" },
    items: items("Logo", "Shop", "About", ["Cart", { push: true }], "Sign in"),
  },
  {
    name: "Exact center",
    box: { ...PLAIN, justify: "center", align: "center", height: 280 },
    items: items("Right in the middle"),
  },
  {
    name: "Sidebar and content",
    box: { ...PLAIN, wrap: true, height: 200 },
    items: items(
      ["Sidebar", { grow: 1, basis: 160 }],
      ["Content takes three times the free space", { grow: 3, basis: 320 }],
    ),
  },
  {
    name: "Button at the bottom",
    box: { ...PLAIN, direction: "column", height: 300 },
    items: items("Heading", "A few words about the offer", [
      "Button",
      { push: true, self: "flex-start" },
    ]),
  },
  {
    name: "Tags that wrap",
    box: { ...PLAIN, wrap: true, gap: 8 },
    items: items(
      "Handmade",
      "Oak",
      "Ships worldwide",
      "New",
      "Two sizes",
      "Repairable",
      "Oiled by hand",
      "Gift",
    ),
  },
  {
    name: "Equal columns",
    box: { ...PLAIN, height: 160 },
    items: items(
      ["One", { grow: 1, basis: 0 }],
      ["Two has more text", { grow: 1, basis: 0 }],
      ["Three", { grow: 1, basis: 0 }],
    ),
  },
];

const COLORS = [
  "bg-teal-200 text-teal-950",
  "bg-amber-200 text-amber-950",
  "bg-sky-200 text-sky-950",
  "bg-rose-200 text-rose-950",
  "bg-violet-200 text-violet-950",
  "bg-lime-200 text-lime-950",
];

/** Arranges items in a flex container and writes the code. */
const FlexboxGenerator = () => {
  const [box, setBox] = useState(PRESETS[0].box);
  const [list, setList] = useState(PRESETS[0].items);
  const [picked, setPicked] = useState<number>();
  const [width, setWidth] = useState(100);
  const item = list.find(({ id }) => id === picked);
  const upright = isColumn(box);

  /** Changes part of the container. */
  const change = (part: Partial<Box>) => setBox({ ...box, ...part });

  /** Changes part of the picked item. */
  const adjust = (part: Partial<Item>) =>
    setList(list.map((old) => (old.id === picked ? { ...old, ...part } : old)));

  /** Adds an item at the end and picks it. */
  const add = () => {
    const id = Math.max(-1, ...list.map((old) => old.id)) + 1;
    setList([...list, plainItem(id, `Item ${id + 1}`)]);
    setPicked(id);
  };

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Ready-made layouts"
        className="flex flex-wrap gap-2"
      >
        {PRESETS.map((preset) => (
          <Button
            key={preset.name}
            variant="secondary"
            size="sm"
            onClick={() => {
              setBox(preset.box);
              setList(preset.items);
              setPicked(undefined);
            }}
          >
            {preset.name}
          </Button>
        ))}
      </div>
      <div className="space-y-3">
        <div className="rounded-card border border-border-strong bg-surface-muted p-3">
          <div
            className="overflow-x-auto rounded-md outline-1 outline-border-strong outline-dashed"
            style={{ width: `${width}%` }}
          >
            <div style={asStyle(boxStyle(box))}>
              {list.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  aria-pressed={entry.id === picked}
                  onClick={() => setPicked(entry.id)}
                  style={asStyle(itemStyle(entry, box.direction))}
                  className={cn(
                    "cursor-pointer rounded-md px-4 py-3 text-left text-sm font-medium",
                    COLORS[entry.id % COLORS.length],
                    entry.id === picked &&
                      "outline-3 -outline-offset-3 outline-accent",
                  )}
                >
                  {entry.label || "Item"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Button
            variant="secondary"
            size="sm"
            disabled={list.length >= MAX_ITEMS}
            onClick={add}
          >
            <Plus aria-hidden="true" />
            Add an item
          </Button>
          <div className="w-full sm:w-72">
            <Slider
              label="Width of the preview"
              unit="%"
              min={25}
              max={100}
              value={width}
              onChange={setWidth}
            />
          </div>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Direction"
          options={DIRECTIONS}
          value={box.direction}
          onChange={(value) => change({ direction: value as Box["direction"] })}
        />
        <SelectField
          label={upright ? "From top to bottom" : "From left to right"}
          options={JUSTIFY}
          value={box.justify}
          onChange={(value) => change({ justify: value as Box["justify"] })}
          hint="justify-content"
        />
        <SelectField
          label={upright ? "From left to right" : "From top to bottom"}
          options={ALIGN}
          value={box.align}
          onChange={(value) => change({ align: value as Box["align"] })}
          hint="align-items"
        />
        {box.wrap && (
          <SelectField
            label="Several lines"
            options={ALIGN_LINES}
            value={box.lines}
            onChange={(value) => change({ lines: value as Box["lines"] })}
            hint="align-content, when the container has room to spare"
          />
        )}
        <Slider
          label="Gap"
          unit="px"
          min={0}
          max={64}
          value={box.gap}
          onChange={(gap) => change({ gap })}
        />
        <Slider
          label="Smallest height"
          unit="px"
          min={0}
          max={600}
          step={10}
          value={box.height}
          onChange={(height) => change({ height })}
        />
      </div>
      <Checkbox
        label="Wrap to a new line when space runs out"
        checked={box.wrap}
        onChange={(event) => change({ wrap: event.target.checked })}
      />
      {item ? (
        <div className="space-y-5 rounded-lg border border-border p-4">
          <div className="flex flex-wrap items-end gap-3">
            <TextField
              label="Text of this item"
              value={item.label}
              onChange={(label) => adjust({ label })}
              maxLength={60}
              className="min-w-0 flex-1"
            />
            <Button
              variant="secondary"
              className="h-10"
              disabled={list.length === 1}
              onClick={() => setList(list.filter(({ id }) => id !== picked))}
            >
              <Trash2 aria-hidden="true" />
              Remove
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider
              label="Share of free space (grow)"
              min={0}
              max={5}
              value={item.grow}
              onChange={(grow) => adjust({ grow })}
            />
            <Slider
              label="Willingness to shrink"
              min={0}
              max={5}
              value={item.shrink}
              onChange={(shrink) => adjust({ shrink })}
            />
            <div className="space-y-2">
              <Checkbox
                label="Set a starting size"
                checked={item.basis !== undefined}
                onChange={(event) =>
                  adjust({ basis: event.target.checked ? 200 : undefined })
                }
              />
              {item.basis !== undefined && (
                <Slider
                  label="Starting size (basis)"
                  unit="px"
                  min={0}
                  max={600}
                  step={10}
                  value={item.basis}
                  onChange={(basis) => adjust({ basis })}
                />
              )}
            </div>
            <Checkbox
              label={
                box.direction.endsWith("reverse")
                  ? "Put free space before it"
                  : upright
                    ? "Push to the bottom"
                    : "Push to the right"
              }
              checked={item.push}
              onChange={(event) => adjust({ push: event.target.checked })}
              className="self-start"
            />
            <SelectField
              label="Own alignment"
              options={ALIGN_SELF}
              value={item.self}
              onChange={(value) => adjust({ self: value as Item["self"] })}
              hint="align-self"
            />
            <Slider
              label="Order"
              min={-5}
              max={5}
              value={item.order}
              onChange={(order) => adjust({ order })}
            />
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Pick an item in the preview to change its size, position or text.
        </p>
      )}
      <CodeOutput label="HTML" code={flexHtml(list)} />
      <CodeOutput label="CSS" code={flexCss(box, list)} />
    </div>
  );
};

export default FlexboxGenerator;
