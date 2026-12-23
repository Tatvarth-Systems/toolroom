"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SelectField } from "@/components/ui/select-field";

import { CodeOutput } from "../_kit/code-output";
import { loadSvg, svgUrl } from "../_kit/draw-svg";
import { fillLinear } from "../_kit/gradient-canvas";
import { ImageDownload } from "../_kit/image-size";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import {
  baseLayer,
  blendLayers,
  BLENDS,
  noiseCss,
  noiseSvg,
  type Blend,
  type NoiseSettings,
} from "./logic";

const PRESETS: readonly Preset<NoiseSettings>[] = [
  {
    name: "Riso print",
    value: {
      fineness: 7,
      strength: 55,
      colorful: false,
      blend: "overlay",
      from: "#e4572e",
      to: "#ffc857",
      angle: 135,
    },
  },
  {
    name: "Paper",
    value: {
      fineness: 5,
      strength: 14,
      colorful: false,
      blend: "multiply",
      from: "#fbf6ea",
      to: "#fbf6ea",
      angle: 135,
    },
  },
  {
    name: "Film",
    value: {
      fineness: 9,
      strength: 45,
      colorful: true,
      blend: "soft-light",
      from: "#27374d",
      to: "#9db2bf",
      angle: 160,
    },
  },
  {
    name: "Chalkboard",
    value: {
      fineness: 4,
      strength: 12,
      colorful: false,
      blend: "normal",
      from: "#22332b",
      to: "#22332b",
      angle: 135,
    },
  },
];

/** Shows the settings as inline styles. */
const noiseStyle = (settings: NoiseSettings) => ({
  backgroundColor: settings.from,
  backgroundImage: [`url("${svgUrl(noiseSvg(settings))}")`, baseLayer(settings)]
    .filter(Boolean)
    .join(","),
  backgroundBlendMode: blendLayers(settings),
});

/** Draws the background and tiles the grain over it. */
const drawNoise =
  (settings: NoiseSettings) =>
  async (context: CanvasRenderingContext2D, width: number, height: number) => {
    fillLinear(context, width, height, settings.angle, [
      { color: settings.from, at: 0 },
      { color: settings.to, at: 100 },
    ]);
    const tile = await loadSvg(noiseSvg(settings));
    context.globalCompositeOperation =
      settings.blend === "normal" ? "source-over" : settings.blend;
    context.fillStyle = context.createPattern(tile, "repeat")!;
    context.fillRect(0, 0, width, height);
  };

/** Adds film-like grain to a color or gradient, as CSS or as a picture. */
const NoiseTextureGenerator = () => {
  const [settings, setSettings] = useState(PRESETS[0].value);

  /** Changes part of the settings. */
  const change = (part: Partial<NoiseSettings>) =>
    setSettings({ ...settings, ...part });

  return (
    <div className="space-y-6">
      <div
        role="img"
        aria-label="Preview of the texture"
        className="h-64 rounded-card border border-border-strong sm:h-80"
        style={noiseStyle(settings)}
      />
      <PresetRow presets={PRESETS} look={noiseStyle} onPick={setSettings} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider
          label="Strength"
          unit="%"
          min={2}
          max={100}
          value={settings.strength}
          onChange={(strength) => change({ strength })}
        />
        <Slider
          label="Fineness"
          min={1}
          max={10}
          value={settings.fineness}
          onChange={(fineness) => change({ fineness })}
        />
        <ColorField
          label="First color"
          value={settings.from}
          onChange={(from) => change({ from })}
        />
        <ColorField
          label="Second color"
          value={settings.to}
          onChange={(to) => change({ to })}
        />
        <SelectField
          label="Blend"
          options={BLENDS}
          value={settings.blend}
          onChange={(blend) => change({ blend: blend as Blend })}
          hint="Decides how the grain mixes with the color below"
        />
        {settings.from !== settings.to && (
          <Slider
            label="Angle"
            unit="°"
            min={0}
            max={360}
            value={settings.angle}
            onChange={(angle) => change({ angle })}
          />
        )}
        <Checkbox
          label="Colored grain"
          checked={settings.colorful}
          onChange={(event) => change({ colorful: event.target.checked })}
          className="sm:col-span-2"
        />
      </div>
      <CodeOutput label="CSS" code={noiseCss(settings)} />
      <ImageDownload draw={drawNoise(settings)} filename="grain" />
    </div>
  );
};

export default NoiseTextureGenerator;
