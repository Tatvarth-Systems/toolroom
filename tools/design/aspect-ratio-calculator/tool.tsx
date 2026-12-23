"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { round } from "@/lib/color";
import { readNumber } from "@/lib/money";
import { cn } from "@/lib/utils";

import { CodeOutput } from "../_kit/code-output";
import {
  cropTo,
  frameFor,
  NAMED,
  nearest,
  otherSide,
  simplify,
  type Reshape,
  type Size,
} from "./logic";

const METHODS = [
  { value: "crop", label: "Crop" },
  { value: "bars", label: "Add bars" },
] as const;

const EXAMPLES = [
  { name: "Full HD", width: 1920, height: 1080 },
  { name: "4K", width: 3840, height: 2160 },
  { name: "Phone photo", width: 4032, height: 3024 },
  { name: "Camera photo", width: 6000, height: 4000 },
  { name: "Story", width: 1080, height: 1920 },
  { name: "Square post", width: 1080, height: 1080 },
] as const;

const LIMITS = { exclusiveMin: true, max: 1_000_000 };

/** Below this, numbers are taken for a ratio and not for pixels. */
const SMALLEST_PICTURE = 32;

/** Writes a size, e.g. "1,920 × 1,080". */
const sizeText = ({ width, height }: Size): string =>
  `${width.toLocaleString("en-US")} × ${height.toLocaleString("en-US")}`;

/** Draws the picture and its new outline over each other. */
const ShapeDrawing = ({
  picture,
  target,
}: {
  picture: Size;
  target: Reshape;
}) => {
  const outer = {
    width: Math.max(picture.width, target.width),
    height: Math.max(picture.height, target.height),
  };
  const scale = Math.min(320 / outer.width, 220 / outer.height);
  /** Returns the place of a rectangle in the middle of the drawing. */
  const box = ({ width, height }: Size) => ({
    x: ((outer.width - width) * scale) / 2,
    y: ((outer.height - height) * scale) / 2,
    width: width * scale,
    height: height * scale,
  });
  return (
    <svg
      viewBox={`-2 -2 ${outer.width * scale + 4} ${outer.height * scale + 4}`}
      width={outer.width * scale + 4}
      height={outer.height * scale + 4}
      className="mx-auto block h-auto max-w-full"
      role="img"
      aria-label={`The picture, ${sizeText(picture)}, and its new outline, ${sizeText(target)}`}
    >
      <rect {...box(picture)} className="fill-sky-300" />
      <rect
        {...box(target)}
        className="fill-none stroke-accent"
        strokeWidth={3}
      />
    </svg>
  );
};

/** Finds the ratio of a size, resizes without stretching and works out crops. */
const AspectRatioCalculator = () => {
  const [texts, setTexts] = useState({ width: "1920", height: "1080" });
  const [target, setTarget] = useState<{
    side: "width" | "height";
    text: string;
  }>({ side: "width", text: "1280" });
  const [even, setEven] = useState(false);
  const [shapeName, setShapeName] = useState("1:1");
  const [method, setMethod] = useState<"crop" | "bars">("crop");

  const width = readNumber(texts.width, LIMITS);
  const height = readNumber(texts.height, LIMITS);
  const size: Size | undefined =
    width.value !== undefined && height.value !== undefined
      ? { width: width.value, height: height.value }
      : undefined;
  const wish = readNumber(target.text, LIMITS);
  const partner =
    size && wish.value !== undefined
      ? String(otherSide(size, target.side, wish.value, even))
      : "";
  const ratio = size && simplify(size);
  const match = size && nearest(size);
  const shape = NAMED.find(({ name }) => name === shapeName)!;
  // A crop needs a size in pixels, not a bare ratio such as 1.85 × 1 or 16 × 9.
  const pixels =
    size && Object.values(size).every((side) => side >= SMALLEST_PICTURE)
      ? { width: Math.round(size.width), height: Math.round(size.height) }
      : undefined;
  const reshaped =
    pixels && (method === "crop" ? cropTo : frameFor)(pixels, shape);

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-5 sm:max-w-md">
          {(["width", "height"] as const).map((side) => (
            <NumberField
              key={side}
              label={side === "width" ? "Width" : "Height"}
              value={texts[side]}
              onChange={(text) => setTexts({ ...texts, [side]: text })}
              error={(side === "width" ? width : height).error}
            />
          ))}
        </div>
        <div
          role="group"
          aria-label="Examples"
          className="flex flex-wrap gap-2"
        >
          {EXAMPLES.map(({ name, ...example }) => (
            <button
              key={name}
              type="button"
              onClick={() =>
                setTexts({
                  width: String(example.width),
                  height: String(example.height),
                })
              }
              className="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-left text-sm hover:border-border-strong"
            >
              {name}
              <span className="block text-xs text-muted tabular-nums">
                {example.width} × {example.height}
              </span>
            </button>
          ))}
        </div>
        <div
          role="status"
          className="rounded-lg border border-border bg-surface-muted p-5"
        >
          {ratio && match ? (
            <>
              <p className="font-display text-3xl font-semibold tabular-nums">
                {ratio.width}:{ratio.height}
              </p>
              <p className="mt-1 text-sm text-muted">
                {round(ratio.width / ratio.height, 4)}:1.{" "}
                {Math.abs(match.off) < 0.01
                  ? `${[`${ratio.width}:${ratio.height}`, `${ratio.width / ratio.height}:1`].includes(match.shape.name) ? "Used" : `Known as ${match.shape.name}, used`} for: ${match.shape.use}.`
                  : `Closest common shape: ${match.shape.name}, which is ${Math.abs(match.off)}% ${match.off > 0 ? "narrower" : "wider"}.`}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">
              Enter a width and a height to see the ratio.
            </p>
          )}
        </div>
      </div>
      <div className="space-y-4 border-t border-border pt-6">
        <h2 className="text-lg font-semibold">Resize without stretching</h2>
        <div className="grid grid-cols-2 gap-5 sm:max-w-md">
          {(["width", "height"] as const).map((side) => (
            <NumberField
              key={side}
              label={side === "width" ? "New width" : "New height"}
              suffix="px"
              value={target.side === side ? target.text : partner}
              onChange={(text) => setTarget({ side, text })}
              error={target.side === side ? wish.error : undefined}
            />
          ))}
        </div>
        <Checkbox
          label="Even numbers only, as most video formats need"
          checked={even}
          onChange={(event) => setEven(event.target.checked)}
        />
      </div>
      <div className="space-y-5 border-t border-border pt-6">
        <h2 className="text-lg font-semibold">Change to another shape</h2>
        <div
          role="group"
          aria-label="New shape"
          className="flex flex-wrap gap-2"
        >
          {NAMED.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === shapeName}
              onClick={() => setShapeName(name)}
              className={cn(
                "cursor-pointer rounded-lg border px-3 py-1.5 text-sm tabular-nums",
                name === shapeName
                  ? "border-ring bg-accent-soft font-medium"
                  : "border-border hover:border-border-strong",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <SegmentedControl
          label="Method"
          options={METHODS}
          value={method}
          onChange={setMethod}
        />
        {pixels && reshaped ? (
          <div className="grid items-center gap-6 rounded-lg border border-border p-5 sm:grid-cols-2">
            <ShapeDrawing picture={pixels} target={reshaped} />
            <div role="status" className="space-y-1 text-sm">
              <p className="font-display text-2xl font-semibold tabular-nums">
                {sizeText(reshaped)}
              </p>
              <p className="text-muted">
                {!reshaped.across && !reshaped.down
                  ? "The picture already has this shape."
                  : method === "crop"
                    ? `${reshaped.across ? `Cut ${reshaped.across.toLocaleString("en-US")}px from the width` : `Cut ${reshaped.down.toLocaleString("en-US")}px from the height`}. ${round((1 - (reshaped.width * reshaped.height) / (pixels.width * pixels.height)) * 100, 1)}% of the picture is lost.`
                    : `Add ${(reshaped.across || reshaped.down).toLocaleString("en-US")}px to the ${reshaped.across ? "width, half on the left and half on the right" : "height, half above and half below"}.`}
              </p>
              <p className="text-muted">
                {shape.name} is used for: {shape.use}.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Enter the size of a picture in pixels at the top to see the result.
          </p>
        )}
      </div>
      {ratio && (
        <CodeOutput
          label="CSS"
          code={`aspect-ratio: ${ratio.width} / ${ratio.height};`}
        />
      )}
    </div>
  );
};

export default AspectRatioCalculator;
