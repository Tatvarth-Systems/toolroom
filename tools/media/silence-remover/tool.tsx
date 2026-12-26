"use client";

import { useMemo, useState } from "react";
import { Pause, Play, Scissors } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { Progress } from "@/tools/files/_kit/progress";

import { writeTime } from "../_kit/clock";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import { SoundAction } from "../_kit/sound-action";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFileUrl } from "../_kit/use-file-url";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";
import { findPauses, keepBetween, suggestThreshold } from "./logic";
import { PauseStrip } from "./pause-strip";

const PLACES = [
  { value: "all", label: "All pauses" },
  { value: "ends", label: "Only start and end" },
] as const;

/** The settings, once the recording has been measured. */
const Settings = ({
  entry,
  peaks,
  levels,
}: {
  entry: OpenMedia;
  peaks: Float32Array;
  levels: Float32Array;
}) => {
  const { duration } = entry.info;
  const suggested = useMemo(() => suggestThreshold(levels), [levels]);
  const [threshold, setThreshold] = useState(suggested);
  const [shortest, setShortest] = useState(0.6);
  const [leave, setLeave] = useState(0.3);
  const [place, setPlace] = useState<(typeof PLACES)[number]["value"]>("all");
  const url = useFileUrl(entry.file);
  const player = usePlayer();

  const kept = useMemo(
    () =>
      keepBetween(findPauses(levels, duration, threshold, shortest), duration, {
        leave,
        endsOnly: place === "ends",
      }),
    [levels, duration, threshold, shortest, leave, place],
  );
  const length = kept.reduce((sum, { start, end }) => sum + end - start, 0);
  const saved = duration - length;
  const [first] = kept;
  const cuts = first
    ? kept.length -
      1 +
      Number(first.start > 0) +
      Number(kept.at(-1)!.end < duration)
    : 0;

  return (
    <>
      <audio {...player.props} src={url} preload="auto" className="hidden" />
      <PauseStrip
        peaks={peaks}
        duration={duration}
        kept={kept}
        now={player.now}
        onSeek={player.seek}
      />
      <PlayBar player={player} duration={duration} />
      <SegmentedControl
        label="Where to cut"
        options={PLACES}
        value={place}
        onChange={setPlace}
      />
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
        <Slider
          label="Quieter than"
          unit=" dB"
          min={-70}
          max={-10}
          value={threshold}
          onChange={setThreshold}
        />
        <Slider
          label="For at least"
          unit=" s"
          min={0.1}
          max={5}
          step={0.1}
          value={shortest}
          onChange={setShortest}
        />
        <Slider
          label="Leave of each pause"
          unit=" s"
          min={0}
          max={2}
          step={0.05}
          value={leave}
          onChange={setLeave}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          disabled={!first}
          onClick={() =>
            player.isPlaying ? player.pause() : player.play(kept)
          }
        >
          {player.isPlaying ? (
            <Pause aria-hidden="true" />
          ) : (
            <Play aria-hidden="true" />
          )}
          {player.isPlaying ? "Pause" : "Play result"}
        </Button>
        {threshold !== suggested && (
          <Button variant="ghost" onClick={() => setThreshold(suggested)}>
            Back to {suggested} dB
          </Button>
        )}
      </div>
      <p role="status" className="text-sm text-muted tabular-nums">
        {!first
          ? "Everything counts as silence. Move Quieter than to the left."
          : cuts
            ? `${pluralize(cuts, "cut")}. ${writeTime(duration, 1)} becomes ${writeTime(length, 1)}, which is ${writeTime(saved, 1)} shorter.`
            : "No pause found with these settings. Move Quieter than to the right, or choose a shorter time."}
      </p>
      <SoundAction
        entry={entry}
        edit={{ kind: "keep", ranges: kept }}
        suffix="no-silence"
        label="Remove silence"
        busyLabel="Cutting"
        icon={Scissors}
        disabled={!cuts}
      />
    </>
  );
};

/** Measures one recording first. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, pcm } = entry;
  const { busy, progress, output, error, cancel } = useAutoJob(
    "findLevels",
    useMemo(() => ({ source: { file, pcm } }), [file, pcm]),
  );
  return (
    <>
      {busy && (
        <Progress
          label="Looking for pauses"
          progress={progress}
          onCancel={cancel}
        />
      )}
      {error && <StatusLine error={error} />}
      {output && <Settings entry={entry} {...output} />}
    </>
  );
};

/** Silence Remover: finds pauses in a recording and shortens them. */
const SilenceRemover = () => (
  <SingleMedia need="sound">{(entry) => <Editor entry={entry} />}</SingleMedia>
);

export default SilenceRemover;
