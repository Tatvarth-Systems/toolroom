"use client";

import { useMemo, useState } from "react";
import { Undo2 } from "lucide-react";

import { SegmentedControl } from "@/components/ui/segmented-control";

import { SingleMedia } from "../_kit/single-media";
import { SoundAction } from "../_kit/sound-action";
import { Timeline, Waveform } from "../_kit/timeline";
import { TrimControls } from "../_kit/trim-controls";
import { useAutoJob } from "../_kit/use-auto-job";
import { useFileUrl } from "../_kit/use-file-url";
import type { OpenMedia } from "../_kit/use-media";
import { usePlayer } from "../_kit/use-player";

const RESTS = [
  { value: "keep", label: "Keep the rest around it" },
  { value: "drop", label: "Only this part" },
] as const;

/** Bars in the waveform; more than any screen shows. */
const PEAKS = 3000;

/** The editor for one recording. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, pcm, info } = entry;
  const { duration } = info;
  const [range, setRange] = useState({ start: 0, end: duration });
  const [rest, setRest] = useState<(typeof RESTS)[number]["value"]>("keep");
  const peaks = useAutoJob(
    "peaks",
    useMemo(() => ({ source: { file, pcm }, count: PEAKS }), [file, pcm]),
  );
  const url = useFileUrl(file);
  const player = usePlayer();
  const isWhole = range.start <= 0 && range.end >= duration;

  return (
    <>
      <audio {...player.props} src={url} preload="auto" className="hidden" />
      <Timeline
        duration={duration}
        range={range}
        now={player.now}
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
        length={
          rest === "keep" && !isWhole ? duration : range.end - range.start
        }
        playLabel="Play the marked part"
        onRange={setRange}
        onSeek={player.seek}
        onPlay={() => player.play([range])}
        onPause={player.pause}
      />
      {!isWhole && (
        <SegmentedControl
          label="What to do with the rest"
          options={RESTS}
          value={rest}
          onChange={setRest}
        />
      )}
      <p role="status" className="text-sm text-muted">
        {isWhole
          ? "The whole recording will play backwards. Move the handles to turn only a part."
          : rest === "keep"
            ? "Only the marked part will play backwards, in its place."
            : "The new file will hold only the marked part, backwards."}
      </p>
      <SoundAction
        entry={entry}
        edit={{ kind: "reverse", range, keepRest: rest === "keep" }}
        suffix="reversed"
        label="Reverse audio"
        busyLabel="Reversing"
        icon={Undo2}
      />
    </>
  );
};

/** Reverse Audio: plays a recording, or a part of it, backwards. */
const ReverseAudio = () => (
  <SingleMedia need="sound">{(entry) => <Editor entry={entry} />}</SingleMedia>
);

export default ReverseAudio;
