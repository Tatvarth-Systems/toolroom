"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Download, Shuffle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";

import { CodeOutput } from "../_kit/code-output";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import {
  blobSvg,
  blobValue,
  cornersValue,
  innerCorners,
  randomBlob,
  type Blob,
  type Corners,
  type Unit,
} from "./logic";

const MODES = [
  { value: "corners", label: "Corners" },
  { value: "blob", label: "Blob" },
] as const;

const UNITS = [
  { value: "px", label: "Pixels" },
  { value: "%", label: "Percent" },
] as const satisfies readonly { value: Unit; label: string }[];

const CORNER_NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];

const SIDES = [
  { side: "top", name: "top" },
  { side: "right", name: "right" },
  { side: "bottom", name: "bottom" },
  { side: "left", name: "left" },
] as const satisfies readonly { side: keyof Blob; name: string }[];

type Rounded = { corners: Corners; unit: Unit };

const PRESETS: readonly Preset<Rounded>[] = [
  { name: "Card", value: { corners: [20, 20, 20, 20], unit: "px" } },
  { name: "Pill", value: { corners: [999, 999, 999, 999], unit: "px" } },
  { name: "Ellipse", value: { corners: [50, 50, 50, 50], unit: "%" } },
  { name: "Tab", value: { corners: [24, 24, 0, 0], unit: "px" } },
  { name: "Leaf", value: { corners: [0, 90, 0, 90], unit: "px" } },
  { name: "Chat", value: { corners: [28, 28, 28, 4], unit: "px" } },
];

/** Returns where the handle of a side sits, in percent of the box. */
const handleAt = (blob: Blob, side: keyof Blob) => {
  if (side === "top") return { left: `${blob.top}%`, top: "0%" };
  if (side === "bottom") return { left: `${blob.bottom}%`, top: "100%" };
  return { left: side === "left" ? "0%" : "100%", top: `${blob[side]}%` };
};

/** Shapes the corners of a box, or bends it into a blob with four handles. */
const BorderRadiusGenerator = () => {
  const [mode, setMode] = useState<"corners" | "blob">("corners");
  const [{ corners, unit }, setRounded] = useState(PRESETS[0].value);
  const [linked, setLinked] = useState(true);
  const [gap, setGap] = useState(12);
  const [blob, setBlob] = useState<Blob>({
    top: 32,
    right: 38,
    bottom: 64,
    left: 58,
  });
  const [color, setColor] = useState("#0f766e");
  const area = useRef<HTMLDivElement>(null);

  const nested = mode === "corners" && unit === "px" && gap > 0;
  const inner = cornersValue(innerCorners(corners, gap), "px");
  const value = mode === "blob" ? blobValue(blob) : cornersValue(corners, unit);
  const code = nested
    ? `border-radius: ${value};\n\n/* Box inside, ${gap}px from the edge */\nborder-radius: ${inner};`
    : `border-radius: ${value};`;

  /** Changes one corner, or all of them while they are linked. */
  const changeCorner = (index: number, next: number) => {
    const [a, b, c, d] = corners.map((old, i) =>
      linked || i === index ? next : old,
    );
    setRounded({ corners: [a, b, c, d], unit });
  };

  /** Switches the unit and keeps the numbers inside its range. */
  const changeUnit = (next: Unit) => {
    const [a, b, c, d] = corners.map((old) =>
      Math.min(old, next === "%" ? 50 : 200),
    );
    setRounded({ corners: [a, b, c, d], unit: next });
  };

  /** Moves the meeting point of a side, from 0 to 100. */
  const moveSide = (side: keyof Blob, next: number) =>
    setBlob({ ...blob, [side]: Math.round(Math.min(100, Math.max(0, next))) });

  /** Follows the pointer along a side while it is held down. */
  const drag = (event: PointerEvent, side: keyof Blob) => {
    const box = area.current?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    moveSide(
      side,
      side === "top" || side === "bottom"
        ? ((event.clientX - box.left) / box.width) * 100
        : ((event.clientY - box.top) / box.height) * 100,
    );
  };

  /** Moves a handle with the arrow keys. */
  const nudge = (event: KeyboardEvent, side: keyof Blob) => {
    const step = {
      ArrowLeft: -2,
      ArrowUp: -2,
      ArrowRight: 2,
      ArrowDown: 2,
    }[event.key];
    if (!step) return;
    event.preventDefault();
    moveSide(side, blob[side] + step);
  };

  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Kind of shape"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      <div className="grid h-80 place-items-center overflow-hidden rounded-card border border-border-strong bg-surface-muted">
        <div
          ref={area}
          className={mode === "blob" ? "relative size-60" : "h-48 w-64 sm:w-80"}
          style={
            mode === "corners"
              ? {
                  borderRadius: value,
                  backgroundColor: color,
                  padding: nested ? gap : 0,
                }
              : undefined
          }
        >
          {nested && (
            <div
              className="size-full bg-white/85"
              style={{ borderRadius: inner }}
            />
          )}
          {mode === "blob" && (
            <>
              <div className="absolute inset-0 border border-dashed border-border-strong" />
              <div
                className="absolute inset-0"
                style={{ borderRadius: value, backgroundColor: color }}
              />
              {SIDES.map(({ side, name }) => (
                <button
                  key={side}
                  type="button"
                  aria-label={`Handle on the ${name}, at ${blob[side]}%. Drag it or use the arrow keys.`}
                  className="absolute size-7 -translate-1/2 cursor-grab touch-none rounded-full border-2 border-white bg-stone-900 shadow-md active:cursor-grabbing"
                  style={handleAt(blob, side)}
                  onPointerDown={(event) =>
                    event.currentTarget.setPointerCapture(event.pointerId)
                  }
                  onPointerMove={(event) => drag(event, side)}
                  onKeyDown={(event) => nudge(event, side)}
                />
              ))}
            </>
          )}
        </div>
      </div>
      {mode === "corners" ? (
        <>
          <PresetRow
            presets={PRESETS}
            look={(preset) => ({
              backgroundColor: color,
              borderColor: "transparent",
              // The sample is about half the real size.
              borderRadius: preset.corners
                .map((c) => (preset.unit === "%" ? `${c}%` : `${c / 2}px`))
                .join(" "),
            })}
            onPick={(next) => {
              setRounded(next);
              setLinked(new Set(next.corners).size === 1);
            }}
          />
          <div className="flex flex-wrap items-center gap-4">
            <SegmentedControl
              label="Unit"
              options={UNITS}
              value={unit}
              onChange={changeUnit}
            />
            <Checkbox
              label="Same for all corners"
              checked={linked}
              onChange={(event) => {
                setLinked(event.target.checked);
                if (event.target.checked) {
                  const [first] = corners;
                  setRounded({ corners: [first, first, first, first], unit });
                }
              }}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {(linked ? ["All corners"] : CORNER_NAMES).map((name, index) => (
              <Slider
                key={name}
                label={name}
                unit={unit}
                min={0}
                max={unit === "%" ? 50 : 200}
                value={corners[index]}
                onChange={(next) => changeCorner(index, next)}
              />
            ))}
            {unit === "px" && (
              <Slider
                label="Space around a box inside"
                unit="px"
                min={0}
                max={48}
                value={gap}
                onChange={setGap}
              />
            )}
          </div>
        </>
      ) : (
        <Button onClick={() => setBlob(randomBlob(Math.random))}>
          <Shuffle aria-hidden="true" />
          Surprise me
        </Button>
      )}
      <ColorField
        label="Color in the preview"
        value={color}
        onChange={setColor}
        className="sm:max-w-xs"
      />
      <CodeOutput label="CSS" code={code}>
        {mode === "blob" && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              downloadText(
                blobSvg(blob, 400, 400, color),
                "blob.svg",
                "image/svg+xml",
              )
            }
          >
            <Download aria-hidden="true" />
            SVG
          </Button>
        )}
      </CodeOutput>
    </div>
  );
};

export default BorderRadiusGenerator;
