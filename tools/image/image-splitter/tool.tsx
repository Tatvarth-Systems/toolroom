"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { reshapeRect, snapRect } from "../_kit/crop-rect";
import { FormatSelect } from "../_kit/format-options";
import { fineQuality, stemOf, type FormatChoice } from "../_kit/formats";
import { PictureCropper } from "../_kit/picture-cropper";
import { runJob } from "../_kit/run-job";
import { SaveWork } from "../_kit/save-work";
import { SinglePicture } from "../_kit/single-picture";
import { wholeOf, type Rect } from "../_kit/size-plan";
import type { OpenPicture } from "../_kit/use-pictures";
import { readWhole } from "../_kit/whole-number";
import { evenArea, MOST, nameOf, planGrid, planStrips } from "./logic";

const WAYS = [
  { value: "grid", label: "Grid" },
  { value: "strips", label: "Strips of a height" },
] as const;

const SHAPES = [
  { value: "free", label: "Whatever comes out" },
  { value: "1:1", label: "1:1, square" },
  { value: "4:5", label: "4:5, portrait" },
  { value: "3:4", label: "3:4, portrait" },
  { value: "9:16", label: "9:16, story" },
  { value: "210:297", label: "A4 page" },
] as const;

type Shape = (typeof SHAPES)[number]["value"];

const GRIDS = [
  { name: "3 × 3", columns: 3, rows: 3 },
  { name: "3 × 1", columns: 3, rows: 1 },
  { name: "2 × 2", columns: 2, rows: 2 },
  { name: "2 × 1", columns: 2, rows: 1 },
  { name: "1 × 2", columns: 1, rows: 2 },
] as const;

/** Draws the lines and numbers of the pieces over the marked area. */
const Pieces = ({
  area,
  pieces,
  isReversed,
}: {
  area: Rect;
  pieces: readonly Rect[];
  isReversed: boolean;
}) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    {pieces.map((piece, index) => (
      <span
        key={`${piece.x} ${piece.y}`}
        className="absolute flex items-center justify-center outline-1 -outline-offset-1 outline-white/90"
        style={{
          left: `${((piece.x - area.x) / area.width) * 100}%`,
          top: `${((piece.y - area.y) / area.height) * 100}%`,
          width: `${(piece.width / area.width) * 100}%`,
          height: `${(piece.height / area.height) * 100}%`,
        }}
      >
        {pieces.length <= 40 && (
          <span className="rounded-full bg-black/60 px-1.5 text-xs font-medium text-white tabular-nums">
            {isReversed ? pieces.length - index : index + 1}
          </span>
        )}
      </span>
    ))}
  </div>
);

/** Cuts one opened picture into pieces. */
const Splitter = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look } = picture;
  const size = { width: look.width, height: look.height };
  const [way, setWay] = useState<"grid" | "strips">("grid");
  const [typed, setTyped] = useState({ columns: "3", rows: "3", height: "" });
  const [shape, setShape] = useState<Shape>("free");
  const [rect, setRect] = useState<Rect>(() => wholeOf(size));
  const [isReversed, setIsReversed] = useState(false);
  const [format, setFormat] = useState<FormatChoice>("same");

  const columns = readWhole(typed.columns, 1, 20);
  const rows = readWhole(typed.rows, 1, 20);
  // A strip as high as a phone screen is a good start for a long screenshot.
  const usual = Math.min(size.height, Math.round(size.width * 1.5));
  const height = readWhole(typed.height || String(usual), 16, 100_000);

  /** Gives the shape of the whole area when each piece has a certain one. */
  const ratioFor = (own: Shape, wide = columns.value, high = rows.value) => {
    if (own === "free" || !wide || !high) return undefined;
    const [across, down] = own.split(":").map(Number);
    return (across * wide) / (down * high);
  };
  const ratio = way === "grid" ? ratioFor(shape) : undefined;
  const marked = snapRect(rect, size);
  const area =
    ratio && columns.value && rows.value
      ? evenArea(marked, columns.value, rows.value)
      : marked;
  const pieces =
    way === "strips"
      ? height.value
        ? planStrips(area, height.value)
        : []
      : columns.value &&
          rows.value &&
          area.width >= columns.value &&
          area.height >= rows.value
        ? planGrid(area, columns.value, rows.value)
        : [];
  const isTooMany = pieces.length > MOST;

  /** Fits the marked area to new settings. */
  const fit = (own: Shape, wide = columns.value, high = rows.value) => {
    const wanted = ratioFor(own, wide, high);
    if (wanted) setRect(reshapeRect(wholeOf(size), wanted, size));
  };
  /** Takes a typed number of columns or rows. */
  const type = (key: "columns" | "rows", text: string) => {
    const next = { ...typed, [key]: text };
    setTyped(next);
    fit(
      shape,
      readWhole(next.columns, 1, 20).value,
      readWhole(next.rows, 1, 20).value,
    );
  };

  /** Cuts the picture and names the pieces. */
  const run = async () => {
    const made = await runJob("split", {
      source: { file: picture.file, page: picture.page },
      pieces,
      recipe: { format, quality: fineQuality(format, look.format) },
    });
    return made.map((piece, index) => ({
      ...piece,
      name: `${nameOf(stemOf(picture.file.name), index, made.length, isReversed)}.${piece.format}`,
    }));
  };

  if (!look.preview) return null;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="How to split"
          value={way}
          options={WAYS}
          onChange={(next) => {
            setWay(next);
            // Strips start with the whole picture, a grid with its shape.
            setRect(wholeOf(size));
            if (next === "grid") fit(shape);
          }}
        />
        {way === "grid" && (
          <div
            role="group"
            aria-label="Usual grids"
            className="flex flex-wrap gap-1"
          >
            {GRIDS.map((grid) => {
              const isOn =
                columns.value === grid.columns && rows.value === grid.rows;
              return (
                <button
                  key={grid.name}
                  type="button"
                  aria-pressed={isOn}
                  aria-label={`${grid.columns} across, ${grid.rows} down`}
                  onClick={() => {
                    setTyped({
                      ...typed,
                      columns: String(grid.columns),
                      rows: String(grid.rows),
                    });
                    fit(shape, grid.columns, grid.rows);
                  }}
                  className="h-9 cursor-pointer rounded-md border border-border-strong bg-surface px-3 text-sm tabular-nums hover:bg-surface-muted aria-pressed:border-accent aria-pressed:bg-accent-soft"
                >
                  {grid.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {way === "grid" ? (
        <div className="grid max-w-md grid-cols-2 gap-4">
          <NumberField
            label="Across"
            value={typed.columns}
            error={columns.error}
            onChange={(text) => type("columns", text)}
          />
          <NumberField
            label="Down"
            value={typed.rows}
            error={rows.error}
            onChange={(text) => type("rows", text)}
          />
        </div>
      ) : (
        <NumberField
          label="Height of each strip"
          suffix="px"
          className="max-w-60"
          placeholder={String(usual)}
          value={typed.height}
          error={height.error}
          onChange={(text) => setTyped({ ...typed, height: text })}
        />
      )}
      <OptionBar>
        {way === "grid" && (
          <InlineSelect
            label="Each piece"
            value={shape}
            options={SHAPES}
            onChange={(next) => {
              setShape(next);
              if (next === "free") setRect(wholeOf(size));
              else fit(next);
            }}
          />
        )}
        <Checkbox
          label="Number from the end"
          checked={isReversed}
          onChange={(event) => setIsReversed(event.target.checked)}
        />
      </OptionBar>
      <PictureCropper
        picture={look.preview}
        size={size}
        rect={rect}
        ratio={ratio}
        onChange={setRect}
      >
        <Pieces
          area={area}
          pieces={isTooMany ? [] : pieces}
          isReversed={isReversed}
        />
      </PictureCropper>
      <p
        role="status"
        className={
          isTooMany ? "text-sm text-danger" : "text-sm text-muted tabular-nums"
        }
      >
        {isTooMany
          ? `That would be ${pieces.length} pieces. ${MOST} are possible at once.`
          : pieces.length > 0
            ? `${pieces.length} ${pieces.length === 1 ? "piece" : "pieces"} of ${way === "strips" ? "up to " : "about "}${pieces[0].width} × ${pieces[0].height} pixels`
            : "Enter how the picture should be cut."}
      </p>
      <SaveWork
        work={JSON.stringify([pieces, format, isReversed])}
        run={pieces.length > 0 && !isTooMany ? run : undefined}
        zipName={`${stemOf(picture.file.name)}-pieces.zip`}
        onClear={clear}
      >
        <FormatSelect value={format} onChange={setFormat} />
      </SaveWork>
    </div>
  );
};

/** Image Splitter: cuts a picture into a grid or into strips. */
const ImageSplitter = () => (
  <SinglePicture title="Drop the picture to split">
    {(picture, clear) => (
      <Splitter key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default ImageSplitter;
