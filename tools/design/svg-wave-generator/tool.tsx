"use client";

import { useState } from "react";
import { Download, Shuffle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";

import { CodeOutput } from "../_kit/code-output";
import { loadSvg, svgUrl } from "../_kit/draw-svg";
import { ImageDownload } from "../_kit/image-size";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import { waveCss, waveSvg, type Edge, type WaveSettings } from "./logic";

const EDGES = [
  { value: "smooth", label: "Waves" },
  { value: "peaks", label: "Peaks" },
  { value: "steps", label: "Steps" },
] as const satisfies readonly { value: Edge; label: string }[];

const FORMATS = [
  { value: "svg", label: "SVG" },
  { value: "css", label: "CSS" },
] as const;

type Look = Pick<
  WaveSettings,
  "edge" | "layers" | "hills" | "wildness" | "back" | "front" | "seed"
> & { page: string };

const PRESETS: readonly Preset<Look>[] = [
  {
    name: "Lagoon",
    value: {
      edge: "smooth",
      layers: 3,
      hills: 2,
      wildness: 65,
      back: "#a7e8dc",
      front: "#0f766e",
      page: "#f2fbf9",
      seed: 12,
    },
  },
  {
    name: "Dunes",
    value: {
      edge: "smooth",
      layers: 4,
      hills: 1,
      wildness: 90,
      back: "#fbdca8",
      front: "#c2571a",
      page: "#fff8ec",
      seed: 5,
    },
  },
  {
    name: "Ridge",
    value: {
      edge: "peaks",
      layers: 4,
      hills: 5,
      wildness: 80,
      back: "#b9c6dd",
      front: "#1f2d4d",
      page: "#eef2f9",
      seed: 21,
    },
  },
  {
    name: "Skyline",
    value: {
      edge: "steps",
      layers: 3,
      hills: 9,
      wildness: 85,
      back: "#d8b4e2",
      front: "#3b1d4f",
      page: "#fff1ea",
      seed: 33,
    },
  },
  {
    name: "Single",
    value: {
      edge: "smooth",
      layers: 1,
      hills: 1,
      wildness: 45,
      back: "#1c1917",
      front: "#1c1917",
      page: "#f0c84b",
      seed: 2,
    },
  },
];

const HEIGHT = 220;

/** Draws layered waves, peaks or steps for the edge of a section. */
const SvgWaveGenerator = () => {
  const [{ page, ...look }, setLook] = useState(PRESETS[0].value);
  const [height, setHeight] = useState(HEIGHT);
  const [flipped, setFlipped] = useState(false);
  const [format, setFormat] = useState<"svg" | "css">("svg");
  const settings: WaveSettings = { ...look, height, flipped };
  const svg = waveSvg(settings);

  /** Changes part of the look. */
  const change = (part: Partial<Look>) => setLook({ page, ...look, ...part });

  /** Draws the wave over a whole picture and leaves the rest see-through. */
  const draw = async (
    context: CanvasRenderingContext2D,
    width: number,
    tall: number,
  ) =>
    context.drawImage(
      await loadSvg(
        // Some browsers only draw an SVG that states its size.
        svg.replace("<svg ", `<svg width="${width}" height="${tall}" `),
      ),
      0,
      0,
      width,
      tall,
    );

  return (
    <div className="space-y-6">
      <div
        role="img"
        aria-label="Preview of the wave"
        className="h-80 rounded-card border border-border-strong"
        style={{
          backgroundColor: page,
          backgroundImage: `url("${svgUrl(svg)}")`,
          backgroundPosition: flipped ? "top" : "bottom",
          backgroundSize: `100% ${height}px`,
          backgroundRepeat: "no-repeat",
        }}
      />
      <PresetRow
        presets={PRESETS}
        look={({ page: color, ...value }) => ({
          backgroundColor: color,
          backgroundImage: `url("${svgUrl(waveSvg({ ...value, height: HEIGHT, flipped: false }))}")`,
          backgroundPosition: "bottom",
          backgroundSize: "100% 75%",
          backgroundRepeat: "no-repeat",
        })}
        onPick={setLook}
      />
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={() => change({ seed: look.seed + 1 })}>
          <Shuffle aria-hidden="true" />
          New shape
        </Button>
        <SegmentedControl
          label="Edge"
          options={EDGES}
          value={look.edge}
          onChange={(edge) => change({ edge })}
        />
        <Checkbox
          label="Hang from the top"
          checked={flipped}
          onChange={(event) => setFlipped(event.target.checked)}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider
          label="Layers"
          min={1}
          max={6}
          value={look.layers}
          onChange={(layers) => change({ layers })}
        />
        <Slider
          label="Hills"
          min={1}
          max={12}
          value={look.hills}
          onChange={(hills) => change({ hills })}
        />
        <Slider
          label="Up and down"
          unit="%"
          min={0}
          max={100}
          value={look.wildness}
          onChange={(wildness) => change({ wildness })}
        />
        <Slider
          label="Height"
          unit="px"
          min={40}
          max={320}
          step={10}
          value={height}
          onChange={setHeight}
        />
        {look.layers > 1 && (
          <ColorField
            label="Color at the back"
            value={look.back}
            onChange={(back) => change({ back })}
          />
        )}
        <ColorField
          label={look.layers > 1 ? "Color at the front" : "Color"}
          value={look.front}
          onChange={(front) => change({ front })}
        />
        <ColorField
          label="Page in the preview"
          value={page}
          onChange={(next) => change({ page: next })}
        />
      </div>
      <SegmentedControl
        label="Code format"
        options={FORMATS}
        value={format}
        onChange={setFormat}
      />
      <CodeOutput
        label={format === "svg" ? "SVG" : "CSS"}
        code={format === "svg" ? svg : waveCss(settings)}
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={() => downloadText(svg, "wave.svg", "image/svg+xml")}
        >
          <Download aria-hidden="true" />
          SVG
        </Button>
      </CodeOutput>
      <ImageDownload draw={draw} filename="wave" />
    </div>
  );
};

export default SvgWaveGenerator;
