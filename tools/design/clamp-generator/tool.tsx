"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { round } from "@/lib/color";
import { readNumber } from "@/lib/money";

import { CodeOutput } from "../_kit/code-output";
import {
  clampValue,
  sizeAt,
  type Fluid,
  type FluidFormat,
} from "../_kit/fluid";
import { Slider } from "../_kit/slider";
import {
  PRESETS,
  PROPERTIES,
  SAFARI_ZOOM,
  SAMPLE_SCREENS,
  worstZoom,
  type Property,
} from "./logic";

const UNITS = [
  { value: "rem", label: "rem" },
  { value: "px", label: "px" },
] as const;

const FOLLOWS = [
  { value: "vw", label: "Screen" },
  { value: "cqi", label: "Container" },
] as const;

const FIELDS = [
  { key: "minSize", label: "Size on small screens", min: 0, max: 1000 },
  { key: "maxSize", label: "Size on large screens", min: 0, max: 1000 },
  { key: "minScreen", label: "Small screen", min: 100, max: 5000 },
  { key: "maxScreen", label: "Large screen", min: 100, max: 5000 },
] as const;

/** Size of the graph. */
const WIDE = 600;
const TALL = 160;
/** Widest screen in the preview. */
const WIDEST = 1920;
const NARROWEST = 280;

/** Draws how the size follows the width, with a dot at the chosen width. */
const Graph = ({ fluid, screen }: { fluid: Fluid; screen: number }) => {
  const top = Math.max(fluid.minSize, fluid.maxSize) * 1.15 || 1;
  /** Turns a width into a position from the left. */
  const x = (width: number) =>
    ((width - NARROWEST) / (WIDEST - NARROWEST)) * WIDE;
  /** Turns a size into a position from the top. */
  const y = (size: number) => TALL - (size / top) * TALL;
  const corners = [NARROWEST, fluid.minScreen, fluid.maxScreen, WIDEST]
    .filter((width) => width >= NARROWEST && width <= WIDEST)
    .map((width) => `${x(width)} ${y(sizeAt(fluid, width))}`);

  return (
    <svg
      viewBox={`-8 -8 ${WIDE + 16} ${TALL + 16}`}
      className="block w-full overflow-visible"
      role="img"
      aria-label={`Graph: ${fluid.minSize}px up to a width of ${fluid.minScreen}px, then a straight line to ${fluid.maxSize}px at ${fluid.maxScreen}px`}
    >
      <path d={`M0 ${TALL}H${WIDE}`} className="stroke-border-strong" />
      <path
        d={`M${x(screen)} 0V${TALL}`}
        className="stroke-border-strong"
        strokeDasharray="4 4"
      />
      <path
        d={`M${corners.join("L")}`}
        fill="none"
        className="stroke-accent"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle
        cx={x(screen)}
        cy={y(sizeAt(fluid, screen))}
        r={7}
        className="fill-accent stroke-surface"
        strokeWidth={2}
      />
    </svg>
  );
};

/** Writes a CSS clamp() for a size that grows with the screen. */
const ClampGenerator = () => {
  const [texts, setTexts] = useState({
    minSize: "32",
    maxSize: "64",
    minScreen: "360",
    maxScreen: "1280",
  });
  const [property, setProperty] = useState<Property>("font-size");
  const [unit, setUnit] = useState<FluidFormat["unit"]>("rem");
  const [follows, setFollows] = useState<FluidFormat["follows"]>("vw");
  const [rootText, setRootText] = useState("16");
  const [screen, setScreen] = useState(820);

  const isText = property === "font-size";
  const inputs = FIELDS.map(({ key, min, max }) => ({
    key,
    ...readNumber(texts[key], { min: isText ? Math.max(min, 1) : min, max }),
  }));
  const rootInput = readNumber(rootText, { min: 1, max: 100 });
  const [minSize, maxSize, minScreen, maxScreen] = inputs.map(
    ({ value }) => value,
  );
  const swapped =
    minScreen !== undefined &&
    maxScreen !== undefined &&
    maxScreen <= minScreen;
  const fluid: Fluid | undefined =
    minSize !== undefined &&
    maxSize !== undefined &&
    minScreen !== undefined &&
    maxScreen !== undefined &&
    rootInput.value !== undefined &&
    !swapped
      ? { minSize, maxSize, minScreen, maxScreen }
      : undefined;
  const zoom = fluid && isText ? worstZoom(fluid) : undefined;
  const inSafari = zoom && worstZoom(fluid!, SAFARI_ZOOM);
  const place = follows === "vw" ? "screen" : "container";
  const now = fluid ? round(sizeAt(fluid, screen), 1) : 0;

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Ready-made sizes"
        className="flex flex-wrap gap-2"
      >
        {PRESETS.map((preset) => (
          <Button
            key={preset.name}
            variant="secondary"
            size="sm"
            onClick={() => {
              setProperty(preset.property);
              setTexts({
                ...texts,
                minSize: String(preset.minSize),
                maxSize: String(preset.maxSize),
              });
            }}
          >
            {preset.name}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {FIELDS.map(({ key, label }, index) => (
          <NumberField
            key={key}
            label={
              follows === "cqi" ? label.replace("screen", "container") : label
            }
            suffix="px"
            value={texts[key]}
            onChange={(text) => setTexts({ ...texts, [key]: text })}
            error={
              inputs[index].error ??
              (key === "maxScreen" && swapped
                ? "Must be wider than the small one"
                : undefined)
            }
          />
        ))}
      </div>
      {fluid ? (
        <>
          <CodeOutput
            label="CSS"
            code={`${property}: ${clampValue(fluid, {
              unit,
              follows,
              root: rootInput.value!,
            })};`}
          />
          <div className="space-y-5 rounded-card border border-border-strong p-4 sm:p-6">
            <div className="flex h-36 items-center overflow-hidden">
              {isText ? (
                <p
                  className="leading-tight font-semibold whitespace-nowrap"
                  style={{ fontSize: now }}
                >
                  Morning market
                </p>
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-20 max-w-full items-stretch"
                >
                  <span className="w-12 shrink-0 rounded-md bg-stone-400" />
                  <span
                    className="border-y border-dashed border-accent bg-accent-soft"
                    style={{ width: now }}
                  />
                  <span className="w-12 shrink-0 rounded-md bg-stone-400" />
                </div>
              )}
            </div>
            <p role="status" className="text-sm">
              <span className="font-medium">{now}px</span> on a {place} {screen}
              px wide
            </p>
            <Graph fluid={fluid} screen={screen} />
            <Slider
              label={`Width of the ${place}`}
              unit="px"
              min={NARROWEST}
              max={WIDEST}
              step={10}
              value={screen}
              onChange={setScreen}
            />
          </div>
          {zoom && (
            <p
              role="status"
              className="rounded-lg border border-border bg-surface-muted p-4 text-sm"
            >
              <span className="font-medium">Zoom check: </span>
              {zoom.gain >= 2
                ? inSafari && inSafari.gain < 2
                  ? `visitors can enlarge this text to at least 200% in Chrome, Edge and Firefox, as accessibility rules ask. Safari on a Mac zooms in less far and reaches ${Math.round(inSafari.gain * 100)}% on a ${place} ${inSafari.screen}px wide.`
                  : "visitors can enlarge this text to at least 200% by zooming in, as accessibility rules ask."
                : `on a ${place} ${zoom.screen}px wide, zooming in enlarges this text to ${Math.round(zoom.gain * 100)}% at most. Accessibility rules ask for 200%. Bring the two sizes closer together: up to 2.5 times is enough in most browsers.`}
            </p>
          )}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm tabular-nums">
              <caption className="sr-only">
                Size at common {place} widths
              </caption>
              <thead className="bg-surface-muted text-left text-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Width
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Size
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {SAMPLE_SCREENS.map((width) => (
                  <tr key={width}>
                    <td className="px-3 py-2">{width}px</td>
                    <td className="px-3 py-2">
                      {round(sizeAt(fluid, width), 2)}px
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p role="status" className="text-sm text-muted">
          Fill in all sizes and widths to get the code.
        </p>
      )}
      <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField
          label="Property"
          options={PROPERTIES}
          value={property}
          onChange={(value) => setProperty(value as Property)}
        />
        <NumberField
          label="Root font size"
          suffix="px"
          value={rootText}
          onChange={setRootText}
          error={rootInput.error}
        />
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Unit</p>
          <SegmentedControl
            label="Unit"
            options={UNITS}
            value={unit}
            onChange={setUnit}
          />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Grows with</p>
          <SegmentedControl
            label="Grows with"
            options={FOLLOWS}
            value={follows}
            onChange={setFollows}
          />
        </div>
      </div>
    </div>
  );
};

export default ClampGenerator;
