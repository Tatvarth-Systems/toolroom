"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatRatio } from "@/lib/color";

import { CodeOutput } from "../_kit/code-output";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import {
  buttonContrast,
  buttonCss,
  buttonHeight,
  buttonHtml,
  type ButtonStyle,
  type Fill,
  type Shadow,
} from "./logic";

const FILLS = [
  { value: "solid", label: "Solid" },
  { value: "gradient", label: "Gradient" },
  { value: "outline", label: "Outline" },
] as const satisfies readonly { value: Fill; label: string }[];

const SHADOWS = [
  { value: "none", label: "None" },
  { value: "soft", label: "Soft glow" },
  { value: "hard", label: "Hard shadow" },
  { value: "edge", label: "Raised, like a key" },
] as const satisfies readonly { value: Shadow; label: string }[];

const WEIGHTS = [
  { value: "400", label: "Regular" },
  { value: "500", label: "Medium" },
  { value: "600", label: "Semibold" },
  { value: "700", label: "Bold" },
  { value: "800", label: "Extra bold" },
];

/** Fills in the usual values of a button. */
const button = (part: Partial<ButtonStyle>): ButtonStyle => ({
  fill: "solid",
  color: "#0f766e",
  second: "#1d4ed8",
  text: "#ffffff",
  border: 0,
  borderColor: "#1c1917",
  radius: 10,
  paddingX: 24,
  paddingY: 12,
  fontSize: 16,
  weight: 600,
  shadow: "none",
  lift: false,
  ...part,
});

const PRESETS: readonly Preset<ButtonStyle>[] = [
  { name: "Plain", value: button({}) },
  {
    name: "Block",
    value: button({
      color: "#ffd23f",
      text: "#1c1917",
      border: 3,
      radius: 0,
      weight: 800,
      shadow: "hard",
      lift: true,
    }),
  },
  {
    name: "Key",
    value: button({
      color: "#b4376b",
      radius: 14,
      weight: 700,
      shadow: "edge",
    }),
  },
  {
    name: "Twilight",
    value: button({
      fill: "gradient",
      color: "#7c3aed",
      second: "#c2255c",
      radius: 999,
      paddingX: 28,
      shadow: "soft",
      lift: true,
    }),
  },
  {
    name: "Outline",
    value: button({ fill: "outline", color: "#1e40af", border: 2, radius: 8 }),
  },
  {
    name: "Quiet",
    value: button({
      color: "#e7e5e4",
      text: "#292524",
      radius: 8,
      weight: 500,
    }),
  },
];

/** Returns the resting look of a button for the small samples. */
const sampleStyle = ({
  fill,
  color,
  second,
  border,
  borderColor,
  radius,
  shadow,
}: ButtonStyle) => ({
  background: {
    solid: color,
    gradient: `linear-gradient(135deg, ${color}, ${second})`,
    outline: "transparent",
  }[fill],
  border: border
    ? `2px solid ${fill === "outline" ? color : borderColor}`
    : "none",
  borderRadius: radius / 2,
  boxShadow: {
    none: "none",
    soft: `0 3px 8px ${color}66`,
    hard: `3px 3px 0 ${borderColor}`,
    edge: `0 3px 0 color-mix(in oklab, ${color}, #000 30%)`,
  }[shadow],
});

/** Contrast that WCAG AA asks of normal text. */
const NEEDED = 4.5;
/** Smallest height in pixels that is comfortable for a finger. */
const COMFORTABLE = 44;

/** Designs a button with all its states and writes HTML and CSS. */
const CssButtonGenerator = () => {
  const [style, setStyle] = useState(PRESETS[0].value);
  const [label, setLabel] = useState("Book a table");
  const [page, setPage] = useState("#ffffff");
  const height = buttonHeight(style);
  const contrast = buttonContrast(style);

  /** Changes part of the style. */
  const change = (part: Partial<ButtonStyle>) =>
    setStyle({ ...style, ...part });

  return (
    <div className="space-y-6">
      {/* The real code runs here, so that hover, press and focus can be tried out. */}
      <style>{buttonCss(style, ".sample-button")}</style>
      <div
        className="grid h-56 place-items-center overflow-hidden rounded-card border border-border-strong p-4"
        style={{ backgroundColor: page }}
      >
        <button type="button" className="sample-button">
          {label || "Button"}
        </button>
      </div>
      <p className="text-sm text-muted">
        Point at the button, press it, or reach it with the Tab key to see its
        states.
      </p>
      <PresetRow
        presets={PRESETS}
        look={sampleStyle}
        stage="#ffffff"
        onPick={setStyle}
      />
      <div className="flex flex-wrap items-end gap-5">
        <SegmentedControl
          label="Fill"
          options={FILLS}
          value={style.fill}
          onChange={(fill) => change({ fill })}
        />
        <Checkbox
          label="Lift under the pointer"
          checked={style.lift}
          onChange={(event) => change({ lift: event.target.checked })}
          className="h-9"
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <ColorField
          label={style.fill === "gradient" ? "First color" : "Color"}
          value={style.color}
          onChange={(color) => change({ color })}
        />
        {style.fill === "gradient" && (
          <ColorField
            label="Second color"
            value={style.second}
            onChange={(second) => change({ second })}
          />
        )}
        {style.fill !== "outline" && (
          <>
            <ColorField
              label="Text color"
              value={style.text}
              onChange={(text) => change({ text })}
            />
            <ColorField
              label="Border color"
              value={style.borderColor}
              onChange={(borderColor) => change({ borderColor })}
            />
          </>
        )}
        <SelectField
          label="Shadow"
          options={SHADOWS}
          value={style.shadow}
          onChange={(shadow) => change({ shadow: shadow as Shadow })}
        />
        <SelectField
          label="Text weight"
          options={WEIGHTS}
          value={String(style.weight)}
          onChange={(weight) => change({ weight: Number(weight) })}
        />
        <Slider
          label="Text size"
          unit="px"
          min={12}
          max={32}
          value={style.fontSize}
          onChange={(fontSize) => change({ fontSize })}
        />
        <Slider
          label="Corners"
          unit="px"
          min={0}
          max={40}
          value={style.radius}
          onChange={(radius) => change({ radius })}
        />
        <Slider
          label="Space left and right"
          unit="px"
          min={4}
          max={64}
          value={style.paddingX}
          onChange={(paddingX) => change({ paddingX })}
        />
        <Slider
          label="Space above and below"
          unit="px"
          min={2}
          max={32}
          value={style.paddingY}
          onChange={(paddingY) => change({ paddingY })}
        />
        <Slider
          label="Border width"
          unit="px"
          min={0}
          max={8}
          value={style.border}
          onChange={(border) => change({ border })}
        />
      </div>
      <ul
        role="status"
        className="space-y-1 rounded-lg border border-border bg-surface-muted p-4 text-sm"
      >
        <li>
          <span className="font-medium">
            Contrast {formatRatio(contrast)}
            {style.fill === "outline" && " on a white page"}:
          </span>{" "}
          {contrast >= NEEDED
            ? "the text is easy to read."
            : `too low for normal text, which needs ${NEEDED}:1.`}
        </li>
        <li>
          <span className="font-medium">Height {height}px:</span>{" "}
          {height >= COMFORTABLE
            ? "comfortable for a finger."
            : `fine for a mouse, but ${COMFORTABLE}px or more is easier to tap.`}
        </li>
      </ul>
      <CodeOutput label="HTML" code={buttonHtml(label || "Button")} />
      <CodeOutput label="CSS" code={buttonCss(style)} />
      <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
        <TextField
          label="Text on the button"
          value={label}
          onChange={setLabel}
          maxLength={40}
        />
        <ColorField
          label="Page in the preview"
          value={page}
          onChange={setPage}
        />
      </div>
    </div>
  );
};

export default CssButtonGenerator;
