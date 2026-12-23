"use client";

import { useEffect, useState } from "react";
import { Check, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { copyCanvas, openPhoto, savePhoto } from "@/tools/security/_kit/photo";

import { ColorChoice } from "../_marks/color-choice";
import { cssFamily, SCRIPTS } from "../_marks/fonts";
import type { InkMark, Mark, Point, TextMark } from "../_marks/marks";
import { textBox } from "../_marks/measure";
import { PictureButton } from "../_marks/picture-button";
import { useFaces } from "../_marks/use-faces";
import { pictureFrom, type MarkPicture } from "../_marks/use-mark-pictures";
import { clearPaper } from "./clear-paper";
import { DrawPad } from "./draw-pad";
import {
  drawSignature,
  fitSignature,
  signatureFromStrokes,
} from "./signatures";

const WAYS = [
  { value: "draw", label: "Draw" },
  { value: "type", label: "Type" },
  { value: "photo", label: "Photo" },
] as const;

const COLORS = [
  { value: "#1e3a8a", label: "Blue ink" },
  { value: "#000000", label: "Black ink" },
] as const;

const FACES = SCRIPTS.map(({ value }) => ({ font: value }));

/** Longest side at which a photo of a signature is worked on. */
const LONGEST = 1400;

/** Reads a HEX color as three numbers. */
const toChannels = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** Makes a signature by drawing, typing or from a photo. */
export const SignatureMaker = ({
  onReady,
  onPicture,
  onCancel,
}: {
  onReady: (mark: Mark) => void;
  /** Keeps the picture that a signature from a photo refers to. */
  onPicture: (picture: MarkPicture) => void;
  /** Given when there is something to go back to. */
  onCancel?: () => void;
}) => {
  const [way, setWay] = useState<(typeof WAYS)[number]["value"]>("draw");
  const [color, setColor] = useState<string>(COLORS[0].value);
  const [strokes, setStrokes] = useState<readonly (readonly Point[])[]>([]);
  const [thickness, setThickness] = useState(3);
  const [name, setName] = useState("");
  const [script, setScript] =
    useState<(typeof SCRIPTS)[number]["value"]>("allura");
  const [photo, setPhoto] = useState<ImageData>();
  const [strength, setStrength] = useState(60);
  const [cleaned, setCleaned] = useState<MarkPicture>();
  const [error, setError] = useState("");
  useFaces(FACES);

  useEffect(() => {
    if (!photo) return;
    let live = true;
    /** Takes the paper away, a moment after the slider has stopped. */
    const clean = async () => {
      const made = clearPaper(photo, strength / 100, toChannels(color));
      if (!made) {
        setCleaned(undefined);
        setError("No ink was found in this picture. Raise the strength.");
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = made.width;
      canvas.height = made.height;
      canvas
        .getContext("2d")!
        .putImageData(
          new ImageData(
            made.data as Uint8ClampedArray<ArrayBuffer>,
            made.width,
            made.height,
          ),
          0,
          0,
        );
      const picture = await pictureFrom(canvas, "signature");
      if (!live) return;
      setError("");
      setCleaned(picture);
    };
    const timer = setTimeout(() => void clean(), 80);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [photo, strength, color]);

  /** Opens a photo of a signature. */
  const open = async (file: File) => {
    setError("");
    try {
      const { canvas } = await openPhoto(file);
      const small = copyCanvas(canvas, LONGEST);
      setPhoto(
        small.getContext("2d")!.getImageData(0, 0, small.width, small.height),
      );
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : String(problem));
    }
  };

  /** Gives what was drawn or typed as a mark. */
  const written = (): InkMark | TextMark | undefined => {
    if (way === "draw")
      return strokes.length
        ? signatureFromStrokes(strokes, color, thickness)
        : undefined;
    if (way === "photo" || !name.trim()) return undefined;
    const mark: TextMark = {
      kind: "text",
      lines: [name.trim()],
      x: 0,
      y: 0,
      font: script,
      size: 10,
      color,
    };
    const { width, height } = textBox(mark);
    return { ...mark, size: 10 * Math.min(3.4, fitSignature(width, height)) };
  };

  const isReady =
    way === "draw"
      ? strokes.length > 0
      : way === "type"
        ? Boolean(name.trim())
        : Boolean(cleaned);

  /** Hands the signature over. */
  const use = () => {
    if (way !== "photo") {
      const mark = written();
      if (mark) onReady(mark);
      return;
    }
    if (!cleaned) return;
    const scale = fitSignature(cleaned.width, cleaned.height);
    onPicture(cleaned);
    onReady({
      kind: "picture",
      picture: cleaned.id,
      x: 0,
      y: 0,
      width: cleaned.width * scale,
      height: cleaned.height * scale,
    });
  };

  /** Saves the signature as a picture for the next time. */
  const save = async () => {
    const mark = written();
    const blob = mark
      ? await savePhoto(drawSignature(mark), "png")
      : cleaned && new Blob([cleaned.bytes], { type: "image/png" });
    if (blob) downloadBlob(blob, "signature.png");
  };

  return (
    <section
      aria-label="Make a signature"
      className="space-y-4 rounded-lg border border-border p-4"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SegmentedControl
          label="How to make the signature"
          options={WAYS}
          value={way}
          onChange={setWay}
        />
        <ColorChoice
          label="Ink"
          colors={COLORS}
          value={color}
          onChange={setColor}
        />
      </div>
      {way === "draw" && (
        <>
          <DrawPad
            strokes={strokes}
            onChange={setStrokes}
            color={color}
            thickness={thickness}
          />
          <div className="max-w-60">
            <Slider
              label="Pen"
              value={thickness}
              min={1}
              max={8}
              step={0.5}
              unit=" px"
              onChange={setThickness}
            />
          </div>
        </>
      )}
      {way === "type" && (
        <>
          <TextField
            label="Your name or initials"
            value={name}
            onChange={setName}
            maxLength={60}
            spellCheck={false}
            className="max-w-sm"
          />
          <div
            role="radiogroup"
            aria-label="Handwriting"
            className="grid gap-2 sm:grid-cols-2"
          >
            {SCRIPTS.map(({ value, label }) => (
              <label
                key={value}
                className={cn(
                  "flex h-20 cursor-pointer items-center justify-center overflow-hidden rounded-lg border bg-white px-4 has-focus-visible:outline-2 has-focus-visible:outline-ring",
                  value === script
                    ? "border-accent ring-1 ring-accent"
                    : "border-border",
                )}
              >
                <input
                  type="radio"
                  name="script"
                  aria-label={label}
                  checked={value === script}
                  onChange={() => setScript(value)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className="truncate px-3 py-2 text-4xl leading-normal"
                  style={{ fontFamily: cssFamily(value), color }}
                >
                  {name.trim() || "Your name"}
                </span>
              </label>
            ))}
          </div>
        </>
      )}
      {way === "photo" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <PictureButton onFile={(file) => void open(file)}>
              {photo ? "Another photo" : "Choose a photo"}
            </PictureButton>
            <p className="text-sm text-muted">
              Sign on white paper and take a photo, or use a saved PNG. The
              paper is made clear.
            </p>
          </div>
          {photo && (
            <>
              <div className="flex h-40 items-center justify-center rounded-lg border border-border bg-white p-4">
                {cleaned && (
                  // eslint-disable-next-line @next/next/no-img-element -- a data address made on this device
                  <img
                    src={cleaned.url}
                    alt="Your signature without the paper"
                    className="max-h-full max-w-full"
                  />
                )}
              </div>
              <div className="max-w-60">
                <Slider
                  label="Strength"
                  value={strength}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={setStrength}
                />
              </div>
            </>
          )}
          {error && <StatusLine error={error} />}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={!isReady} onClick={use}>
          <Check aria-hidden="true" />
          Use this signature
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!isReady}
          onClick={() => void save()}
        >
          <Download aria-hidden="true" />
          Save as PNG
        </Button>
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Back
          </Button>
        )}
      </div>
      <p className="text-sm text-muted">
        Your signature isn&apos;t stored. It is gone when you close this page,
        so save it as PNG if you want to use it again.
      </p>
    </section>
  );
};
