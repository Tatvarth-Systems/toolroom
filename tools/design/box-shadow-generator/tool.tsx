"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { CodeOutput } from "../_kit/code-output";
import { LayerPicker } from "../_kit/layer-picker";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import {
  MAX_LAYERS,
  shadowCss,
  shadowValue,
  softLayers,
  type ShadowLayer,
  type SoftShadow,
} from "./logic";

const MODES = [
  { value: "soft", label: "Soft shadow" },
  { value: "layers", label: "Edit layers" },
] as const;

/** Fills in the usual values of a layer. */
const layer = (part: Partial<ShadowLayer>): ShadowLayer => ({
  x: 0,
  y: 4,
  blur: 12,
  spread: 0,
  color: "#1c1917",
  opacity: 15,
  inset: false,
  ...part,
});

const START: SoftShadow = {
  height: 44,
  strength: 32,
  sideways: 0,
  color: "#1c1917",
};

const PRESETS: readonly Preset<ShadowLayer[]>[] = [
  {
    name: "Paper",
    value: [
      layer({ y: 1, blur: 2, opacity: 14 }),
      layer({ y: 3, blur: 8, opacity: 8 }),
    ],
  },
  {
    name: "Hairline",
    value: [
      layer({ y: 0, blur: 0, spread: 1, opacity: 10 }),
      layer({ y: 8, blur: 20, spread: -6, opacity: 22 }),
    ],
  },
  {
    name: "Tucked",
    value: [layer({ y: 14, blur: 14, spread: -8, opacity: 55 })],
  },
  {
    name: "Neon sign",
    value: [
      layer({ y: 0, blur: 6, color: "#c026d3", opacity: 70 }),
      layer({ y: 0, blur: 36, color: "#c026d3", opacity: 45 }),
    ],
  },
  {
    name: "Sticker",
    value: [layer({ x: 6, y: 6, blur: 0, opacity: 100 })],
  },
  {
    name: "Pressed",
    value: [layer({ y: 3, blur: 8, opacity: 28, inset: true })],
  },
];

/** Builds box shadows, either from one height setting or layer by layer. */
const BoxShadowGenerator = () => {
  const [mode, setMode] = useState<"soft" | "layers">("soft");
  const [soft, setSoft] = useState(START);
  const [custom, setCustom] = useState<ShadowLayer[]>(PRESETS[0].value);
  const [active, setActive] = useState(0);
  const [box, setBox] = useState("#ffffff");
  const [page, setPage] = useState("#efece6");
  const [radius, setRadius] = useState(20);

  const layers = mode === "soft" ? softLayers(soft) : custom;
  const selected = Math.min(active, custom.length - 1);
  const current = custom[selected];

  /** Opens a set of layers for editing. */
  const edit = (next: ShadowLayer[]) => {
    setCustom(next);
    setActive(0);
    setMode("layers");
  };

  /** Changes part of the soft shadow. */
  const changeSoft = (part: Partial<SoftShadow>) =>
    setSoft({ ...soft, ...part });

  /** Changes part of the selected layer. */
  const change = (part: Partial<ShadowLayer>) =>
    setCustom(
      custom.map((old, index) =>
        index === selected ? { ...old, ...part } : old,
      ),
    );

  return (
    <div className="space-y-6">
      <div
        role="img"
        aria-label="Preview of the shadow on a box"
        className="grid h-72 place-items-center overflow-hidden rounded-card border border-border-strong sm:h-80"
        style={{ backgroundColor: page }}
      >
        <div
          className="h-32 w-44 sm:h-36 sm:w-60"
          style={{
            backgroundColor: box,
            borderRadius: radius,
            boxShadow: shadowValue(layers),
          }}
        />
      </div>
      <PresetRow
        presets={PRESETS}
        look={(value) => ({
          backgroundColor: "#ffffff",
          boxShadow: shadowValue(value),
        })}
        stage="#efece6"
        onPick={edit}
      />
      <SegmentedControl
        label="How to build the shadow"
        options={MODES}
        value={mode}
        onChange={(next) => (next === "soft" ? setMode(next) : edit(layers))}
      />
      {mode === "soft" ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider
            label="Height above the page"
            unit="px"
            min={2}
            max={120}
            value={soft.height}
            onChange={(height) => changeSoft({ height })}
          />
          <Slider
            label="Strength"
            unit="%"
            min={5}
            max={100}
            value={soft.strength}
            onChange={(strength) => changeSoft({ strength })}
          />
          <Slider
            label="Sideways"
            unit="%"
            min={-100}
            max={100}
            value={soft.sideways}
            onChange={(sideways) => changeSoft({ sideways })}
          />
          <ColorField
            label="Shadow color"
            value={soft.color}
            onChange={(color) => changeSoft({ color })}
          />
        </div>
      ) : (
        <div className="space-y-5 rounded-lg border border-border p-4">
          <LayerPicker
            layers={custom}
            selected={selected}
            max={MAX_LAYERS}
            fresh={layer({})}
            onSelect={setActive}
            onChange={setCustom}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Slider
              label="Left or right"
              unit="px"
              min={-100}
              max={100}
              value={current.x}
              onChange={(x) => change({ x })}
            />
            <Slider
              label="Up or down"
              unit="px"
              min={-100}
              max={120}
              value={current.y}
              onChange={(y) => change({ y })}
            />
            <Slider
              label="Blur"
              unit="px"
              min={0}
              max={240}
              value={current.blur}
              onChange={(blur) => change({ blur })}
            />
            <Slider
              label="Spread"
              unit="px"
              min={-50}
              max={50}
              value={current.spread}
              onChange={(spread) => change({ spread })}
            />
            <ColorField
              label="Color"
              value={current.color}
              onChange={(color) => change({ color })}
            />
            <Slider
              label="Opacity"
              unit="%"
              min={0}
              max={100}
              value={current.opacity}
              onChange={(opacity) => change({ opacity })}
            />
            <Checkbox
              label="Inside the box"
              checked={current.inset}
              onChange={(event) => change({ inset: event.target.checked })}
            />
          </div>
        </div>
      )}
      <CodeOutput label="CSS" code={shadowCss(layers)} />
      <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-3">
        <ColorField label="Box in the preview" value={box} onChange={setBox} />
        <ColorField
          label="Page in the preview"
          value={page}
          onChange={setPage}
        />
        <Slider
          label="Corners in the preview"
          unit="px"
          min={0}
          max={72}
          value={radius}
          onChange={setRadius}
        />
      </div>
    </div>
  );
};

export default BoxShadowGenerator;
