"use client";

import { useRef, useState, type PointerEvent } from "react";
import { ArrowLeftRight, Shuffle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";
import { makeSamplePictures } from "@/tools/pdf/images-to-pdf/sample";

import { FormatSelect } from "../_kit/format-options";
import type { FormatChoice } from "../_kit/formats";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureOrder } from "../_kit/picture-order";
import { runJob } from "../_kit/run-job";
import { SaveWork } from "../_kit/save-work";
import { coverRect, type Layout } from "../_kit/tiles";
import { TilesCanvas } from "../_kit/tiles-canvas";
import { isOpen, titleOf, usePictures } from "../_kit/use-pictures";
import {
  cellsOf,
  CENTERED,
  MOST,
  pushView,
  templatesFor,
  type Template,
  type View,
} from "./logic";

const SHAPES = [
  { value: "1:1", label: "1:1, square" },
  { value: "4:5", label: "4:5, portrait post" },
  { value: "9:16", label: "9:16, story" },
  { value: "16:9", label: "16:9, wide" },
  { value: "3:2", label: "3:2, 6 × 4 in print" },
  { value: "2:3", label: "2:3, 4 × 6 in print" },
  { value: "297:210", label: "A4, sideways" },
  { value: "210:297", label: "A4, upright" },
] as const;

const SIZES = [
  { value: "1080", label: "1080 pixels" },
  { value: "2160", label: "2160 pixels" },
  { value: "3600", label: "3600 pixels, for print" },
] as const;

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#111827", label: "Black" },
  { value: "#fde68a", label: "Yellow" },
  { value: "#bfdbfe", label: "Light blue" },
  { value: "#fecdd3", label: "Pink" },
] as const;

/** Shows a layout as a small drawing. */
const TemplateIcon = ({
  template,
  ratio,
}: {
  template: Template;
  ratio: number;
}) => {
  const size = {
    width: 60 * Math.min(1, ratio),
    height: 60 / Math.max(1, ratio),
  };
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${size.width} ${size.height}`}
      className="mx-auto size-11 fill-current"
    >
      {cellsOf(template, size, 3, 1).map(({ x, y, width, height }) => (
        <rect
          key={`${x} ${y}`}
          x={x}
          y={y}
          width={width}
          height={height}
          rx={1}
        />
      ))}
    </svg>
  );
};

/** Collage Maker: arranges photos on one picture and lets each be moved inside of its place. */
const CollageMaker = () => {
  const pictures = usePictures({ preview: 1000 });
  const [picked, setPicked] = useState(0);
  const [shape, setShape] = useState<(typeof SHAPES)[number]["value"]>("1:1");
  const [side, setSide] = useState<(typeof SIZES)[number]["value"]>("2160");
  const [gap, setGap] = useState(1.5);
  const [margin, setMargin] = useState(1.5);
  const [round, setRound] = useState(0);
  const [background, setBackground] = useState("#ffffff");
  const [views, setViews] = useState<ReadonlyMap<number, View>>(new Map());
  const [chosen, setChosen] = useState<number>();
  const [format, setFormat] = useState<FormatChoice>("jpg");
  const drag = useRef<{ x: number; y: number; view: View } | null>(null);

  const all = pictures.entries.filter(isOpen);
  const open = all.slice(0, MOST);
  const isOpening = pictures.entries.some(({ look, error }) => !look && !error);
  const templates = templatesFor(open.length);
  const template = templates[picked] ?? templates[0];
  const [across, down] = shape.split(":").map(Number);
  const ratio = across / down;
  const longest = Number(side);
  const size = {
    width: Math.round(longest * Math.min(1, ratio)),
    height: Math.round(longest / Math.max(1, ratio)),
  };
  const percent = Math.min(size.width, size.height) / 100;
  const cells = template
    ? cellsOf(
        template,
        size,
        Math.round(gap * percent),
        Math.round(margin * percent),
      )
    : [];
  const selected = open.findIndex(({ id }) => id === chosen);
  /** Gives the part that shows of a picture. */
  const viewOf = (index: number) => views.get(open[index].id) ?? CENTERED;
  const layout: Layout = {
    size,
    background,
    round: round * percent,
    tiles: cells.map((to, source) => ({
      source,
      to,
      from: coverRect(open[source].look, to, viewOf(source)),
    })),
  };

  /** Changes which part of a picture shows. */
  const setView = (index: number, view: View) =>
    setViews((now) => new Map(now).set(open[index].id, view));
  /** Moves a picture by a number of pixels on the screen. */
  const follow = (event: PointerEvent, index: number) => {
    if (!drag.current) return;
    const { x, y, view } = drag.current;
    const box = event.currentTarget.getBoundingClientRect();
    setView(
      index,
      pushView(
        view,
        open[index].look,
        cells[index],
        (event.clientX - x) / box.width,
        (event.clientY - y) / box.height,
      ),
    );
  };
  /** Swaps the chosen picture with the next one. */
  const swap = () => {
    const [a, b] = [open[selected], open[(selected + 1) % open.length]];
    pictures.arrange((entries) =>
      entries.map((entry) =>
        entry.id === a.id ? b : entry.id === b.id ? a : entry,
      ),
    );
  };
  /** Puts the pictures into another order by chance. */
  const shuffle = () =>
    pictures.arrange((entries) =>
      entries
        .map((entry) => ({ entry, at: Math.random() }))
        .toSorted((a, b) => a.at - b.at)
        .map(({ entry }) => entry),
    );
  /** Makes the picture at its full size. */
  const run = async () => {
    const made = await runJob("compose", {
      sources: open.map(({ file, page }) => ({ file, page })),
      layout,
      recipe: { format, quality: format === "png" ? 100 : 92 },
    });
    return [{ ...made, name: `collage.${made.format}` }];
  };

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop the photos for your collage"
        makeSample={makeSamplePictures}
      />
    );

  return (
    <div className="space-y-5">
      <OptionBar>
        <InlineSelect
          label="Shape"
          value={shape}
          options={SHAPES}
          onChange={setShape}
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={open.length < 2}
          onClick={shuffle}
        >
          <Shuffle aria-hidden="true" />
          Shuffle
        </Button>
      </OptionBar>
      <div
        role="group"
        aria-label="Layouts"
        className="flex gap-2 overflow-x-auto p-1 pb-2"
      >
        {templates.map((own, index) => (
          <button
            key={JSON.stringify(own)}
            type="button"
            aria-label={`Layout ${index + 1}: ${own.way} of ${own.counts.join(", ")}`}
            aria-pressed={own === template}
            onClick={() => setPicked(index)}
            className={cn(
              "shrink-0 cursor-pointer rounded-md border border-border bg-surface p-1.5 text-border-strong hover:text-muted",
              own === template &&
                "border-accent bg-accent-soft text-accent hover:text-accent",
            )}
          >
            <TemplateIcon template={own} ratio={ratio} />
          </button>
        ))}
      </div>
      {template && (
        <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-4">
          <div
            className="relative touch-pinch-zoom select-none"
            style={{
              aspectRatio: `${size.width} / ${size.height}`,
              width: `min(100%, calc(60vh * ${ratio}))`,
            }}
          >
            <TilesCanvas
              pictures={open}
              layout={layout}
              longest={1200}
              className="block size-full"
            />
            {cells.map((cell, index) => (
              <button
                key={open[index].id}
                type="button"
                aria-pressed={index === selected}
                aria-label={`${titleOf(open[index])}. Drag or use the arrow keys to move it inside of its place.`}
                onPointerDown={(event) => {
                  if (event.button !== 0 || !event.isPrimary) return;
                  setChosen(open[index].id);
                  event.currentTarget.setPointerCapture(event.pointerId);
                  drag.current = {
                    x: event.clientX,
                    y: event.clientY,
                    view: viewOf(index),
                  };
                }}
                onPointerMove={(event) => follow(event, index)}
                onPointerUp={() => {
                  drag.current = null;
                }}
                onPointerCancel={() => {
                  drag.current = null;
                }}
                onClick={() => setChosen(open[index].id)}
                onKeyDown={(event) => {
                  const way = {
                    ArrowLeft: [-0.02, 0],
                    ArrowRight: [0.02, 0],
                    ArrowUp: [0, -0.02],
                    ArrowDown: [0, 0.02],
                  }[event.key];
                  if (!way) return;
                  event.preventDefault();
                  setView(
                    index,
                    pushView(
                      viewOf(index),
                      open[index].look,
                      cell,
                      way[0],
                      way[1],
                    ),
                  );
                }}
                className={cn(
                  "absolute cursor-move touch-none -outline-offset-2",
                  index === selected && "outline-3 outline-accent",
                )}
                style={{
                  left: `${(cell.x / size.width) * 100}%`,
                  top: `${(cell.y / size.height) * 100}%`,
                  width: `${(cell.width / size.width) * 100}%`,
                  height: `${(cell.height / size.height) * 100}%`,
                }}
              />
            ))}
          </div>
        </div>
      )}
      {selected >= 0 ? (
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="w-64 max-w-full">
            <Slider
              label="Zoom of the marked photo"
              unit="×"
              min={1}
              max={4}
              step={0.05}
              value={viewOf(selected).zoom}
              onChange={(zoom) =>
                setView(selected, { ...viewOf(selected), zoom })
              }
            />
          </div>
          {open.length > 1 && (
            <Button variant="secondary" size="sm" onClick={swap}>
              <ArrowLeftRight aria-hidden="true" />
              Swap with the next
            </Button>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted">
          Drag a photo to choose the part that shows. Click it to zoom in.
        </p>
      )}
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-3">
        <Slider
          label="Space between"
          unit="%"
          min={0}
          max={10}
          step={0.5}
          value={gap}
          onChange={setGap}
        />
        <Slider
          label="Space around"
          unit="%"
          min={0}
          max={10}
          step={0.5}
          value={margin}
          onChange={setMargin}
        />
        <Slider
          label="Rounded corners"
          unit="%"
          min={0}
          max={15}
          step={0.5}
          value={round}
          onChange={setRound}
        />
      </div>
      <OptionBar>
        <ColorChoice
          label="Background"
          value={background}
          colors={COLORS}
          onChange={setBackground}
        />
        <InlineSelect
          label="Longest side"
          value={side}
          options={SIZES}
          onChange={setSide}
        />
      </OptionBar>
      {all.length > MOST && (
        <p className="text-sm text-warning">
          A collage takes up to {MOST} photos. The others are left out.
        </p>
      )}
      <SaveWork
        work={JSON.stringify([open.map(({ id }) => id), layout, format])}
        run={open.length > 0 && !isOpening ? run : undefined}
        onClear={pictures.clear}
        clearLabel="Start over"
      >
        <FormatSelect value={format} onChange={setFormat} without={["same"]} />
      </SaveWork>
      <PictureOrder pictures={pictures} />
      <PictureDrop pictures={pictures} title="Add more photos" compact />
    </div>
  );
};

export default CollageMaker;
