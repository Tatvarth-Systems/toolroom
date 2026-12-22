"use client";

import { useState } from "react";

import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

import { CodeOutput } from "../_kit/code-output";
import { LayerPicker } from "../_kit/layer-picker";
import { Slider } from "../_kit/slider";
import {
  depthLayers,
  glowLayers,
  MAX_LAYERS,
  outlineLayers,
  textShadowCss,
  textShadowValue,
  type Depth,
  type Glow,
  type Outline,
  type TextLayer,
} from "./logic";

type Effect = "layers" | "glow" | "depth" | "outline";

const EFFECTS = [
  { value: "depth", label: "3D" },
  { value: "glow", label: "Glow" },
  { value: "outline", label: "Outline" },
  { value: "layers", label: "Layers" },
] as const satisfies readonly { value: Effect; label: string }[];

const FONTS = [
  { value: "sans-serif", label: "Sans serif" },
  { value: "serif", label: "Serif" },
  { value: "monospace", label: "Monospace" },
];

/** Text and page colors that suit each effect at the start. */
const COLORS: Record<Effect, { text: string; page: string }> = {
  depth: { text: "#fff4d6", page: "#e2725b" },
  glow: { text: "#fdf4ff", page: "#1b1026" },
  outline: { text: "#ffd23f", page: "#3b8ea5" },
  layers: { text: "#292524", page: "#f5efe6" },
};

const NEW_LAYER: TextLayer = {
  x: 0,
  y: 4,
  blur: 8,
  color: "#1c1917",
  opacity: 30,
};

/** Adds shadows, glows, outlines and depth to text and writes the CSS. */
const TextShadowGenerator = () => {
  const [effect, setEffect] = useState<Effect>("depth");
  const [colors, setColors] = useState(COLORS);
  const [text, setText] = useState("Mango season");
  const [size, setSize] = useState(72);
  const [font, setFont] = useState("sans-serif");
  const [depth, setDepth] = useState<Depth>({
    length: 14,
    angle: 45,
    color: "#a63d2f",
    end: "#7a2a22",
  });
  const [glow, setGlow] = useState<Glow>({
    size: 40,
    strength: 80,
    color: "#d946ef",
  });
  const [outline, setOutline] = useState<Outline>({
    width: 3,
    color: "#17323a",
  });
  const [custom, setCustom] = useState<TextLayer[]>([
    { x: 0, y: 1, blur: 2, color: "#1c1917", opacity: 30 },
    { x: 0, y: 10, blur: 24, color: "#1c1917", opacity: 25 },
  ]);
  const [active, setActive] = useState(0);

  const selected = Math.min(active, custom.length - 1);
  const current = custom[selected];
  const color = colors[effect];
  const layers = {
    depth: () => depthLayers(depth),
    glow: () => glowLayers(glow),
    outline: () => outlineLayers(outline),
    layers: () => custom,
  }[effect]();

  /** Changes the text or page color of the current effect. */
  const recolor = (part: Partial<{ text: string; page: string }>) =>
    setColors({ ...colors, [effect]: { ...color, ...part } });

  /** Changes part of the selected layer. */
  const change = (part: Partial<TextLayer>) =>
    setCustom(
      custom.map((old, index) =>
        index === selected ? { ...old, ...part } : old,
      ),
    );

  return (
    <div className="space-y-6">
      <div
        className="grid min-h-56 place-items-center overflow-hidden rounded-card border border-border-strong p-8 sm:min-h-72"
        style={{ backgroundColor: color.page }}
      >
        <p
          className="max-w-full text-center leading-tight font-bold wrap-anywhere"
          style={{
            color: color.text,
            // Large sizes shrink on phones, so that words still fit.
            fontSize: `min(${size}px, 14vw)`,
            fontFamily: font,
            textShadow: textShadowValue(layers),
          }}
        >
          {text || "Your text"}
        </p>
      </div>
      <SegmentedControl
        label="Effect"
        options={EFFECTS}
        value={effect}
        onChange={setEffect}
      />
      {effect === "layers" && (
        <LayerPicker
          layers={custom}
          selected={selected}
          max={MAX_LAYERS}
          fresh={NEW_LAYER}
          onSelect={setActive}
          onChange={setCustom}
        />
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {effect === "depth" && (
          <>
            <Slider
              label="Depth"
              unit="px"
              min={1}
              max={60}
              value={depth.length}
              onChange={(length) => setDepth({ ...depth, length })}
            />
            <Slider
              label="Direction"
              unit="°"
              min={0}
              max={360}
              value={depth.angle}
              onChange={(angle) => setDepth({ ...depth, angle })}
            />
            <ColorField
              label="Side color"
              value={depth.color}
              onChange={(next) => setDepth({ ...depth, color: next })}
            />
            <ColorField
              label="Color at the far end"
              value={depth.end}
              onChange={(end) => setDepth({ ...depth, end })}
            />
          </>
        )}
        {effect === "glow" && (
          <>
            <Slider
              label="Size of the glow"
              unit="px"
              min={4}
              max={120}
              value={glow.size}
              onChange={(next) => setGlow({ ...glow, size: next })}
            />
            <Slider
              label="Strength"
              unit="%"
              min={5}
              max={100}
              value={glow.strength}
              onChange={(strength) => setGlow({ ...glow, strength })}
            />
            <ColorField
              label="Glow color"
              value={glow.color}
              onChange={(next) => setGlow({ ...glow, color: next })}
            />
          </>
        )}
        {effect === "outline" && (
          <>
            <Slider
              label="Width"
              unit="px"
              min={1}
              max={8}
              step={0.5}
              value={outline.width}
              onChange={(width) => setOutline({ ...outline, width })}
            />
            <ColorField
              label="Outline color"
              value={outline.color}
              onChange={(next) => setOutline({ ...outline, color: next })}
            />
          </>
        )}
        {effect === "layers" && (
          <>
            <Slider
              label="Left or right"
              unit="px"
              min={-50}
              max={50}
              value={current.x}
              onChange={(x) => change({ x })}
            />
            <Slider
              label="Up or down"
              unit="px"
              min={-50}
              max={50}
              value={current.y}
              onChange={(y) => change({ y })}
            />
            <Slider
              label="Blur"
              unit="px"
              min={0}
              max={80}
              value={current.blur}
              onChange={(blur) => change({ blur })}
            />
            <Slider
              label="Opacity"
              unit="%"
              min={0}
              max={100}
              value={current.opacity}
              onChange={(opacity) => change({ opacity })}
            />
            <ColorField
              label="Shadow color"
              value={current.color}
              onChange={(next) => change({ color: next })}
            />
          </>
        )}
        <ColorField
          label="Text color"
          value={color.text}
          onChange={(next) => recolor({ text: next })}
        />
      </div>
      <CodeOutput label="CSS" code={textShadowCss(color.text, layers)} />
      <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
        <TextField
          label="Text in the preview"
          value={text}
          onChange={setText}
          maxLength={80}
        />
        <ColorField
          label="Page in the preview"
          value={color.page}
          onChange={(page) => recolor({ page })}
        />
        <SelectField
          label="Font in the preview"
          options={FONTS}
          value={font}
          onChange={setFont}
        />
        <Slider
          label="Text size in the preview"
          unit="px"
          min={16}
          max={140}
          value={size}
          onChange={setSize}
        />
      </div>
    </div>
  );
};

export default TextShadowGenerator;
