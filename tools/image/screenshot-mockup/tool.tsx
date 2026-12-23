"use client";

import { useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { CHECKERBOARD } from "@/tools/design/_kit/css";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";

import { DressedCanvas, PreviewBox } from "../_kit/dressed-canvas";
import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import type { Mockup } from "../_kit/mockup";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { makeSampleFile } from "../_kit/sample";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";

const DEVICES = [
  { value: "browser", label: "Browser" },
  { value: "window", label: "Window" },
  { value: "laptop", label: "Laptop" },
  { value: "phone", label: "Phone" },
  { value: "tablet", label: "Tablet" },
  { value: "none", label: "Nothing" },
] as const;

const TONES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

const SHAPES = [
  { value: "auto", label: "Follows the picture" },
  { value: "16:9", label: "16:9, slides" },
  { value: "1200:630", label: "1200 × 630, link preview" },
  { value: "4:3", label: "4:3" },
  { value: "1:1", label: "1:1, square" },
  { value: "4:5", label: "4:5, portrait post" },
  { value: "9:16", label: "9:16, story" },
] as const;

const GROUNDS: readonly { name: string; colors: readonly string[] }[] = [
  { name: "Sunset", colors: ["#fb923c", "#db2777"] },
  { name: "Ocean", colors: ["#38bdf8", "#4338ca"] },
  { name: "Forest", colors: ["#a3e635", "#047857"] },
  { name: "Lilac", colors: ["#fbcfe8", "#a5b4fc"] },
  { name: "Sand", colors: ["#fef3c7", "#fdba74"] },
  { name: "Night", colors: ["#334155", "#020617"] },
  { name: "White", colors: ["#ffffff"] },
  { name: "See-through", colors: [] },
];

const START: Mockup = {
  device: "browser",
  isDark: false,
  address: "yourwebsite.com",
  space: 8,
  shadow: 50,
  colors: GROUNDS[0].colors,
};

const SOLIDS = [
  { value: "#e5e7eb", label: "Light gray" },
  { value: "#111827", label: "Black" },
] as const;

/** Screenshot Mockup: puts screenshots into a browser, phone or laptop on a background. */
const ScreenshotMockup = () => {
  const pictures = usePictures({ preview: 1600 });
  const [chosen, setChosen] = useState<number>();
  const [mockup, setMockup] = useState(START);
  const [shape, setShape] = useState<(typeof SHAPES)[number]["value"]>("auto");
  const [format, setFormat] = useState<FormatChoice>("png");

  /** Changes some of the settings. */
  const change = (next: Partial<Mockup>) =>
    setMockup((now) => ({ ...now, ...next }));

  const [across, down] = shape.split(":").map(Number);
  const dress = {
    mockup: { ...mockup, ...(shape !== "auto" && { ratio: across / down }) },
  };
  const results = useResults(pictures.entries, ({ look }) => ({
    dress,
    format,
    quality: fineQuality(format, look.format),
  }));
  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];
  const ground = GROUNDS.find(
    ({ colors }) => colors.join() === mockup.colors.join(),
  );

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop or paste a screenshot"
        makeSample={makeSampleFile}
      />
    );

  return (
    <div className="space-y-5">
      <SegmentedControl
        label="Around the screenshot"
        value={mockup.device}
        options={DEVICES}
        onChange={(device) => change({ device })}
        className="flex-wrap"
      />
      {shown?.look.preview && (
        <PreviewBox>
          <DressedCanvas
            picture={shown.look.preview}
            size={shown.look}
            outfit={{ dress }}
          />
        </PreviewBox>
      )}
      <div
        role="group"
        aria-label="Background"
        className="flex flex-wrap items-center gap-2"
      >
        {GROUNDS.map(({ name, colors }) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            title={name}
            aria-pressed={name === ground?.name}
            onClick={() => change({ colors })}
            className={cn(
              "size-9 cursor-pointer rounded-md border border-border",
              name === ground?.name && "border-accent ring-2 ring-accent",
            )}
            style={{
              background: colors.length
                ? `linear-gradient(135deg, ${colors[0]}, ${colors[colors.length - 1]})`
                : CHECKERBOARD,
            }}
          />
        ))}
        <ColorChoice
          label="One color"
          value={mockup.colors.length === 1 ? mockup.colors[0] : "#ffffff"}
          colors={SOLIDS}
          onChange={(color) => change({ colors: [color] })}
        />
      </div>
      {mockup.device === "browser" && (
        <TextField
          label="Address in the browser"
          className="max-w-md"
          maxLength={200}
          spellCheck={false}
          autoCapitalize="none"
          value={mockup.address}
          onChange={(address) => change({ address })}
        />
      )}
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Space around"
          unit="%"
          min={0}
          max={30}
          value={mockup.space}
          onChange={(space) => change({ space })}
        />
        <Slider
          label="Shadow"
          unit="%"
          min={0}
          max={100}
          step={5}
          value={mockup.shadow}
          onChange={(shadow) => change({ shadow })}
        />
      </div>
      <OptionBar>
        {mockup.device !== "none" && (
          <SegmentedControl
            label="Color of the device"
            value={mockup.isDark ? "dark" : "light"}
            options={TONES}
            onChange={(tone) => change({ isDark: tone === "dark" })}
          />
        )}
        <InlineSelect
          label="Shape"
          value={shape}
          options={SHAPES}
          onChange={setShape}
        />
        <FormatSelect value={format} onChange={setFormat} />
      </OptionBar>
      {format === "jpg" && !mockup.colors.length && (
        <p className="text-sm text-muted">
          A JPG can&apos;t be see-through, so the background becomes white. Save
          as PNG or WebP to keep it.
        </p>
      )}
      <PictureList
        pictures={pictures}
        results={results}
        suffix="mockup"
        zipName="mockups.zip"
        selected={shown?.id}
        onSelect={setChosen}
      />
      <PictureDrop pictures={pictures} title="Add more screenshots" compact />
    </div>
  );
};

export default ScreenshotMockup;
