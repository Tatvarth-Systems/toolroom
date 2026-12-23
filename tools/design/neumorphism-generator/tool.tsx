"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { contrastRatio, parseColor, readableOn } from "@/lib/color";

import { CodeOutput } from "../_kit/code-output";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import {
  edgeColor,
  roomFor,
  softCss,
  softParts,
  type Light,
  type Soft,
  type Surface,
} from "./logic";

const SURFACES = [
  { value: "raised", label: "Raised" },
  { value: "domed", label: "Domed" },
  { value: "hollow", label: "Hollow" },
  { value: "pressed", label: "Pressed" },
] as const satisfies readonly { value: Surface; label: string }[];

const LIGHTS = [
  { value: "top-left", label: "Top left" },
  { value: "top-right", label: "Top right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "bottom-right", label: "Bottom right" },
] as const satisfies readonly { value: Light; label: string }[];

const START: Soft = {
  color: "#e3e1dc",
  surface: "raised",
  light: "top-left",
  distance: 12,
  blur: 28,
  strength: 42,
  radius: 28,
};

const PRESETS: readonly Preset<string>[] = [
  { name: "Porcelain", value: START.color },
  { name: "Clay", value: "#e3c1ae" },
  { name: "Sage", value: "#c3d0bd" },
  { name: "Butter", value: "#f0dfa8" },
  { name: "Lilac", value: "#cfc6e6" },
  { name: "Slate", value: "#38414b" },
];

/** Shows a shape in the preview, with its own size and surface. */
const shapeStyle = (soft: Soft, edge: boolean) => {
  const { background, radius, shadows } = softParts(soft);
  return {
    background,
    borderRadius: radius,
    boxShadow: shadows.join(", "),
    border: edge ? `1px solid ${edgeColor(soft.color)}` : "none",
  };
};

/** Builds soft shapes that seem to grow out of the page, with matching shades. */
const NeumorphismGenerator = () => {
  const [soft, setSoft] = useState(START);
  const [edge, setEdge] = useState(false);
  const room = roomFor(soft.color);
  const text = readableOn(parseColor(soft.color)!);
  const ratio = contrastRatio(
    parseColor(text)!,
    parseColor(soft.color)!,
  ).toFixed(1);

  /** Changes part of the settings. */
  const change = (part: Partial<Soft>) => setSoft({ ...soft, ...part });

  return (
    <div className="space-y-6">
      <div
        role="img"
        aria-label="Preview with a card, a round button and a pressed field"
        className="grid h-80 place-items-center overflow-hidden rounded-card border border-border-strong"
        style={{ backgroundColor: soft.color, color: text }}
      >
        <div className="flex items-center gap-10 sm:gap-16">
          <div className="size-32 sm:size-44" style={shapeStyle(soft, edge)} />
          <div className="grid justify-items-center gap-8">
            <div
              className="grid size-16 place-items-center"
              style={shapeStyle(
                {
                  ...soft,
                  radius: 32,
                  distance: soft.distance / 2,
                  blur: soft.blur / 2,
                },
                edge,
              )}
            >
              <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
            </div>
            <div
              className="h-10 w-24 sm:w-36"
              style={shapeStyle(
                {
                  ...soft,
                  surface: "pressed",
                  radius: 20,
                  distance: soft.distance / 3,
                  blur: soft.blur / 3,
                },
                edge,
              )}
            />
          </div>
        </div>
      </div>
      <PresetRow
        presets={PRESETS}
        look={(color) => ({ backgroundColor: color })}
        onPick={(color) => change({ color })}
      />
      <SegmentedControl
        label="Surface of the large shape"
        options={SURFACES}
        value={soft.surface}
        onChange={(surface) => change({ surface })}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <ColorField
          label="Color of page and shape"
          value={soft.color}
          onChange={(color) => change({ color })}
        />
        <SelectField
          label="Light comes from"
          options={LIGHTS}
          value={soft.light}
          onChange={(light) => change({ light: light as Light })}
        />
        <Slider
          label="Distance"
          unit="px"
          min={1}
          max={40}
          value={soft.distance}
          onChange={(distance) => change({ distance })}
        />
        <Slider
          label="Blur"
          unit="px"
          min={0}
          max={90}
          value={soft.blur}
          onChange={(blur) => change({ blur })}
        />
        <Slider
          label="Strength"
          unit="%"
          min={5}
          max={100}
          value={soft.strength}
          onChange={(strength) => change({ strength })}
        />
        <Slider
          label="Corners"
          unit="px"
          min={0}
          max={90}
          value={soft.radius}
          onChange={(radius) => change({ radius })}
        />
      </div>
      {room !== "ok" && (
        <p
          role="status"
          className="rounded-lg border border-border bg-surface-muted p-4 text-sm"
        >
          {room === "too light"
            ? "This color is almost white, so the bright side can't be seen. Choose a slightly darker one."
            : "This color is almost black, so the dark side can't be seen. Choose a slightly lighter one."}
        </p>
      )}
      <div className="space-y-2">
        <Checkbox
          label="Add a visible edge for buttons and fields"
          checked={edge}
          onChange={(event) => setEdge(event.target.checked)}
        />
        <p className="text-sm text-muted">
          Text on this color: {text} gives a contrast of {ratio}:1.
        </p>
      </div>
      <CodeOutput label="CSS" code={softCss(soft, edge)} />
    </div>
  );
};

export default NeumorphismGenerator;
