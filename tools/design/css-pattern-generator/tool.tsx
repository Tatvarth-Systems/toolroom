"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";

import { CodeOutput } from "../_kit/code-output";
import { loadSvg } from "../_kit/draw-svg";
import { ImageDownload } from "../_kit/image-size";
import { Slider } from "../_kit/slider";
import {
  areaSvg,
  hasWeight,
  patternBackground,
  patternCss,
  PATTERNS,
  tileSvg,
  type PatternSettings,
} from "./logic";

const START: PatternSettings = {
  pattern: "waves",
  size: 40,
  weight: 3,
  color: "#0f766e",
  background: "#ecfdf5",
  opacity: 60,
};

/** Shows a pattern the same way in the preview and in the small samples. */
const patternStyle = (settings: PatternSettings) => {
  const { image, size } = patternBackground(settings);
  return {
    backgroundColor: settings.background,
    backgroundImage: image,
    backgroundSize: size,
  };
};

/** Builds seamless background patterns as CSS, SVG or PNG. */
const CssPatternGenerator = () => {
  const [settings, setSettings] = useState(START);
  const { css, usesSvg } = patternCss(settings);

  /** Changes part of the settings. */
  const change = (part: Partial<PatternSettings>) =>
    setSettings({ ...settings, ...part });

  return (
    <div className="space-y-6">
      <div
        role="img"
        aria-label="Preview of the pattern"
        className="h-64 rounded-card border border-border-strong sm:h-80"
        style={patternStyle(settings)}
      />
      <div
        role="group"
        aria-label="Pattern"
        className="grid grid-cols-3 gap-2 sm:grid-cols-6"
      >
        {PATTERNS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={settings.pattern === value}
            onClick={() => change({ pattern: value })}
            className={cn(
              "cursor-pointer space-y-1.5 rounded-lg border p-1.5 text-xs",
              settings.pattern === value
                ? "border-ring bg-accent-soft font-medium"
                : "border-border text-muted hover:text-foreground",
            )}
          >
            <span
              aria-hidden="true"
              className="block h-12 rounded"
              style={patternStyle({
                ...START,
                pattern: value,
                size: 20,
                weight: 3,
                opacity: 100,
              })}
            />
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <ColorField
          label="Pattern color"
          value={settings.color}
          onChange={(color) => change({ color })}
        />
        <ColorField
          label="Background"
          value={settings.background}
          onChange={(background) => change({ background })}
        />
        <Slider
          label="Spacing"
          unit="px"
          min={8}
          max={120}
          value={settings.size}
          onChange={(size) => change({ size })}
        />
        {hasWeight(settings.pattern) && (
          <Slider
            label="Thickness"
            unit="px"
            min={1}
            max={24}
            value={settings.weight}
            onChange={(weight) => change({ weight })}
          />
        )}
        <Slider
          label="Opacity"
          unit="%"
          min={5}
          max={100}
          step={5}
          value={settings.opacity}
          onChange={(opacity) => change({ opacity })}
        />
      </div>
      <CodeOutput
        label={usesSvg ? "CSS with a tiny built-in SVG" : "CSS, gradients only"}
        code={css}
      >
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            downloadText(
              tileSvg(settings),
              `${settings.pattern}-tile.svg`,
              "image/svg+xml",
            )
          }
        >
          <Download aria-hidden="true" />
          SVG tile
        </Button>
      </CodeOutput>
      <ImageDownload
        filename={settings.pattern}
        draw={async (context, width, height) =>
          context.drawImage(
            await loadSvg(areaSvg(settings, width, height)),
            0,
            0,
          )
        }
      />
    </div>
  );
};

export default CssPatternGenerator;
