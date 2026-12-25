"use client";

import { useMemo, useState } from "react";
import { Bold, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { CHECKERBOARD } from "@/tools/design/_kit/css";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";
import { FONTS, SCRIPTS, type FontName } from "@/tools/pdf/_marks/fonts";
import { Toggle } from "@/tools/pdf/_marks/look-fields";
import { PictureButton } from "@/tools/pdf/_marks/picture-button";

import { readLogo } from "./logo";
import { SpotGrid } from "./spot-grid";
import type { Watermark } from "./watermark";
import type { MarkLayout } from "./watermark-plan";

const KINDS = [
  { value: "text", label: "Text" },
  { value: "logo", label: "Logo" },
] as const;

const SPREADS = [
  { value: "once", label: "One place" },
  { value: "all", label: "All over" },
] as const;

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#000000", label: "Black" },
  { value: "#dc2626", label: "Red" },
] as const;

const FONT_NAMES: readonly { value: FontName; label: string }[] = [
  ...FONTS,
  ...SCRIPTS.map(({ value, label }) => ({
    value,
    label: `Handwriting: ${label.toLowerCase()}`,
  })),
];

type Look = MarkLayout & { opacity: number };

/** Settings for one mark in a corner, and for many across the picture. */
const START: Record<(typeof SPREADS)[number]["value"], Look> = {
  once: {
    place: "bottom-right",
    size: 30,
    angle: 0,
    space: 3,
    opacity: 80,
  },
  all: { place: "all", size: 28, angle: -30, space: 8, opacity: 30 },
};

/** Keeps everything that is chosen for a watermark. */
export const useWatermark = () => {
  const [kind, setKind] = useState<"text" | "logo">("text");
  const [text, setText] = useState("© Your name");
  const [font, setFont] = useState<FontName>("sans");
  const [bold, setBold] = useState(true);
  const [color, setColor] = useState("#ffffff");
  const [edge, setEdge] = useState(true);
  const [logo, setLogo] = useState<{ data?: string; error?: string }>({});
  const [spread, setSpread] = useState<keyof typeof START>("once");
  /** Both ways keep their own settings, so that switching loses nothing. */
  const [looks, setLooks] = useState(START);
  const look = looks[spread];

  /** Changes how the mark lies on the picture. */
  const change = (next: Partial<Look>) =>
    setLooks((all) => ({ ...all, [spread]: { ...all[spread], ...next } }));

  /** Takes a new logo. */
  const openLogo = (file: File) =>
    readLogo(file).then(
      (data) => setLogo({ data }),
      (problem: Error) => setLogo({ error: problem.message }),
    );

  const watermark = useMemo((): Watermark | undefined => {
    if (kind === "logo")
      return logo.data
        ? { ...look, content: { kind, data: logo.data } }
        : undefined;
    return text.trim()
      ? { ...look, content: { kind, text, font, bold, color, edge } }
      : undefined;
  }, [kind, logo.data, look, text, font, bold, color, edge]);

  return {
    /** The finished settings. Missing while there is no text or logo. */
    watermark,
    /** What is still to be done, if anything. */
    hint: watermark
      ? undefined
      : kind === "logo"
        ? "Choose a logo first."
        : "Type a text first.",
    kind,
    setKind,
    text,
    setText,
    font,
    setFont,
    bold,
    setBold,
    color,
    setColor,
    edge,
    setEdge,
    logo,
    openLogo,
    spread,
    setSpread,
    look,
    change,
    /** Goes back to the usual position and size. */
    reset: () => change(START[spread]),
  };
};

export type WatermarkState = ReturnType<typeof useWatermark>;

/** Chooses text or logo, and how the text looks. */
export const WatermarkContent = ({ state }: { state: WatermarkState }) => {
  const { kind, logo, font } = state;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl
          label="Kind of watermark"
          value={kind}
          options={KINDS}
          onChange={state.setKind}
        />
        <SegmentedControl
          label="Where"
          value={state.spread}
          options={SPREADS}
          onChange={state.setSpread}
        />
      </div>
      {kind === "text" ? (
        <div className="space-y-4">
          <TextField
            label="Watermark text"
            value={state.text}
            maxLength={120}
            onChange={state.setText}
          />
          <OptionBar>
            <InlineSelect
              label="Font"
              value={font}
              options={FONT_NAMES}
              onChange={state.setFont}
            />
            {FONTS.some(({ value }) => value === font) && (
              <Toggle label="Bold" isOn={state.bold} onChange={state.setBold}>
                <Bold aria-hidden="true" />
              </Toggle>
            )}
            <ColorChoice
              label="Color"
              value={state.color}
              colors={COLORS}
              onChange={state.setColor}
            />
            <Checkbox
              label="Outline"
              checked={state.edge}
              onChange={(event) => state.setEdge(event.target.checked)}
            />
          </OptionBar>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4">
            <PictureButton onFile={(file) => void state.openLogo(file)}>
              {logo.data ? "Another logo" : "Choose a logo"}
            </PictureButton>
            {logo.data ? (
              // eslint-disable-next-line @next/next/no-img-element -- a data: address needs no loader
              <img
                src={logo.data}
                alt="Your logo"
                className="h-12 max-w-40 rounded border border-border object-contain p-1"
                style={{ background: CHECKERBOARD }}
              />
            ) : (
              <span className="text-sm text-muted">
                A PNG with a see-through background looks best.
              </span>
            )}
          </div>
          {logo.error && <StatusLine error={logo.error} />}
        </div>
      )}
    </div>
  );
};

/** Chooses place, size, strength and angle. */
export const WatermarkLook = ({ state }: { state: WatermarkState }) => {
  const { look, change, spread } = state;
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="space-y-2">
        {look.place !== "all" && (
          <SpotGrid
            label="Position"
            value={look.place}
            onChange={(place) => change({ place })}
          />
        )}
        <Button variant="ghost" size="sm" onClick={state.reset}>
          <RotateCcw aria-hidden="true" />
          Reset
        </Button>
      </div>
      <div className="grid min-w-60 flex-1 gap-x-8 gap-y-3 sm:grid-cols-2">
        <Slider
          label="Size"
          unit="% of the width"
          min={3}
          max={100}
          value={look.size}
          onChange={(size) => change({ size })}
        />
        <Slider
          label="Strength"
          unit="%"
          min={5}
          max={100}
          value={look.opacity}
          onChange={(opacity) => change({ opacity })}
        />
        <Slider
          label="Angle"
          unit="°"
          min={-90}
          max={90}
          value={look.angle}
          onChange={(angle) => change({ angle })}
        />
        <Slider
          label={spread === "all" ? "Space between" : "Distance to the edge"}
          unit="%"
          min={0}
          max={spread === "all" ? 40 : 20}
          value={look.space}
          onChange={(space) => change({ space })}
        />
      </div>
    </div>
  );
};
