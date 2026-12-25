"use client";

import { useMemo, useState } from "react";
import { SquareSplitHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Progress } from "@/tools/files/_kit/progress";
import { readDecimal, readWhole } from "@/tools/image/_kit/whole-number";

import { writeTime } from "../_kit/clock";
import { CutMarks } from "../_kit/cut-marks";
import { CutStrip } from "../_kit/cut-strip";
import { stemOf } from "../_kit/describe";
import type { JobInput } from "../_kit/jobs";
import { MadeParts } from "../_kit/made-parts";
import { NoPreview } from "../_kit/no-preview";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { FilmStrip } from "../_kit/timeline";
import { useAutoJob } from "../_kit/use-auto-job";
import { useJob } from "../_kit/use-job";
import type { OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { changedKind, homeKind } from "../_kit/video-formats";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";
import { MOST_PARTS, planParts, type SplitPlan } from "./logic";

const MODES = [
  { value: "length", label: "By length" },
  { value: "count", label: "Equal parts" },
  { value: "marks", label: "At my marks" },
] as const;

const LENGTHS = [
  { value: "15", label: "15 seconds" },
  { value: "30", label: "30 seconds" },
  { value: "60", label: "1 minute" },
  { value: "90", label: "90 seconds" },
  { value: "600", label: "10 minutes" },
  { value: "own", label: "My own length" },
] as const;

const WAYS = [
  { value: "fast", label: "Fast" },
  { value: "exact", label: "Exact" },
] as const;

/** Pictures in the strip. */
const SHOTS = 12;

/** The settings for one video. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, info } = entry;
  const { duration } = info;
  const stage = useStage(entry);
  const { player } = stage;
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("length");
  const [length, setLength] = useState<(typeof LENGTHS)[number]["value"]>(
    () =>
      LENGTHS.findLast(({ value }) => Number(value) < duration)?.value ?? "own",
  );
  const [typed, setTyped] = useState({ seconds: "5", count: "3" });
  const [marks, setMarks] = useState<readonly number[]>([]);
  const [way, setWay] = useState<(typeof WAYS)[number]["value"]>("fast");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const keys = useAutoJob(
    "keyFrames",
    useMemo(() => ({ file }), [file]),
  );
  const shots = useAutoJob(
    "thumbnails",
    useMemo(() => ({ file, count: SHOTS, height: 80 }), [file]),
  );
  const isFast = way === "fast";
  const ownSeconds = readDecimal(typed.seconds, 1, 36_000);
  const count = readWhole(typed.count, 2, MOST_PARTS);
  const seconds = length === "own" ? ownSeconds.value : Number(length);

  /** Reads the settings, or gives nothing while a number is missing. */
  const readPlan = (): SplitPlan | undefined => {
    if (mode === "marks") return { by: "marks", marks };
    if (mode === "count")
      return count.value ? { by: "count", count: count.value } : undefined;
    return seconds ? { by: "length", seconds } : undefined;
  };
  const plan = readPlan();
  const parts = plan
    ? planParts(duration, plan, isFast ? keys.output : undefined)
    : [];
  const longest = Math.max(0, ...parts.map(({ start, end }) => end - start));
  const isTooLong =
    plan?.by === "length" && isFast && longest > plan.seconds + 0.15;

  const kind = isFast ? homeKind(info.kind) : changedKind(info.kind);
  const stem = stemOf(file.name);
  const key = JSON.stringify([parts, way, quality]);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"splitVideo">;
  } | null>(null);
  const { run, cancel, read } = useJob("splitVideo");
  const { busy, progress, output, error } = read(
    work?.key === key ? work.job : null,
  );

  /** Cuts the video. */
  const split = async () => {
    const job = { file, kind, stem, quality, exact: !isFast, parts };
    setWork({ key, job });
    await run(job);
  };

  /** Says what will come out. */
  const describe = (): string => {
    if (isFast && keys.busy) return "Looking for places to cut…";
    if (parts.length < 2)
      return mode === "marks"
        ? "Move the player to where a new part should begin, then press Cut here."
        : isFast && keys.output && keys.output.length < 2
          ? "This video has no place inside where it can be cut without loss. Choose Exact."
          : "With these settings it stays in one piece.";
    if (parts.length > MOST_PARTS)
      return `That would be ${parts.length} parts. Up to ${MOST_PARTS} are possible, so choose longer ones.`;
    return `${parts.length} parts, the longest ${writeTime(longest, 1)}. ${
      isFast
        ? "Picture and sound are copied as they are, so cuts move to the nearest possible picture."
        : "Cuts are exact. The picture is written anew, which takes longer."
    }`;
  };

  return (
    <>
      {stage.canPlay ? (
        <video
          {...stage.video}
          className="max-h-112 w-full rounded-lg bg-black"
        />
      ) : (
        <NoPreview />
      )}
      <CutStrip
        duration={duration}
        parts={parts.length > MOST_PARTS ? [] : parts}
        now={player.now}
        onSeek={player.seek}
      >
        {shots.output && <FilmStrip pictures={shots.output} />}
      </CutStrip>
      <PlayBar player={player} duration={duration} />
      <OptionBar>
        <SegmentedControl
          label="How to divide"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        {mode === "length" && (
          <InlineSelect
            label="Longest part"
            value={length}
            options={LENGTHS}
            onChange={setLength}
          />
        )}
        <SegmentedControl
          label="How to cut"
          options={WAYS}
          value={way}
          onChange={setWay}
        />
        {!isFast && (
          <InlineSelect
            label="Quality"
            value={quality}
            options={VIDEO_QUALITIES}
            onChange={setQuality}
          />
        )}
      </OptionBar>
      {mode === "length" && length === "own" && (
        <NumberField
          label="Longest part"
          suffix="s"
          className="max-w-48"
          value={typed.seconds}
          error={ownSeconds.error}
          onChange={(text) => setTyped({ ...typed, seconds: text })}
        />
      )}
      {mode === "count" && (
        <NumberField
          label="Number of parts"
          className="max-w-48"
          value={typed.count}
          error={count.error}
          onChange={(text) => setTyped({ ...typed, count: text })}
        />
      )}
      {mode === "marks" && (
        <CutMarks marks={marks} now={player.now} onChange={setMarks} />
      )}
      <p role="status" className="text-sm text-muted tabular-nums">
        {describe()}
      </p>
      {isTooLong && (
        <p className="text-sm text-warning">
          This video has few places where it can be cut without loss, so one
          part is longer than you asked for. Choose Exact to keep the limit.
        </p>
      )}
      {busy ? (
        <Progress label="Splitting" progress={progress} onCancel={cancel} />
      ) : (
        <Button
          size="lg"
          disabled={
            parts.length < 2 ||
            parts.length > MOST_PARTS ||
            (isFast && !keys.output)
          }
          onClick={() => void split()}
        >
          <SquareSplitHorizontal aria-hidden="true" />
          Split video
        </Button>
      )}
      {(error ?? (isFast && keys.error)) && (
        <StatusLine error={error ?? keys.error} />
      )}
      {output && <MadeParts made={output.parts} stem={stem} />}
    </>
  );
};

/** Video Splitter: cuts a video into several files. */
const VideoSplitter = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default VideoSplitter;
