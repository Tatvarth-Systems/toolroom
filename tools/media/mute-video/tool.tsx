"use client";

import { useMemo, useState } from "react";
import { Plus, VolumeX, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";

import { writeTime } from "../_kit/clock";
import type { VideoChange } from "../_kit/convert-video";
import { NoPreview } from "../_kit/no-preview";
import { openness } from "../_kit/silence";
import { SingleMedia } from "../_kit/single-media";
import { FilmStrip, Timeline } from "../_kit/timeline";
import { TrimControls } from "../_kit/trim-controls";
import type { Range } from "../_kit/types";
import { useAutoJob } from "../_kit/use-auto-job";
import type { OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { VideoAction } from "../_kit/video-action";

const MODES = [
  { value: "whole", label: "Whole video" },
  { value: "part", label: "Only parts" },
] as const;

const COVERS = [
  { value: "silence", label: "Silence" },
  { value: "beep", label: "Beep" },
] as const;

/** Pictures in the strip. */
const SHOTS = 12;

/** Seconds that are played before and after a part, to hear the change. */
const AROUND = 1.5;

/** The settings for one video. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, info } = entry;
  const { duration } = info;
  const stage = useStage(entry);
  const { player } = stage;
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("whole");
  const [cover, setCover] =
    useState<(typeof COVERS)[number]["value"]>("silence");
  const [range, setRange] = useState<Range>({
    start: duration * 0.4,
    end: duration * 0.6,
  });
  const [parts, setParts] = useState<readonly Range[]>([]);
  const isWhole = mode === "whole";
  const shots = useAutoJob(
    "thumbnails",
    useMemo(
      () => (isWhole ? null : { file, count: SHOTS, height: 80 }),
      [file, isWhole],
    ),
  );
  const ranges = [...parts, range];
  const isSilent = isWhole || openness(player.now, ranges) < 0.5;

  const change: VideoChange = isWhole
    ? { quality: "high", asIs: true, mute: true }
    : {
        quality: "high",
        asIs: true,
        cover: { ranges, beep: cover === "beep" },
      };

  if (!info.audio)
    return (
      <StatusLine error="This video has no sound, so there is nothing to mute." />
    );
  return (
    <>
      {!stage.canPlay && <NoPreview />}
      <video
        {...stage.video}
        muted={isSilent}
        controls={isWhole}
        className={
          stage.canPlay ? "max-h-112 w-full rounded-lg bg-black" : "hidden"
        }
      />
      <OptionBar>
        <SegmentedControl
          label="What to mute"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        {!isWhole && (
          <SegmentedControl
            label="What to put there"
            options={COVERS}
            value={cover}
            onChange={setCover}
          />
        )}
      </OptionBar>
      {!isWhole && (
        <>
          <Timeline
            duration={duration}
            range={range}
            now={player.now}
            isInverted
            onRange={setRange}
            onSeek={player.seek}
          >
            {shots.output && <FilmStrip pictures={shots.output} />}
          </Timeline>
          <TrimControls
            range={range}
            duration={duration}
            now={player.now}
            isPlaying={player.isPlaying}
            canPlay={stage.canPlay}
            length={duration}
            onRange={setRange}
            onSeek={player.seek}
            onPlay={() =>
              player.play([
                {
                  start: Math.max(0, range.start - AROUND),
                  end: Math.min(duration, range.end + AROUND),
                },
              ])
            }
            onPause={player.pause}
          />
          <div className="flex flex-wrap items-center gap-2">
            {parts.map((part, index) => (
              <Button
                key={`${part.start}-${part.end}`}
                variant="secondary"
                size="sm"
                aria-label={`Remove the part from ${writeTime(part.start, 1)} to ${writeTime(part.end, 1)}`}
                onClick={() =>
                  setParts(parts.filter((_, place) => place !== index))
                }
              >
                {writeTime(part.start, 1)} to {writeTime(part.end, 1)}
                <X aria-hidden="true" />
              </Button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setParts([...parts, range]);
                const start = Math.min(range.end + 1, duration * 0.95);
                setRange({
                  start,
                  end: Math.min(duration, start + duration * 0.05),
                });
              }}
            >
              <Plus aria-hidden="true" />
              Mark another part
            </Button>
          </div>
        </>
      )}
      <p role="status" className="text-xs text-muted">
        {isWhole
          ? "The sound track is taken out of the file. The picture stays exactly as it is."
          : cover === "beep"
            ? "The beep is heard in the new file only. The preview is silent there."
            : "The marked parts become silent. The picture stays exactly as it is."}
      </p>
      <VideoAction
        entry={entry}
        change={change}
        suffix="muted"
        label="Mute video"
        busyLabel="Muting"
        icon={VolumeX}
      />
    </>
  );
};

/** Mute Video: takes the sound out of a video, or silences parts of it. */
const MuteVideo = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default MuteVideo;
