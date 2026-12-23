"use client";

import { useState } from "react";

import { ColorField } from "@/components/ui/color-field";
import { cn } from "@/lib/utils";

import { CodeOutput } from "../_kit/code-output";
import { Slider } from "../_kit/slider";
import {
  hasColor,
  hasTrack,
  hasWeight,
  LOADER_HTML,
  loaderCss,
  LOADERS,
  type Loader,
  type LoaderSettings,
} from "./logic";

type Start = Pick<LoaderSettings, "size" | "weight" | "duration">;

/** Sizes and speeds that suit each loader at the start. */
const STARTS: Record<Loader, Start> = {
  ring: { size: 56, weight: 6, duration: 0.9 },
  comet: { size: 56, weight: 7, duration: 1 },
  dots: { size: 64, weight: 6, duration: 1 },
  bars: { size: 48, weight: 6, duration: 1 },
  pulse: { size: 64, weight: 6, duration: 1.2 },
  tile: { size: 48, weight: 6, duration: 1.6 },
  line: { size: 220, weight: 6, duration: 1.5 },
  placeholder: { size: 260, weight: 6, duration: 1.8 },
};

/** Sizes for the small samples. */
const SAMPLE_SIZES: Partial<Record<Loader, number>> = {
  line: 64,
  placeholder: 64,
};

/** Builds loading animations from a single element and writes HTML and CSS. */
const CssLoaderGenerator = () => {
  const [settings, setSettings] = useState<LoaderSettings>({
    loader: "ring",
    color: "#0f766e",
    track: "#d5dedc",
    ...STARTS.ring,
  });
  const [page, setPage] = useState("#ffffff");
  const { loader, color, track } = settings;

  /** Changes part of the settings. */
  const change = (part: Partial<LoaderSettings>) =>
    setSettings({ ...settings, ...part });

  return (
    <div className="space-y-6">
      {/* The real code runs here under other names, so what you see is what you copy. */}
      <style>
        {[
          loaderCss(settings, "shown-loader"),
          ...LOADERS.map(({ value }) =>
            loaderCss(
              {
                ...STARTS[value],
                loader: value,
                color,
                track,
                size: SAMPLE_SIZES[value] ?? 32,
                weight: 4,
              },
              `sample-${value}`,
            ),
          ),
        ].join("\n")}
      </style>
      <div
        className="grid h-64 place-items-center overflow-hidden rounded-card border border-border-strong p-4"
        style={{ backgroundColor: page }}
      >
        <div
          key={loader}
          role="img"
          aria-label="Preview of the loader"
          className="shown-loader max-w-full"
        />
      </div>
      <p className="hidden text-sm text-muted motion-reduce:block">
        Your device asks for less motion, so the preview stands still here. On
        your own page, the loader will run at a quarter of its speed for people
        with this setting.
      </p>
      <div
        role="group"
        aria-label="Loader"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {LOADERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === loader}
            onClick={() => change({ loader: value, ...STARTS[value] })}
            className={cn(
              "cursor-pointer rounded-lg border p-2 text-xs",
              value === loader
                ? "border-ring bg-accent-soft font-medium"
                : "border-border text-muted hover:border-border-strong",
            )}
          >
            <span
              className="mb-1.5 grid h-16 place-items-center overflow-hidden rounded-md"
              style={{ backgroundColor: page }}
            >
              <span aria-hidden="true" className={`sample-${value}`} />
            </span>
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {hasColor(loader) && (
          <ColorField
            label="Color"
            value={color}
            onChange={(next) => change({ color: next })}
          />
        )}
        {hasTrack(loader) && (
          <ColorField
            label={hasColor(loader) ? "Second color" : "Color"}
            value={track}
            onChange={(next) => change({ track: next })}
          />
        )}
        <Slider
          label={loader === "line" ? "Length" : "Size"}
          unit="px"
          min={12}
          max={320}
          value={settings.size}
          onChange={(size) => change({ size })}
        />
        {hasWeight(loader) && (
          <Slider
            label="Line width"
            unit="px"
            min={1}
            max={24}
            value={settings.weight}
            onChange={(weight) => change({ weight })}
          />
        )}
        <Slider
          label="Time for one round"
          unit="s"
          min={0.3}
          max={4}
          step={0.1}
          value={settings.duration}
          onChange={(duration) => change({ duration })}
        />
        <ColorField
          label="Page in the preview"
          value={page}
          onChange={setPage}
        />
      </div>
      <CodeOutput label="HTML" code={LOADER_HTML} />
      <CodeOutput label="CSS" code={loaderCss(settings)} />
    </div>
  );
};

export default CssLoaderGenerator;
