"use client";

import { useState } from "react";
import { Scaling } from "lucide-react";

import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import type { Size } from "@/tools/image/_kit/size-plan";
import { readWhole } from "@/tools/image/_kit/whole-number";

import type { VideoChange } from "../_kit/convert-video";
import { NoPreview } from "../_kit/no-preview";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { evenSize, toShortSide } from "../_kit/sizes";
import type { OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { VideoAction } from "../_kit/video-action";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";
import { FramedPreview } from "./framed-preview";

const MODES = [
  { value: "scale", label: "Same shape" },
  { value: "shape", label: "New shape" },
] as const;

const SCALES = [
  { value: "2160", label: "2160p, 4K" },
  { value: "1440", label: "1440p" },
  { value: "1080", label: "1080p, Full HD" },
  { value: "720", label: "720p, HD" },
  { value: "480", label: "480p" },
  { value: "360", label: "360p" },
  { value: "own", label: "My own width" },
] as const;

const SHAPES = [
  { value: "1080x1920", label: "9:16, upright" },
  { value: "1080x1350", label: "4:5, portrait post" },
  { value: "1080x1080", label: "1:1, square" },
  { value: "1920x1080", label: "16:9, wide" },
  { value: "own", label: "My own pixels" },
] as const;

const FILLS = [
  { value: "blur", label: "Blurred video" },
  { value: "#000000", label: "Black" },
  { value: "#ffffff", label: "White" },
  { value: "cover", label: "Nothing, cut off the sides" },
] as const;

/** Sides that can be typed, in pixels. */
const LEAST = 64;
const MOST = 4096;

/** The settings for one video. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { width, height } = entry.info.video!;
  const original = { width, height };
  const short = Math.min(width, height);
  const stage = useStage(entry);
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("scale");
  const [scale, setScale] = useState<(typeof SCALES)[number]["value"]>(
    () => SCALES.find(({ value }) => Number(value) < short)?.value ?? "720",
  );
  const [shape, setShape] =
    useState<(typeof SHAPES)[number]["value"]>("1080x1920");
  const [fill, setFill] = useState<(typeof FILLS)[number]["value"]>("blur");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [typed, setTyped] = useState({ width: "1280", height: "720" });
  const typedWidth = readWhole(typed.width, LEAST, MOST);
  const typedHeight = readWhole(typed.height, LEAST, MOST);
  const isShape = mode === "shape";
  const isOwn = (isShape ? shape : scale) === "own";

  /** Works out the new size, or nothing while a number is missing. */
  const plan = (): Size | undefined => {
    if (isShape && !isOwn) {
      const [across, down] = shape.split("x").map(Number);
      return { width: across, height: down };
    }
    if (!isOwn) return toShortSide(original, Number(scale));
    if (!typedWidth.value) return undefined;
    if (!isShape)
      return evenSize({
        width: typedWidth.value,
        height: (typedWidth.value * height) / width,
      });
    return typedHeight.value
      ? evenSize({ width: typedWidth.value, height: typedHeight.value })
      : undefined;
  };
  const size = plan();
  const isLarger = size && size.width * size.height > width * height * 1.02;
  const change: VideoChange = {
    quality,
    always: true,
    size,
    ...(isShape && { fit: fill === "cover" ? "cover" : { fill } }),
  };

  return (
    <>
      {!stage.canPlay && <NoPreview />}
      {isShape && size && fill !== "cover" ? (
        <div className={stage.canPlay ? undefined : "hidden"}>
          <FramedPreview stage={stage} size={size} fill={fill} />
        </div>
      ) : (
        <div
          className={
            stage.canPlay
              ? "flex justify-center rounded-lg border border-border bg-surface-muted p-4"
              : "hidden"
          }
        >
          <video
            {...stage.video}
            aria-label="Preview of the new shape"
            className="rounded-md bg-black object-cover"
            style={
              size && {
                aspectRatio: `${size.width} / ${size.height}`,
                width: `min(100%, calc(60vh * ${size.width / size.height}))`,
              }
            }
          />
        </div>
      )}
      {stage.canPlay && (
        <PlayBar player={stage.player} duration={entry.info.duration} />
      )}
      <OptionBar>
        <SegmentedControl
          label="What to change"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        {isShape ? (
          <>
            <InlineSelect
              label="Shape"
              value={shape}
              options={SHAPES}
              onChange={setShape}
            />
            <InlineSelect
              label="Fill the space with"
              value={fill}
              options={FILLS}
              onChange={setFill}
            />
          </>
        ) : (
          <InlineSelect
            label="Size"
            value={scale}
            options={SCALES}
            onChange={setScale}
          />
        )}
        <InlineSelect
          label="Quality"
          value={quality}
          options={VIDEO_QUALITIES}
          onChange={setQuality}
        />
      </OptionBar>
      {isOwn && (
        <div className="grid max-w-md grid-cols-2 gap-4">
          <NumberField
            label="Width"
            suffix="px"
            value={typed.width}
            error={typedWidth.error}
            onChange={(text) => setTyped({ ...typed, width: text })}
          />
          {isShape && (
            <NumberField
              label="Height"
              suffix="px"
              value={typed.height}
              error={typedHeight.error}
              onChange={(text) => setTyped({ ...typed, height: text })}
            />
          )}
        </div>
      )}
      {size && (
        <p role="status" className="text-sm text-muted tabular-nums">
          {width} × {height} becomes {size.width} × {size.height} pixels.
          {isLarger &&
            " That is larger than the original. It fills a larger frame, but shows no new details."}
        </p>
      )}
      <VideoAction
        entry={entry}
        change={change}
        suffix={size ? `${size.width}x${size.height}` : "resized"}
        label="Resize video"
        busyLabel="Resizing"
        icon={Scaling}
        disabled={!size}
      />
    </>
  );
};

/** Video Resizer: changes the pixels of a video, or brings it to another shape. */
const VideoResizer = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default VideoResizer;
