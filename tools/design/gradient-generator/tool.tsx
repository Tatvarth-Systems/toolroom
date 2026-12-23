"use client";

import { useState } from "react";
import { ArrowLeftRight, Plus, Shuffle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { useHydrated } from "@/lib/use-hydrated";
import { useHash } from "@/tools/time/_kit/use-hash";

import { CodeOutput } from "../_kit/code-output";
import { fillConic, fillLinear, fillRadial } from "../_kit/gradient-canvas";
import { ImageDownload } from "../_kit/image-size";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import { baseFrom, buildPalette } from "../palette-generator/logic";
import {
  addStop,
  denseStops,
  gradientCss,
  gradientValue,
  MAX_STOPS,
  PREFIX,
  readGradient,
  reverseStops,
  writeGradient,
  type Gradient,
  type Mix,
  type Shape,
  type Stop,
} from "./logic";

const SHAPES = [
  { value: "linear", label: "Linear" },
  { value: "radial", label: "Radial" },
  { value: "conic", label: "Conic" },
] as const satisfies readonly { value: Shape; label: string }[];

const MIXES = [
  { value: "oklab", label: "Even (OKLab)" },
  { value: "oklch", label: "Vivid (OKLCH)" },
  { value: "srgb", label: "Classic (sRGB)" },
] as const satisfies readonly { value: Mix; label: string }[];

/** Spreads colors evenly over a gradient. */
const spread = (...colors: string[]): Stop[] =>
  colors.map((color, index) => ({
    color,
    at: Math.round((index / (colors.length - 1)) * 100),
  }));

const START: Gradient = {
  shape: "linear",
  angle: 120,
  x: 50,
  y: 50,
  mix: "oklab",
  stops: spread("#0f766e", "#5eb58a", "#f9d976"),
};

const PRESETS: readonly Preset<Stop[]>[] = [
  { name: "Lagoon", value: START.stops as Stop[] },
  { name: "Terracotta", value: spread("#7c2d12", "#ea7a3c", "#fbd9a5") },
  { name: "Monsoon", value: spread("#1e2a44", "#4b6c91", "#b8cbd6") },
  { name: "Marigold", value: spread("#d9480f", "#ffc531") },
  { name: "Jamun", value: spread("#2e1065", "#86198f", "#fb7185") },
  { name: "Mint tea", value: spread("#d9f2e0", "#8fd0b8") },
  { name: "Night bus", value: spread("#0b1020", "#28306b", "#e2558f") },
];

/** Builds a CSS gradient with a live preview, code, a picture and a link to share. */
const GradientGenerator = () => {
  const hash = useHash(PREFIX);
  const hydrated = useHydrated();
  const [edited, setEdited] = useState<Gradient>();
  const gradient = edited ?? readGradient(hash) ?? START;
  const { shape, angle, x, y, mix, stops } = gradient;

  /** Changes part of the gradient and keeps the page address up to date. */
  const change = (part: Partial<Gradient>) => {
    const next = { ...gradient, ...part };
    setEdited(next);
    window.history.replaceState(null, "", `#${writeGradient(next)}`);
  };

  /** Changes one stop. */
  const changeStop = (index: number, part: Partial<Stop>) =>
    change({
      stops: stops.map((stop, i) =>
        i === index ? { ...stop, ...part } : stop,
      ),
    });

  /** Draws the same gradient on a canvas. */
  const draw = (
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) => {
    const dense = denseStops(gradient);
    if (shape === "linear") fillLinear(context, width, height, angle, dense);
    else if (shape === "radial")
      fillRadial(context, width, height, { x, y }, dense, true);
    else fillConic(context, width, height, angle, { x, y }, dense);
  };

  return (
    <div className="space-y-6">
      <div
        role="img"
        aria-label="Preview of the gradient"
        className="h-56 rounded-card border border-border-strong sm:h-72"
        style={{ background: gradientValue(gradient) }}
      />
      <PresetRow
        presets={PRESETS}
        look={(value) => ({
          background: gradientValue({ ...START, angle: 90, stops: value }),
        })}
        onPick={(value) => change({ stops: value })}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-8">
        <div className="space-y-5">
          <SegmentedControl
            label="Shape"
            options={SHAPES}
            value={shape}
            onChange={(next) => change({ shape: next })}
          />
          {shape !== "radial" && (
            <Slider
              label={shape === "conic" ? "Starting angle" : "Angle"}
              unit="°"
              min={0}
              max={360}
              value={angle}
              onChange={(next) => change({ angle: next })}
            />
          )}
          {shape !== "linear" && (
            <>
              <Slider
                label="Center, left to right"
                unit="%"
                min={0}
                max={100}
                value={x}
                onChange={(next) => change({ x: next })}
              />
              <Slider
                label="Center, top to bottom"
                unit="%"
                min={0}
                max={100}
                value={y}
                onChange={(next) => change({ y: next })}
              />
            </>
          )}
          <SelectField
            label="How colors mix"
            options={MIXES}
            value={mix}
            onChange={(next) => change({ mix: next as Mix })}
            hint="Even avoids the grey middle that classic gradients get"
          />
        </div>
        <div className="space-y-4">
          <ul className="space-y-3">
            {stops.map((stop, index) => (
              <li
                key={index}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 gap-y-2 rounded-lg border border-border p-3 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]"
              >
                <ColorField
                  label={`Color ${index + 1}`}
                  value={stop.color}
                  onChange={(color) => changeStop(index, { color })}
                />
                <div className="max-sm:order-last max-sm:col-span-2">
                  <Slider
                    label="Position"
                    unit="%"
                    min={0}
                    max={100}
                    value={stop.at}
                    onChange={(at) => changeStop(index, { at })}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove color ${index + 1}`}
                  disabled={stops.length <= 2}
                  onClick={() =>
                    change({ stops: stops.filter((_, i) => i !== index) })
                  }
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={stops.length >= MAX_STOPS}
              onClick={() => change({ stops: addStop(gradient) })}
            >
              <Plus aria-hidden="true" />
              Add a color
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => change({ stops: reverseStops(stops) })}
            >
              <ArrowLeftRight aria-hidden="true" />
              Reverse
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                change({
                  stops: spread(
                    ...buildPalette(
                      baseFrom(Math.random(), Math.random(), Math.random()),
                      "analogous",
                    ).filter((_, index) => index % 2 === 0),
                  ),
                })
              }
            >
              <Shuffle aria-hidden="true" />
              Surprise me
            </Button>
          </div>
        </div>
      </div>
      <CodeOutput label="CSS" code={gradientCss(gradient)}>
        <CopyButton
          value={
            hydrated
              ? `${location.origin}${location.pathname}#${writeGradient(gradient)}`
              : ""
          }
          label="Copy link"
        />
      </CodeOutput>
      <ImageDownload draw={draw} filename="gradient" />
    </div>
  );
};

export default GradientGenerator;
