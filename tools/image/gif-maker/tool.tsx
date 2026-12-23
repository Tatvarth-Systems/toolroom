"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadBlob } from "@/lib/download";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { CHECKERBOARD } from "@/tools/design/_kit/css";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";
import { makeSamplePictures } from "@/tools/pdf/images-to-pdf/sample";

import { frameSize, MOST_SHOTS, planShots } from "../_kit/gif-plan";
import type { MadeGif } from "../_kit/make-gif";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureOrder } from "../_kit/picture-order";
import { useJob } from "../_kit/use-job";
import { isOpen, usePictures } from "../_kit/use-pictures";

const SIDES = [
  { value: "320", label: "320 pixels, small file" },
  { value: "480", label: "480 pixels" },
  { value: "640", label: "640 pixels" },
  { value: "800", label: "800 pixels" },
  { value: "1080", label: "1080 pixels, large file" },
] as const;

const SHAPES = [
  { value: "first", label: "Like the first picture" },
  { value: "1:1", label: "1:1, square" },
  { value: "4:5", label: "4:5, portrait" },
  { value: "16:9", label: "16:9, wide" },
  { value: "9:16", label: "9:16, upright" },
] as const;

const FITS = [
  { value: "contain", label: "Show all of it" },
  { value: "cover", label: "Fill the frame" },
] as const;

const SHADES = [
  { value: "256", label: "256, best" },
  { value: "128", label: "128" },
  { value: "64", label: "64" },
  { value: "32", label: "32, small file" },
] as const;

const PLAYS = [
  { value: "0", label: "Forever" },
  { value: "1", label: "Once" },
  { value: "2", label: "2 times" },
  { value: "3", label: "3 times" },
  { value: "5", label: "5 times" },
] as const;

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#111827", label: "Black" },
] as const;

/** Shows the finished file itself, since a canvas would stand still. */
const MovingPicture = ({ made }: { made: MadeGif }) => {
  const [shown, setShown] = useState<{ of: MadeGif; url: string }>();
  useEffect(() => {
    const reader = new FileReader();
    /** Keeps the address once the file is read. */
    reader.onload = () => setShown({ of: made, url: reader.result as string });
    reader.readAsDataURL(new Blob([made.data], { type: "image/gif" }));
    return () => {
      reader.onload = null;
    };
  }, [made]);
  return (
    shown?.of === made && (
      // eslint-disable-next-line @next/next/no-img-element -- a data address made on this device
      <img
        src={shown.url}
        alt="The new GIF"
        className="max-h-full max-w-full"
        style={{ background: CHECKERBOARD }}
      />
    )
  );
};

/** GIF Maker: turns pictures into a moving GIF. */
const GifMaker = () => {
  const pictures = usePictures();
  const [delay, setDelay] = useState(0.5);
  const [hold, setHold] = useState(0);
  const [isBounce, setIsBounce] = useState(false);
  const [isReversed, setIsReversed] = useState(false);
  const [side, setSide] = useState<(typeof SIDES)[number]["value"]>("480");
  const [shape, setShape] = useState<(typeof SHAPES)[number]["value"]>("first");
  const [fit, setFit] = useState<"cover" | "contain">("contain");
  const [shades, setShades] = useState<(typeof SHADES)[number]["value"]>("256");
  const [plays, setPlays] = useState<(typeof PLAYS)[number]["value"]>("0");
  const [background, setBackground] = useState("#ffffff");
  const [isClear, setIsClear] = useState(false);

  const all = pictures.entries.filter(isOpen);
  const open = all.slice(0, MOST_SHOTS);
  const isOpening = pictures.entries.some(({ look, error }) => !look && !error);
  const [across, down] = shape.split(":").map(Number);
  const ids = open.map(({ id }) => id).join();
  const isReady = open.length > 1 && !isOpening;
  const { output: made, error } = useJob(
    "gif",
    isReady
      ? {
          sources: open.map(({ file, page }) => ({ file, page })),
          size: frameSize(
            open[0].look,
            Number(side),
            shape === "first" ? undefined : across / down,
          ),
          fit,
          background: isClear ? undefined : background,
          colors: Number(shades),
          shots: planShots(open.length, {
            delay: Math.round(delay * 1000),
            hold: Math.round(hold * 1000),
            isBounce,
            isReversed,
          }),
          plays: Number(plays),
        }
      : undefined,
    ids,
  );

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop the pictures for your GIF"
        makeSample={makeSamplePictures}
      />
    );

  return (
    <div className="space-y-5">
      <PictureOrder pictures={pictures} />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Time for each picture"
          unit=" s"
          min={0.02}
          max={5}
          step={0.02}
          value={delay}
          onChange={setDelay}
        />
        <Slider
          label="Extra time for the last one"
          unit=" s"
          min={0}
          max={5}
          step={0.1}
          value={hold}
          onChange={setHold}
        />
      </div>
      <OptionBar>
        <InlineSelect
          label="Longest side"
          value={side}
          options={SIDES}
          onChange={setSide}
        />
        <InlineSelect
          label="Shape"
          value={shape}
          options={SHAPES}
          onChange={setShape}
        />
        <InlineSelect
          label="Other shapes"
          value={fit}
          options={FITS}
          onChange={setFit}
        />
        <InlineSelect
          label="Colors"
          value={shades}
          options={SHADES}
          onChange={setShades}
        />
        <InlineSelect
          label="Plays"
          value={plays}
          options={PLAYS}
          onChange={setPlays}
        />
        <Checkbox
          label="Back and forth"
          checked={isBounce}
          onChange={(event) => setIsBounce(event.target.checked)}
        />
        <Checkbox
          label="Backwards"
          checked={isReversed}
          onChange={(event) => setIsReversed(event.target.checked)}
        />
        <Checkbox
          label="See-through background"
          checked={isClear}
          onChange={(event) => setIsClear(event.target.checked)}
        />
        {!isClear && (
          <ColorChoice
            label="Background"
            value={background}
            colors={COLORS}
            onChange={setBackground}
          />
        )}
      </OptionBar>
      {all.length > MOST_SHOTS && (
        <p className="text-sm text-warning">
          A GIF takes up to {MOST_SHOTS} pictures here. The others are left out.
        </p>
      )}
      <div className="flex h-[45vh] items-center justify-center rounded-lg border border-border bg-surface-muted p-3">
        {made ? (
          <MovingPicture made={made} />
        ) : error ? (
          <StatusLine error={error} />
        ) : (
          <p role="status" className="text-sm text-muted">
            {isReady
              ? "Making the GIF…"
              : isOpening
                ? "Opening the pictures…"
                : "Add at least two pictures."}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button
          size="lg"
          disabled={!made}
          onClick={() =>
            made &&
            downloadBlob(
              new Blob([made.data], { type: "image/gif" }),
              "animation.gif",
            )
          }
        >
          <Download aria-hidden="true" />
          Download
        </Button>
        {made && (
          <p className="text-sm text-muted tabular-nums">
            {made.width} × {made.height} pixels, {made.frames} frames,{" "}
            {Math.round(made.seconds * 100) / 100} s,{" "}
            {formatBytes(made.data.length)}
          </p>
        )}
        <Button variant="ghost" className="ml-auto" onClick={pictures.clear}>
          Start over
        </Button>
      </div>
    </div>
  );
};

export default GifMaker;
