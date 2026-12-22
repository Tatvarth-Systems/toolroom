"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SelectField } from "@/components/ui/select-field";
import { formatRatio } from "@/lib/color";
import { copyCanvas } from "@/tools/security/_kit/photo";

import { CodeOutput } from "../_kit/code-output";
import { PictureInput } from "../_kit/picture-input";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import { usePicture } from "../_kit/use-picture";
import {
  glassCss,
  glassParts,
  NEEDED,
  safeOpacity,
  worstContrast,
  type Glass,
} from "./logic";

/** Fills in the usual values of a glass style. */
const glass = (part: Partial<Glass>): Glass => ({
  tint: "#ffffff",
  opacity: 55,
  blur: 14,
  saturation: 160,
  edge: 50,
  radius: 24,
  shadow: 14,
  text: "#1c1917",
  ...part,
});

const PRESETS: readonly Preset<Glass>[] = [
  { name: "Clear", value: glass({}) },
  { name: "Milky", value: glass({ opacity: 75, blur: 24, saturation: 120 }) },
  {
    name: "Smoked",
    value: glass({ tint: "#14181f", opacity: 60, edge: 16, text: "#ffffff" }),
  },
  {
    name: "Rose",
    value: glass({ tint: "#ffe1e6", opacity: 60, text: "#4a0d1c" }),
  },
];

const SCENES: Record<string, string> = {
  dusk: "radial-gradient(circle at 22% 30%, #ffb65c 0 12%, transparent 12.5%), radial-gradient(circle at 78% 70%, #35c2b1 0 17%, transparent 17.5%), radial-gradient(circle at 66% 16%, #f9e2a0 0 7%, transparent 7.5%), linear-gradient(150deg, #5b3a8c, #d9517a 60%, #f39a5f)",
  bay: "radial-gradient(at 15% 20%, #7be0d6, transparent 55%), radial-gradient(at 85% 80%, #1d5fbf, transparent 60%), #3aa0d8",
  stripes: "repeating-linear-gradient(60deg, #000 0 28px, #fff 28px 56px)",
};

const BACKDROPS = [
  { value: "dusk", label: "Dusk" },
  { value: "bay", label: "Bay" },
  { value: "stripes", label: "Black and white, the hardest test" },
  { value: "picture", label: "Your own picture" },
];

const SHOWN_SIDE = 1600;

/** Fills the preview with a picture. */
const PictureBackdrop = ({ source }: { source: HTMLCanvasElement }) => {
  const view = useRef<HTMLCanvasElement>(null);
  const shown = useMemo(() => copyCanvas(source, SHOWN_SIDE), [source]);

  useEffect(() => {
    view.current?.getContext("2d")?.drawImage(shown, 0, 0);
  }, [shown]);

  return (
    <canvas
      ref={view}
      width={shown.width}
      height={shown.height}
      aria-hidden="true"
      className="absolute inset-0 size-full object-cover"
    />
  );
};

/** Builds a frosted glass panel and checks that its text stays readable. */
const GlassmorphismGenerator = () => {
  const [settings, setSettings] = useState(PRESETS[0].value);
  const [backdrop, setBackdrop] = useState("dusk");
  const [solid, setSolid] = useState(true);
  const picture = usePicture();
  const { background, filter, border, radius, shadow } = glassParts(settings);
  const contrast = worstContrast(settings);
  const safe = safeOpacity(settings);

  /** Changes part of the settings. */
  const change = (part: Partial<Glass>) =>
    setSettings({ ...settings, ...part });

  return (
    <div className="space-y-6">
      <div
        className="relative grid h-80 place-items-center overflow-hidden rounded-card border border-border-strong p-6"
        style={{ background: SCENES[backdrop] }}
      >
        {backdrop === "picture" && picture.photo && (
          <PictureBackdrop source={picture.photo.canvas} />
        )}
        <div
          className="relative w-full max-w-sm space-y-2 p-6"
          style={{
            background,
            WebkitBackdropFilter: filter,
            backdropFilter: filter,
            border,
            borderRadius: radius,
            boxShadow: shadow,
            color: settings.text,
          }}
        >
          <p className="text-lg font-semibold">Rooftop concert</p>
          <p className="text-sm">
            Doors open at 7 pm. Bring a jacket, it gets windy up there after
            sunset.
          </p>
          <p className="text-sm font-medium">Saturday, 14 March</p>
        </div>
      </div>
      <PresetRow
        presets={PRESETS}
        look={(value) => ({
          background: `linear-gradient(${glassParts(value).background} 0 100%), ${SCENES.dusk}`,
        })}
        onPick={setSettings}
      />
      <SelectField
        label="Background in the preview"
        options={BACKDROPS}
        value={backdrop}
        onChange={setBackdrop}
        className="sm:max-w-xs"
      />
      {backdrop === "picture" && <PictureInput picture={picture} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider
          label="Blur"
          unit="px"
          min={0}
          max={40}
          value={settings.blur}
          onChange={(blur) => change({ blur })}
        />
        <Slider
          label="Tint opacity"
          unit="%"
          min={0}
          max={100}
          value={settings.opacity}
          onChange={(opacity) => change({ opacity })}
        />
        <ColorField
          label="Tint"
          value={settings.tint}
          onChange={(tint) => change({ tint })}
        />
        <ColorField
          label="Text color"
          value={settings.text}
          onChange={(text) => change({ text })}
        />
        <Slider
          label="Color boost"
          unit="%"
          min={100}
          max={250}
          step={5}
          value={settings.saturation}
          onChange={(saturation) => change({ saturation })}
        />
        <Slider
          label="Bright edge"
          unit="%"
          min={0}
          max={100}
          value={settings.edge}
          onChange={(edge) => change({ edge })}
        />
        <Slider
          label="Corners"
          unit="px"
          min={0}
          max={60}
          value={settings.radius}
          onChange={(next) => change({ radius: next })}
        />
        <Slider
          label="Shadow"
          unit="%"
          min={0}
          max={60}
          value={settings.shadow}
          onChange={(next) => change({ shadow: next })}
        />
      </div>
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-muted p-4 text-sm"
      >
        <p className="max-w-prose">
          <span className="font-medium">
            {contrast >= NEEDED
              ? "Text is readable on any background."
              : "Text can become hard to read on some backgrounds."}
          </span>{" "}
          <span className="text-muted">
            Lowest possible contrast: {formatRatio(contrast)}. Normal text needs{" "}
            {NEEDED}:1.
            {safe === undefined &&
              " No opacity fixes this. Choose a tint and a text color that differ more."}
          </span>
        </p>
        {contrast < NEEDED && safe !== undefined && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => change({ opacity: safe })}
          >
            Use {safe}% opacity
          </Button>
        )}
      </div>
      <Checkbox
        label="Add a solid version for people who turn transparency off"
        checked={solid}
        onChange={(event) => setSolid(event.target.checked)}
      />
      <CodeOutput label="CSS" code={glassCss(settings, solid)} />
    </div>
  );
};

export default GlassmorphismGenerator;
