"use client";

import { useMemo, useState } from "react";
import { ScissorsLineDashed } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { Progress } from "@/tools/files/_kit/progress";
import { readDecimal, readWhole } from "@/tools/image/_kit/whole-number";

import { writeTime } from "../_kit/clock";
import { CutMarks } from "../_kit/cut-marks";
import { CutStrip } from "../_kit/cut-strip";
import { stemOf } from "../_kit/describe";
import type { JobInput } from "../_kit/jobs";
import { MadeParts } from "../_kit/made-parts";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { FIRST_SOUND, SoundHint, SoundOptions } from "../_kit/sound-options";
import { Waveform } from "../_kit/timeline";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFileUrl } from "../_kit/use-file-url";
import { useJob } from "../_kit/use-job";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";
import { findPauses, suggestThreshold } from "../silence-remover/logic";
import { MOST_PARTS, planParts, type SplitPlan } from "../video-splitter/logic";
import { cutsInPauses } from "./logic";

const MODES = [
  { value: "pauses", label: "At pauses" },
  { value: "length", label: "By length" },
  { value: "count", label: "Equal parts" },
  { value: "marks", label: "At my marks" },
] as const;

const LENGTHS = [
  { value: "0.5", label: "30 seconds" },
  { value: "1", label: "1 minute" },
  { value: "5", label: "5 minutes" },
  { value: "10", label: "10 minutes" },
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "60", label: "1 hour" },
  { value: "own", label: "My own length" },
] as const;

/** Share of a recording that is silent at least: two seconds in ten minutes. */
const SILENT = 0.003;

/** The settings for one recording. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, pcm, info } = entry;
  const { duration } = info;
  const source = useMemo(() => ({ file, pcm }), [file, pcm]);
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("pauses");
  const [length, setLength] = useState<(typeof LENGTHS)[number]["value"]>(
    () =>
      LENGTHS.findLast(({ value }) => Number(value) * 60 < duration)?.value ??
      "own",
  );
  const [typed, setTyped] = useState({ minutes: "0.1", count: "3" });
  const [marks, setMarks] = useState<readonly number[]>([]);
  const [pause, setPause] = useState(1);
  const [shortest, setShortest] = useState(duration > 300 ? 30 : 2);
  const [moved, setMoved] = useState<number>();
  const [settings, setSettings] = useState(FIRST_SOUND);
  const url = useFileUrl(file);
  const player = usePlayer();
  const look = useAutoJob(
    "findLevels",
    useMemo(() => ({ source }), [source]),
  );
  const levels = look.output?.levels;
  const suggested = useMemo(
    () => (levels ? suggestThreshold(levels, SILENT) : -40),
    [levels],
  );
  const threshold = moved ?? suggested;
  const found = useMemo(
    () =>
      levels
        ? cutsInPauses(
            findPauses(levels, duration, threshold, pause),
            duration,
            shortest,
          )
        : [],
    [levels, duration, threshold, pause, shortest],
  );
  const ownMinutes = readDecimal(typed.minutes, 0.02, 600);
  const count = readWhole(typed.count, 2, MOST_PARTS);
  const minutes = length === "own" ? ownMinutes.value : Number(length);

  /** Reads the settings, or gives nothing while a number is missing. */
  const readPlan = (): SplitPlan | undefined => {
    if (mode === "pauses") return { by: "marks", marks: found };
    if (mode === "marks") return { by: "marks", marks };
    if (mode === "count")
      return count.value ? { by: "count", count: count.value } : undefined;
    return minutes ? { by: "length", seconds: minutes * 60 } : undefined;
  };
  const plan = readPlan();
  const parts = plan ? planParts(duration, plan) : [];
  const isTooMany = parts.length > MOST_PARTS;
  const longest = Math.max(0, ...parts.map(({ start, end }) => end - start));
  const stem = stemOf(file.name);
  const key = JSON.stringify([parts, settings]);
  const [work, setWork] = useState<{
    key: string;
    job: JobInput<"splitAudio">;
  } | null>(null);
  const { run, cancel, read } = useJob("splitAudio");
  const { busy, progress, output, error } = read(
    work?.key === key ? work.job : null,
  );

  /** Cuts the recording. */
  const split = async () => {
    const job = { source, stem, settings, parts };
    setWork({ key, job });
    await run(job);
  };

  /** Says what will come out. */
  const describe = (): string => {
    if (mode === "pauses" && look.busy) return "Looking for pauses…";
    if (isTooMany)
      return `That would be ${parts.length} parts. Up to ${MOST_PARTS} are possible, so choose longer ones.`;
    if (parts.length > 1)
      return `${parts.length} parts, the longest ${writeTime(longest, 1)}.`;
    if (mode === "marks")
      return "Move the player to where a new part should begin, then press Cut here.";
    return mode === "pauses"
      ? "No pause fits these settings. Allow shorter pauses or shorter parts, or move Quieter than to the right."
      : "With these settings it stays in one piece.";
  };

  return (
    <>
      <audio {...player.props} src={url} preload="auto" className="hidden" />
      <CutStrip
        duration={duration}
        parts={isTooMany ? [] : parts}
        now={player.now}
        onSeek={player.seek}
      >
        {look.output && <Waveform peaks={look.output.peaks} />}
      </CutStrip>
      <PlayBar player={player} duration={duration} />
      <SegmentedControl
        label="How to divide"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      {mode === "pauses" && (
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
          <Slider
            label="Pauses of at least"
            unit=" s"
            min={0.2}
            max={6}
            step={0.1}
            value={pause}
            onChange={setPause}
          />
          <Slider
            label="Quieter than"
            unit=" dB"
            min={-70}
            max={-10}
            value={threshold}
            onChange={setMoved}
          />
          <Slider
            label="No part shorter than"
            unit=" s"
            min={1}
            max={180}
            value={shortest}
            onChange={setShortest}
          />
        </div>
      )}
      {mode === "length" && (
        <OptionBar>
          <InlineSelect
            label="Longest part"
            value={length}
            options={LENGTHS}
            onChange={setLength}
          />
        </OptionBar>
      )}
      {mode === "length" && length === "own" && (
        <NumberField
          label="Longest part"
          suffix="min"
          className="max-w-48"
          value={typed.minutes}
          error={ownMinutes.error}
          onChange={(text) => setTyped({ ...typed, minutes: text })}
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
      <div className="space-y-2">
        <OptionBar>
          <SoundOptions value={settings} onChange={setSettings} />
        </OptionBar>
        <SoundHint kind={settings.kind} />
      </div>
      {busy ? (
        <Progress label="Splitting" progress={progress} onCancel={cancel} />
      ) : (
        <Button
          size="lg"
          disabled={parts.length < 2 || isTooMany}
          onClick={() => void split()}
        >
          <ScissorsLineDashed aria-hidden="true" />
          Split audio
        </Button>
      )}
      {(error ?? look.error) && <StatusLine error={error ?? look.error} />}
      {output && <MadeParts made={output.parts} stem={stem} />}
    </>
  );
};

/** Audio Splitter: cuts a recording into several files. */
const AudioSplitter = () => (
  <SingleMedia need="sound">{(entry) => <Editor entry={entry} />}</SingleMedia>
);

export default AudioSplitter;
