"use client";

import { useState } from "react";
import { Bold } from "lucide-react";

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

import { DressedCanvas, PreviewBox } from "../_kit/dressed-canvas";
import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { SpotGrid } from "../_kit/spot-grid";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";
import type { Watermark } from "../_kit/watermark";
import type { MarkLayout } from "../_kit/watermark-plan";
import { readLogo } from "./logo";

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

/** Add Watermark to Image: puts a text or a logo on one or many pictures. */
const AddWatermarkToImage = () => {
  const pictures = usePictures({ preview: 1200 });
  const [chosen, setChosen] = useState<number>();
  const [format, setFormat] = useState<FormatChoice>("same");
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

  const watermark: Watermark | undefined =
    kind === "logo"
      ? logo.data
        ? { ...look, content: { kind, data: logo.data } }
        : undefined
      : text.trim()
        ? { ...look, content: { kind, text, font, bold, color, edge } }
        : undefined;

  const results = useResults(
    pictures.entries,
    ({ look: { format: source } }) =>
      watermark && {
        dress: { watermark },
        format,
        quality: fineQuality(format, source),
      },
  );
  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];

  if (!pictures.entries.length)
    return (
      <PictureDrop pictures={pictures} title="Drop pictures to watermark" />
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl
          label="Kind of watermark"
          value={kind}
          options={KINDS}
          onChange={setKind}
        />
        <SegmentedControl
          label="Where"
          value={spread}
          options={SPREADS}
          onChange={setSpread}
        />
      </div>
      {kind === "text" ? (
        <div className="space-y-4">
          <TextField
            label="Watermark text"
            value={text}
            maxLength={120}
            onChange={setText}
          />
          <OptionBar>
            <InlineSelect
              label="Font"
              value={font}
              options={FONT_NAMES}
              onChange={setFont}
            />
            {FONTS.some(({ value }) => value === font) && (
              <Toggle label="Bold" isOn={bold} onChange={setBold}>
                <Bold aria-hidden="true" />
              </Toggle>
            )}
            <ColorChoice
              label="Color"
              value={color}
              colors={COLORS}
              onChange={setColor}
            />
            <Checkbox
              label="Outline"
              checked={edge}
              onChange={(event) => setEdge(event.target.checked)}
            />
          </OptionBar>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4">
            <PictureButton onFile={(file) => void openLogo(file)}>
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
      {shown?.look.preview && (
        <PreviewBox>
          <DressedCanvas
            picture={shown.look.preview}
            size={shown.look}
            outfit={{ dress: { watermark } }}
          />
        </PreviewBox>
      )}
      <div className="flex flex-wrap items-start gap-6">
        {look.place !== "all" && (
          <SpotGrid
            label="Position"
            value={look.place}
            onChange={(place) => change({ place })}
          />
        )}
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
      <OptionBar>
        <FormatSelect value={format} onChange={setFormat} />
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            setLooks((all) => ({ ...all, [spread]: START[spread] }))
          }
        >
          Reset position and size
        </Button>
      </OptionBar>
      <PictureList
        pictures={pictures}
        results={results}
        suffix="watermark"
        zipName="watermarked-pictures.zip"
        selected={shown?.id}
        onSelect={setChosen}
        hint={
          watermark
            ? undefined
            : kind === "logo"
              ? "Choose a logo first."
              : "Type a text first."
        }
      />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default AddWatermarkToImage;
