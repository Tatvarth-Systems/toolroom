"use client";

import { useState } from "react";
import { Minimize2 } from "lucide-react";

import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { readDecimal } from "@/tools/image/_kit/whole-number";

import { MediaConverter } from "../_kit/converter";
import { stemOf } from "../_kit/describe";
import { runJob } from "../_kit/run-job";
import { pickLargeTarget } from "../_kit/save-target";
import type { OpenMedia } from "../_kit/use-media";
import { leastBytes, planLevel, planLimit, type Level } from "./plan";

type Way = "level" | "limit";

const WAYS = [
  { value: "level", label: "By quality" },
  { value: "limit", label: "To a size" },
] as const satisfies readonly { value: Way; label: string }[];

const LEVELS = [
  { value: "light", label: "Light, best picture" },
  { value: "medium", label: "Medium" },
  { value: "strong", label: "Strong, smallest file" },
] as const satisfies readonly { value: Level; label: string }[];

const SIZES = [
  { value: "0", label: "As it is" },
  { value: "1080", label: "1080p at most" },
  { value: "720", label: "720p at most" },
  { value: "480", label: "480p at most" },
] as const;

/** Limits are counted in millions, so that a file also fits where a megabyte is a little more. */
const MB = 1_000_000;

/** Writes a size the way limits are counted, rounded so that the number can be typed in as it stands. */
const limitText = (bytes: number, round: "up" | "down"): string =>
  `${(round === "up" ? Math.ceil : Math.floor)((bytes / MB) * 10) / 10} MB`;

/** Video Compressor: makes videos smaller, by quality or to a size limit. */
const VideoCompressor = () => {
  const [way, setWay] = useState<Way>("level");
  const [level, setLevel] = useState<Level>("medium");
  const [most, setMost] = useState<(typeof SIZES)[number]["value"]>("0");
  const [typed, setTyped] = useState("20");
  const typedLimit = readDecimal(typed, 0.1, 10_000);
  const limit = typedLimit.value && typedLimit.value * MB;

  /** Works out how a video gets smaller. Nothing is planned for one that fits already or can't fit. */
  const planFor = ({ file, info }: OpenMedia) => {
    if (way === "level") return planLevel(info, file.size, level, Number(most));
    return limit && file.size > limit ? planLimit(info, limit) : undefined;
  };

  /** Says what becomes of a file. */
  const describe = (entry: OpenMedia) => {
    if (way === "limit" && !limit) return undefined;
    if (way === "limit" && entry.file.size <= limit!)
      return "Fits already and stays as it is";
    const plan = planFor(entry);
    if (!plan)
      return `Too long for this size. At least ${limitText(leastBytes(entry.info), "up")} is needed`;
    const { width, height } = plan.size;
    const isCalmed =
      (entry.info.video!.frameRate ?? 30) > plan.mostFrames * 1.05;
    const pace = isCalmed ? `, ${plan.mostFrames} frames a second` : "";
    const size =
      way === "limit"
        ? `at most ${limitText(plan.expected, "down")}`
        : `about ${formatBytes(plan.expected)}`;
    return `Will be ${size}, ${width} × ${height}${pace}`;
  };

  return (
    <MediaConverter
      need="picture"
      settings={{ way, level, most, limit }}
      describe={describe}
      zipName="compressed-videos"
      action="Compress"
      icon={Minimize2}
      work={async (entry, { isSingle, ...options }) => {
        const { file, info } = entry;
        if (way === "limit" && !limit)
          throw new Error("Type the size that the file may have.");
        if (way === "limit" && file.size <= limit!)
          return {
            name: file.name,
            size: file.size,
            data: file,
            duration: info.duration,
            notes: ["This video fits already, so nothing was changed."],
          };
        const plan = planFor(entry);
        if (!plan)
          throw new Error(
            "This video is too long for this size. Cut it first, or allow a larger file.",
          );
        const stem = `${stemOf(file.name)}-small`;
        const handle =
          isSingle && way === "level"
            ? await pickLargeTarget(plan.expected, `${stem}.mp4`)
            : undefined;
        if (handle === null) throw new Error("No place to save was chosen.");
        return runJob(
          "compressVideo",
          {
            file,
            stem,
            plan,
            limit: way === "limit" ? limit : undefined,
            handle,
          },
          options,
        );
      }}
    >
      {() => (
        <div className="space-y-4">
          <OptionBar>
            <SegmentedControl
              label="How to compress"
              options={WAYS}
              value={way}
              onChange={setWay}
            />
            {way === "level" && (
              <>
                <InlineSelect
                  label="Strength"
                  value={level}
                  options={LEVELS}
                  onChange={setLevel}
                />
                <InlineSelect
                  label="Picture size"
                  value={most}
                  options={SIZES}
                  onChange={setMost}
                />
              </>
            )}
          </OptionBar>
          {way === "limit" && (
            <NumberField
              className="max-w-xs"
              label="Largest size of each file"
              suffix="MB"
              value={typed}
              error={typedLimit.error}
              hint="Picture size and frame rate are chosen to look best within it."
              onChange={setTyped}
            />
          )}
        </div>
      )}
    </MediaConverter>
  );
};

export default VideoCompressor;
