"use client";

import { useMemo, useState } from "react";
import { Scissors } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { Progress } from "@/tools/files/_kit/progress";

import { stemOf } from "../_kit/describe";
import { MadeMediaPanel } from "../_kit/made-media";
import { SingleMedia } from "../_kit/single-media";
import { FIRST_SOUND, SoundHint, SoundOptions } from "../_kit/sound-options";
import { Timeline, Waveform } from "../_kit/timeline";
import { TrimControls } from "../_kit/trim-controls";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFileUrl } from "../_kit/use-file-url";
import { useJob } from "../_kit/use-job";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";
import { gainAt, keptRanges, totalOf, type Mode } from "./logic";

const MODES = [
  { value: "keep", label: "Keep the part" },
  { value: "remove", label: "Take it out" },
] as const satisfies readonly { value: Mode; label: string }[];

/** Bars in the waveform; more than any screen shows. */
const PEAKS = 3000;

/** The editor for one recording. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, pcm, info } = entry;
  const { duration } = info;
  const source = useMemo(() => ({ file, pcm }), [file, pcm]);
  const [range, setRange] = useState({ start: 0, end: duration });
  const [mode, setMode] = useState<Mode>("keep");
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [settings, setSettings] = useState(FIRST_SOUND);

  const peaks = useAutoJob(
    "peaks",
    useMemo(() => ({ source, count: PEAKS }), [source]),
  );
  const ranges = useMemo(
    () => keptRanges(range, mode, duration),
    [range, mode, duration],
  );
  const length = totalOf(ranges);
  const url = useFileUrl(file);
  const player = usePlayer((time) => gainAt(time, ranges, fadeIn, fadeOut));

  const input = useMemo(
    () =>
      ranges.length
        ? {
            source,
            stem: `${stemOf(file.name)}-cut`,
            settings,
            ranges,
            fadeIn,
            fadeOut,
          }
        : null,
    [source, file, settings, ranges, fadeIn, fadeOut],
  );
  const { run, cancel, read } = useJob("cutAudio");
  const { busy, progress, output, error } = read(input);

  return (
    <>
      <audio {...player.props} src={url} preload="auto" className="hidden" />
      <Timeline
        duration={duration}
        range={range}
        now={player.now}
        isInverted={mode === "remove"}
        onRange={setRange}
        onSeek={player.seek}
      >
        {peaks.output ? (
          <Waveform peaks={peaks.output} />
        ) : (
          <p className="flex h-full items-center justify-center text-xs text-muted">
            {peaks.error ?? "Drawing the waveform…"}
          </p>
        )}
      </Timeline>
      <TrimControls
        range={range}
        duration={duration}
        now={player.now}
        isPlaying={player.isPlaying}
        length={length}
        onRange={setRange}
        onSeek={player.seek}
        onPlay={() => player.play(ranges)}
        onPause={player.pause}
      />
      <SegmentedControl
        label="What to do with the marked part"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Fade in"
          unit=" s"
          min={0}
          max={10}
          step={0.5}
          value={fadeIn}
          onChange={setFadeIn}
        />
        <Slider
          label="Fade out"
          unit=" s"
          min={0}
          max={10}
          step={0.5}
          value={fadeOut}
          onChange={setFadeOut}
        />
      </div>
      <div className="space-y-2">
        <OptionBar>
          <SoundOptions value={settings} onChange={setSettings} />
        </OptionBar>
        <SoundHint kind={settings.kind} />
      </div>
      {busy ? (
        <Progress label="Cutting" progress={progress} onCancel={cancel} />
      ) : (
        <Button
          size="lg"
          disabled={!input}
          onClick={() => input && void run(input)}
        >
          <Scissors aria-hidden="true" />
          Cut audio
        </Button>
      )}
      {!ranges.length && (
        <StatusLine error="Nothing would be left. Mark a shorter part." />
      )}
      {error && <StatusLine error={error} />}
      {output && <MadeMediaPanel made={output} />}
    </>
  );
};

/** Audio Trimmer: keeps or takes out a part of a recording. */
const AudioTrimmer = () => (
  <SingleMedia need="sound">{(entry) => <Editor entry={entry} />}</SingleMedia>
);

export default AudioTrimmer;
