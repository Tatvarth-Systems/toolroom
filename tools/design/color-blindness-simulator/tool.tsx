"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob } from "@/lib/download";
import { copyCanvas, savePhoto } from "@/tools/security/_kit/photo";

import { PictureInput } from "../_kit/picture-input";
import { Slider } from "../_kit/slider";
import { usePicture } from "../_kit/use-picture";
import { MAX_COLORS, readColors } from "../color-contrast-grid/logic";
import {
  findClashes,
  simulateHex,
  simulatePixels,
  VISIONS,
  type Vision,
} from "./logic";

const MODES = [
  { value: "picture", label: "Picture" },
  { value: "colors", label: "List of colors" },
] as const;

const START = `Profit: #2e9e4f
Loss: #d1483a
Forecast: #e39b2d
Last year: #3b76c4
Target: #8a56b0`;

const SHOWN_SIDE = 720;

/** Redraws a canvas as somebody with the deficiency sees it. */
const simulate = (
  source: HTMLCanvasElement,
  vision: Vision,
  strength: number,
  longest?: number,
): HTMLCanvasElement => {
  const copy = copyCanvas(source, longest);
  const context = copy.getContext("2d")!;
  const image = context.getImageData(0, 0, copy.width, copy.height);
  simulatePixels(image.data, vision, strength);
  context.putImageData(image, 0, 0);
  return copy;
};

/** One view of the picture, unchanged when no deficiency is given. */
const View = ({
  source,
  vision,
  strength,
}: {
  source: HTMLCanvasElement;
  vision?: Vision;
  strength: number;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current) return;
    const drawn = vision
      ? simulate(source, vision, strength, SHOWN_SIDE)
      : copyCanvas(source, SHOWN_SIDE);
    canvas.current.width = drawn.width;
    canvas.current.height = drawn.height;
    canvas.current.getContext("2d")!.drawImage(drawn, 0, 0);
  }, [source, vision, strength]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={
        vision
          ? `The picture as seen with ${VISIONS.find(({ value }) => value === vision)?.label} vision`
          : "The original picture"
      }
      className="block h-auto w-full rounded-lg border border-border bg-checker"
    />
  );
};

/** Compares a picture with how it looks to people with each type of color blindness. */
const PictureViews = ({ strength }: { strength: number }) => {
  const picture = usePicture();
  const { photo } = picture;

  /** Saves one view at the full size of the picture. */
  const save = async (vision: Vision) => {
    if (!photo) return;
    const blob = await savePhoto(
      simulate(photo.canvas, vision, strength),
      "png",
    );
    downloadBlob(blob, `${photo.name}-${vision}.png`);
  };

  return (
    <div className="space-y-6">
      <PictureInput picture={picture} />
      {photo && (
        <div className="grid gap-5 sm:grid-cols-2">
          <figure className="space-y-2 sm:col-span-2 sm:mx-auto sm:w-1/2">
            <View source={photo.canvas} strength={strength} />
            <figcaption className="text-sm font-medium">Original</figcaption>
          </figure>
          {VISIONS.map(({ value, label, detail }) => (
            <figure key={value} className="space-y-2">
              <View source={photo.canvas} vision={value} strength={strength} />
              <figcaption className="flex items-start justify-between gap-3 text-sm">
                <span>
                  <span className="font-medium">{label}</span>
                  <span className="block text-muted">{detail}</span>
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Save the ${label} view`}
                  onClick={() => void save(value)}
                >
                  <Download aria-hidden="true" />
                  PNG
                </Button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
};

/** Shows a list of colors for each type and names the pairs that become hard to tell apart. */
const ColorViews = ({ strength }: { strength: number }) => {
  const [text, setText] = useState(START);
  const { colors: found, unread } = readColors(text);
  const colors = found.slice(0, MAX_COLORS);
  const hexes = colors.map(({ hex }) => hex);

  return (
    <div className="space-y-5">
      <TextField
        label="Your colors, one per line"
        rows={6}
        value={text}
        onChange={setText}
        spellCheck={false}
        hint={`A name before the color is optional. Up to ${MAX_COLORS} colors.`}
        error={
          unread.length
            ? `Not a color: ${unread.slice(0, 3).join(", ")}`
            : undefined
        }
      />
      {colors.length === 0 ? (
        <ResultEmpty>Enter some colors</ResultEmpty>
      ) : (
        <ul className="space-y-4">
          <li className="space-y-1.5">
            <p className="text-sm font-medium">Original</p>
            <div className="flex overflow-hidden rounded-lg border border-border">
              {hexes.map((hex, index) => (
                <span
                  key={index}
                  className="h-12 flex-1"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </li>
          {VISIONS.map(({ value, label }) => {
            const clashes = findClashes(hexes, value, strength);
            return (
              <li key={value} className="space-y-1.5">
                <p className="text-sm font-medium">{label}</p>
                <div className="flex overflow-hidden rounded-lg border border-border">
                  {hexes.map((hex, index) => (
                    <span
                      key={index}
                      className="h-12 flex-1"
                      style={{
                        backgroundColor: simulateHex(hex, value, strength),
                      }}
                    />
                  ))}
                </div>
                <p
                  className={
                    clashes.length
                      ? "text-sm text-warning"
                      : "text-sm text-muted"
                  }
                >
                  {clashes.length
                    ? `Hard to tell apart: ${clashes
                        .map(
                          ({ first, second }) =>
                            `${colors[first].name} and ${colors[second].name}`,
                        )
                        .join("; ")}`
                    : "No pairs become hard to tell apart."}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

/** Shows pictures and palettes as people with color blindness see them. */
const ColorBlindnessSimulator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("picture");
  const [percent, setPercent] = useState(100);
  const strength = percent / 100;

  return (
    <div className="space-y-5">
      <div className="grid items-end gap-5 sm:grid-cols-[auto_minmax(0,18rem)] sm:justify-between">
        <SegmentedControl
          label="What to check"
          options={MODES}
          value={mode}
          onChange={setMode}
          className="justify-self-start"
        />
        <Slider
          label="Strength"
          unit="%"
          min={10}
          max={100}
          step={10}
          value={percent}
          onChange={setPercent}
        />
      </div>
      {mode === "picture" ? (
        <PictureViews strength={strength} />
      ) : (
        <ColorViews strength={strength} />
      )}
    </div>
  );
};

export default ColorBlindnessSimulator;
