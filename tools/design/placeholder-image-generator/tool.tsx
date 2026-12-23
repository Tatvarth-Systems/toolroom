"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob, downloadText } from "@/lib/download";
import { savePhoto } from "@/tools/security/_kit/photo";

import { CodeOutput } from "../_kit/code-output";
import { loadSvg } from "../_kit/draw-svg";
import { MAX_SIDE, readSide } from "../_kit/sides";
import {
  placeholderHtml,
  placeholderSvg,
  placeholderUrl,
  STYLES,
  type Settings,
} from "./logic";

const SIZES = [
  { name: "Banner", width: 1200, height: 400 },
  { name: "Photo", width: 1200, height: 800 },
  { name: "Card", width: 600, height: 400 },
  { name: "Square", width: 600, height: 600 },
  { name: "Story", width: 1080, height: 1920 },
  { name: "Avatar", width: 128, height: 128 },
  { name: "Link preview", width: 1200, height: 630 },
] as const;

const FORMATS = [
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "svg", label: "SVG" },
] as const;

/** Makes gray boxes, or nicer ones, that stand in for pictures that aren't ready. */
const PlaceholderImageGenerator = () => {
  const [sides, setSides] = useState({ width: "1200", height: "800" });
  const [text, setText] = useState("");
  const [background, setBackground] = useState("#cbd5e1");
  const [style, setStyle] = useState<Settings["style"]>("cross");
  const [format, setFormat] = useState<"html" | "css" | "svg">("html");
  const [failed, setFailed] = useState(false);
  const width = readSide(sides.width);
  const height = readSide(sides.height);
  const settings: Settings | undefined =
    width && height ? { width, height, text, background, style } : undefined;

  /** Saves the placeholder as a PNG at its full size. */
  const savePng = async (current: Settings) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = current.width;
      canvas.height = current.height;
      canvas
        .getContext("2d")!
        .drawImage(
          await loadSvg(placeholderSvg(current)),
          0,
          0,
          current.width,
          current.height,
        );
      downloadBlob(
        await savePhoto(canvas, "png"),
        `placeholder-${current.width}x${current.height}.png`,
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid h-80 place-items-center rounded-card border border-border-strong bg-surface-muted p-4">
        {settings && (
          <div
            role="img"
            aria-label="Preview of the placeholder"
            className="size-full"
            style={{
              background: `url("${placeholderUrl(settings)}") center / contain no-repeat`,
            }}
          />
        )}
      </div>
      <div
        role="group"
        aria-label="Common sizes"
        className="flex flex-wrap gap-2"
      >
        {SIZES.map(({ name, ...size }) => (
          <button
            key={name}
            type="button"
            onClick={() =>
              setSides({
                width: String(size.width),
                height: String(size.height),
              })
            }
            className="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-left text-sm hover:border-border-strong"
          >
            {name}
            <span className="block text-xs text-muted tabular-nums">
              {size.width} × {size.height}
            </span>
          </button>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid grid-cols-2 gap-5">
          {(["width", "height"] as const).map((side) => (
            <NumberField
              key={side}
              label={side === "width" ? "Width" : "Height"}
              suffix="px"
              value={sides[side]}
              onChange={(value) => setSides({ ...sides, [side]: value })}
            />
          ))}
        </div>
        <TextField
          label="Text"
          value={text}
          onChange={setText}
          maxLength={60}
          placeholder="Shows the size when empty"
        />
        <ColorField
          label="Background"
          value={background}
          onChange={setBackground}
        />
        <SegmentedControl
          label="Style"
          options={STYLES}
          value={style}
          onChange={setStyle}
          className="self-end"
        />
      </div>
      {settings ? (
        <>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => void savePng(settings)}>
              <Download aria-hidden="true" />
              Save PNG
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                downloadText(
                  placeholderSvg(settings),
                  `placeholder-${settings.width}x${settings.height}.svg`,
                  "image/svg+xml",
                )
              }
            >
              <Download aria-hidden="true" />
              Save SVG
            </Button>
          </div>
          {failed && (
            <p role="alert" className="text-sm text-danger">
              The picture couldn&apos;t be made. Try a smaller size.
            </p>
          )}
          <SegmentedControl
            label="Code format"
            options={FORMATS}
            value={format}
            onChange={setFormat}
          />
          <CodeOutput
            label={FORMATS.find(({ value }) => value === format)!.label}
            code={
              {
                html: placeholderHtml(settings),
                css: `background: url("${placeholderUrl(settings)}") center / cover;`,
                svg: placeholderSvg(settings),
              }[format]
            }
          />
        </>
      ) : (
        <p role="alert" className="text-sm text-danger">
          Enter whole numbers from 1 to {MAX_SIDE}.
        </p>
      )}
    </div>
  );
};

export default PlaceholderImageGenerator;
