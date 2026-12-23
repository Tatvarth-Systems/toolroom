"use client";

import type { ReactNode } from "react";
import { Copy, Files, Redo2, Trash2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { ColorChoice } from "../_marks/color-choice";
import { InlineNumber, LookFields } from "../_marks/look-fields";
import type { Look, Mark } from "../_marks/marks";
import type { Item } from "./items";
import type { Editor, Looks } from "./use-editor";

/** Colors of highlighters. */
const MARKERS = [
  { value: "#fde047", label: "Yellow" },
  { value: "#86efac", label: "Green" },
  { value: "#f9a8d4", label: "Pink" },
  { value: "#93c5fd", label: "Blue" },
] as const;

/** Says which looks belong to what is chosen, or to the tool in the hand. */
const kindOf = (
  item: Item | undefined,
  tool: Editor["tool"]["kind"],
): keyof Looks | "cover" | undefined => {
  if (item) {
    const { mark } = item;
    if (mark.kind === "text") return "text";
    if (mark.kind === "line") return "line";
    if (mark.kind === "ink") return "pen";
    if (mark.kind === "shape")
      return mark.marker ? "marker" : mark.stroke ? "shape" : "cover";
    return undefined;
  }
  return (
    {
      text: "text",
      box: "shape",
      oval: "shape",
      line: "line",
      arrow: "line",
      pen: "pen",
      highlight: "marker",
    } as const
  )[tool as "text"];
};

/** Undo and redo. */
export const HistoryButtons = ({ editor }: { editor: Editor }) => (
  <div className="flex gap-0.5">
    <Button
      variant="ghost"
      size="sm"
      aria-label="Undo"
      title="Undo"
      disabled={!editor.canUndo}
      onClick={editor.undo}
    >
      <Undo2 aria-hidden="true" />
    </Button>
    <Button
      variant="ghost"
      size="sm"
      aria-label="Redo"
      title="Redo"
      disabled={!editor.canRedo}
      onClick={editor.redo}
    >
      <Redo2 aria-hidden="true" />
    </Button>
  </div>
);

/** What can be done with the chosen item. The buttons are always there, so that nothing jumps when something is chosen. */
export const ItemButtons = ({
  editor: { selected, pdf, duplicate, repeat, remove },
}: {
  editor: Editor;
}) => (
  <div className="flex gap-0.5">
    <Button
      variant="ghost"
      size="sm"
      disabled={!selected}
      onClick={() => selected && duplicate(selected)}
    >
      <Copy aria-hidden="true" />
      Copy
    </Button>
    {pdf.sizes.length > 1 && (
      <Button
        variant="ghost"
        size="sm"
        title="Puts a copy on every other page"
        disabled={!selected}
        onClick={() => selected && repeat(selected)}
      >
        <Files aria-hidden="true" />
        On all pages
      </Button>
    )}
    <Button
      variant="ghost"
      size="sm"
      disabled={!selected}
      onClick={() => selected && remove(selected.id)}
    >
      <Trash2 aria-hidden="true" />
      Remove
    </Button>
  </div>
);

/** Settings of what is chosen, or of the tool that is about to add something. */
export const Properties = ({
  editor,
  hint,
}: {
  editor: Editor;
  /** Shown while there is nothing to set. */
  hint: ReactNode;
}) => {
  const { selected, tool, looks } = editor;
  const kind = kindOf(selected, tool.kind);
  const mark = selected?.mark;

  /** Changes the chosen mark. */
  const change = (how: Partial<Mark>) =>
    selected &&
    editor.update(
      selected.id,
      (item) => ({ ...item, mark: { ...item.mark, ...how } as Mark }),
      `look ${Object.keys(how).join()}`,
    );

  /** Changes a look for new things, and the chosen mark with it. */
  const set = <K extends "shape" | "line" | "pen">(
    key: K,
    how: Partial<Looks[K]>,
  ) => {
    editor.setLooks((current) => ({
      ...current,
      [key]: { ...current[key], ...how },
    }));
    change(how as Partial<Mark>);
  };

  const text: Look = mark?.kind === "text" ? mark : looks.text;
  const stroke =
    mark && "stroke" in mark && mark.stroke
      ? { stroke: mark.stroke, thickness: mark.thickness }
      : kind === "line" || kind === "pen"
        ? looks[kind]
        : { stroke: looks.shape.stroke, thickness: looks.shape.thickness };
  const fill = mark?.kind === "shape" ? mark.fill : looks.shape.fill;

  return (
    <div
      data-testid="properties"
      className="flex h-14 items-center gap-x-5 overflow-x-auto rounded-lg border border-border bg-surface-muted/40 px-3 *:shrink-0"
    >
      {!selected && !kind && (
        <p className="shrink! text-sm text-muted">{hint}</p>
      )}
      {kind === "text" && (
        <LookFields
          look={text}
          onChange={(how) => editor.setLook(selected, how)}
        />
      )}
      {(kind === "shape" || kind === "line" || kind === "pen") && (
        <>
          <ColorChoice
            label="Color"
            value={stroke.stroke ?? "#000000"}
            onChange={(color) => set(kind, { stroke: color })}
          />
          <InlineNumber
            label="Thickness"
            value={stroke.thickness}
            unit="pt"
            min={0.25}
            max={30}
            onChange={(thickness) => set(kind, { thickness })}
          />
        </>
      )}
      {kind === "shape" && (
        <>
          <Checkbox
            label="Fill"
            checked={Boolean(fill)}
            onChange={(event) =>
              set("shape", {
                fill: event.target.checked ? "#fef3c7" : undefined,
              })
            }
          />
          {fill && (
            <input
              type="color"
              aria-label="Color of the filling"
              value={fill}
              onChange={(event) => set("shape", { fill: event.target.value })}
              className="h-7 w-9 cursor-pointer rounded-md border border-border-strong bg-surface p-0.5"
            />
          )}
        </>
      )}
      {kind === "marker" && (
        <ColorChoice
          label="Color"
          colors={MARKERS}
          value={mark?.kind === "shape" && mark.fill ? mark.fill : looks.marker}
          onChange={(marker) => {
            editor.setLooks((current) => ({ ...current, marker }));
            change({ fill: marker });
          }}
        />
      )}
      {kind === "cover" && mark?.kind === "shape" && (
        <ColorChoice
          label="Color"
          colors={[{ value: "#ffffff", label: "White" }]}
          value={mark.fill ?? "#ffffff"}
          onChange={(color) => change({ fill: color })}
        />
      )}
    </div>
  );
};
