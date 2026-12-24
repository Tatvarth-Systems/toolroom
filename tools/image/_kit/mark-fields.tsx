"use client";

import { useEffect, useRef } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  Redo2,
  Trash2,
  Undo2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";
import {
  FONTS,
  HEADLINE,
  SCRIPTS,
  type FontName,
} from "@/tools/pdf/_marks/fonts";
import { Toggle } from "@/tools/pdf/_marks/look-fields";

import { boundsOf, moveMark, unitOf, type Mark, type TextMark } from "./marks";
import type { Size } from "./size-plan";
import { SpotGrid } from "./spot-grid";
import {
  FIRST_TEXT,
  measureText,
  type MarksState,
  type MarkStyle,
} from "./use-marks";
import type { Spot } from "./watermark-plan";

const COLORS = [
  { value: "#e11d48", label: "Red" },
  { value: "#2563eb", label: "Blue" },
  { value: "#16a34a", label: "Green" },
  { value: "#fde047", label: "Yellow" },
  { value: "#ffffff", label: "White" },
  { value: "#000000", label: "Black" },
] as const;

const GROUNDS = [
  { value: "none", label: "Nothing" },
  { value: "edge", label: "Outline" },
  { value: "shadow", label: "Shadow" },
  { value: "plate", label: "Box" },
] as const satisfies readonly { value: TextMark["ground"]; label: string }[];

/** Every font, with a name to choose it by. */
export const FONT_NAMES: readonly { value: FontName; label: string }[] = [
  ...FONTS,
  HEADLINE,
  ...SCRIPTS.map(({ value, label }) => ({
    value,
    label: `Handwriting: ${label.toLowerCase()}`,
  })),
];

const ALIGNS = [
  { value: "left", label: "Left", icon: AlignLeft },
  { value: "center", label: "Centered", icon: AlignCenter },
  { value: "right", label: "Right", icon: AlignRight },
] as const;

/** Moves a mark to one of nine places, with a small distance to the edges. */
const putAt = (mark: Mark, spot: Spot, size: Size): Mark => {
  const area = boundsOf(mark, measureText);
  const gap = 4 * unitOf(size);
  /** Finds the start along one side. */
  const along = (whole: number, own: number, first: string, last: string) =>
    spot.includes(first)
      ? gap
      : spot.includes(last)
        ? whole - gap - own
        : (whole - own) / 2;
  return moveMark(
    mark,
    along(size.width, area.width, "left", "right") - area.x,
    along(size.height, area.height, "top", "bottom") - area.y,
  );
};

/** Buttons to undo, redo, copy and remove. */
export const MarkActions = ({
  state,
  size,
}: {
  state: MarksState;
  size: Size;
}) => {
  const { selected } = state;
  /** Puts a second one beside the chosen mark. */
  const copy = () => {
    if (!selected) return;
    const { id } = state.make("line", { x: 0, y: 0 });
    const by = 3 * unitOf(size);
    state.add({ ...moveMark(selected, by, by), id });
  };
  return (
    <span className="flex gap-1">
      {[
        {
          label: "Undo",
          icon: Undo2,
          run: state.undo,
          isOff: !state.canUndo,
        },
        {
          label: "Redo",
          icon: Redo2,
          run: state.redo,
          isOff: !state.canRedo,
        },
        { label: "Duplicate", icon: Copy, run: copy, isOff: !selected },
        {
          label: "Remove",
          icon: Trash2,
          run: state.remove,
          isOff: !selected,
        },
      ].map(({ label, icon: Icon, run, isOff }) => (
        <Button
          key={label}
          variant="ghost"
          size="icon"
          aria-label={label}
          title={label}
          disabled={isOff}
          onClick={run}
        >
          <Icon aria-hidden="true" />
        </Button>
      ))}
    </span>
  );
};

/** Settings of the chosen text. */
const TextFields = ({
  mark,
  state,
  size,
  isCaption,
}: {
  mark: TextMark;
  state: MarksState;
  size: Size;
  isCaption?: boolean;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const unit = unitOf(size);
  const isFresh = state.fresh === mark.id;
  useEffect(() => {
    if (!isFresh) return;
    const field = box.current?.querySelector("textarea");
    field?.focus({ preventScroll: true });
    if (field?.value === FIRST_TEXT) field.select();
  }, [isFresh]);

  /** Changes this text, and how the next one will look. */
  const set = (change: Partial<TextMark>, style?: Partial<MarkStyle>) => {
    state.put(
      { ...mark, ...change },
      `${Object.keys(change).join()} ${mark.id}`,
    );
    if (style) state.setStyle((old) => ({ ...old, ...style }));
  };

  return (
    <div ref={box} className="space-y-4">
      {!isCaption && (
        <TextField
          label="Text"
          rows={2}
          value={mark.text}
          onChange={(text) => {
            if (isFresh) state.settle();
            set({ text });
          }}
        />
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <InlineSelect
          label="Font"
          value={mark.font}
          options={FONT_NAMES}
          onChange={(font) => set({ font }, { font })}
        />
        <span className="flex gap-1">
          {FONTS.some(({ value }) => value === mark.font) && (
            <Toggle
              label="Bold"
              isOn={mark.bold}
              onChange={(bold) => set({ bold }, { bold })}
            >
              <Bold aria-hidden="true" />
            </Toggle>
          )}
          {ALIGNS.map(({ value, label, icon: Icon }) => (
            <Toggle
              key={value}
              label={label}
              isOn={mark.align === value}
              onChange={() => set({ align: value }, { align: value })}
            >
              <Icon aria-hidden="true" />
            </Toggle>
          ))}
        </span>
        <InlineSelect
          label="Behind the text"
          value={mark.ground}
          options={GROUNDS}
          onChange={(ground) => set({ ground }, { ground })}
        />
        {mark.ground !== "none" && (
          <ColorChoice
            label="Color behind"
            value={mark.groundColor}
            colors={COLORS.slice(-2)}
            onChange={(groundColor) => set({ groundColor }, { groundColor })}
          />
        )}
      </div>
      <div className="grid items-start gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <Slider
          label="Size"
          min={10}
          max={400}
          value={Math.min(400, Math.round((mark.size / unit) * 10))}
          onChange={(value) =>
            set({ size: (value / 10) * unit }, { letters: value / 10 })
          }
        />
        <Slider
          label="Angle"
          unit="°"
          min={-180}
          max={180}
          value={mark.angle}
          onChange={(angle) => set({ angle })}
        />
        <SpotGrid
          label="Move to"
          onChange={(spot) => state.put(putAt(mark, spot, size))}
        />
      </div>
    </div>
  );
};

/** Settings of the chosen mark, or of the one that is drawn next. */
export const MarkFields = ({
  state,
  size,
  isCaption,
}: {
  state: MarksState;
  size: Size;
  /** Leaves out the box for the text, when the tool has one of its own. */
  isCaption?: boolean;
}) => {
  const { selected, tool, style } = state;
  const unit = unitOf(size);
  const kind = selected?.kind ?? (tool === "select" ? undefined : tool);
  if (!kind) return null;
  const hasThick =
    kind === "arrow" ||
    kind === "line" ||
    kind === "box" ||
    kind === "oval" ||
    kind === "pen";
  const thick =
    selected && "thick" in selected ? selected.thick / unit : style.thick;
  const step = selected?.kind === "step" ? selected.size / unit : style.step;

  return (
    <div className="space-y-4">
      {kind !== "pixels" && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ColorChoice
            label="Color"
            value={state.color}
            colors={COLORS}
            onChange={state.setColor}
          />
          {hasThick && (
            <div className="w-56">
              <Slider
                label="Thickness"
                min={1}
                max={50}
                value={Math.min(50, Math.max(1, Math.round(thick * 10)))}
                onChange={(value) => {
                  state.setStyle((old) => ({ ...old, thick: value / 10 }));
                  if (selected && "thick" in selected)
                    state.put(
                      { ...selected, thick: (value / 10) * unit },
                      `thick ${selected.id}`,
                    );
                }}
              />
            </div>
          )}
          {kind === "step" && (
            <div className="w-56">
              <Slider
                label="Size"
                min={20}
                max={200}
                value={Math.min(200, Math.max(20, Math.round(step * 10)))}
                onChange={(value) => {
                  state.setStyle((old) => ({ ...old, step: value / 10 }));
                  if (selected?.kind === "step")
                    state.put(
                      { ...selected, size: (value / 10) * unit },
                      `size ${selected.id}`,
                    );
                }}
              />
            </div>
          )}
        </div>
      )}
      {selected?.kind === "text" && (
        <TextFields
          key={selected.id}
          mark={selected}
          state={state}
          size={size}
          isCaption={isCaption}
        />
      )}
    </div>
  );
};
