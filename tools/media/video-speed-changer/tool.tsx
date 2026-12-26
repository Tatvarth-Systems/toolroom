"use client";

import { useState } from "react";
import { Gauge } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { writeTime } from "../_kit/clock";
import type { VideoChange } from "../_kit/convert-video";
import { NoPreview } from "../_kit/no-preview";
import { PlayBar } from "../_kit/play-bar";
import { SingleMedia } from "../_kit/single-media";
import type { OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { VideoAction } from "../_kit/video-action";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";

const SPEEDS = [0.25, 0.5, 0.75, 1.25, 1.5, 2, 4];

const SOUNDS = [
  { value: "pitch", label: "Natural voices" },
  { value: "tape", label: "Higher or deeper, like a tape" },
  { value: "mute", label: "No sound" },
] as const;

/** The settings for one video. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { info } = entry;
  const [factor, setFactor] = useState(2);
  const [sound, setSound] = useState<(typeof SOUNDS)[number]["value"]>("pitch");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [isLoop, setIsLoop] = useState(false);

  // The player shows the new speed right away.
  const stage = useStage(entry, {
    speed: factor,
    keepPitch: sound !== "tape",
  });

  const change: VideoChange = {
    quality,
    always: true,
    mute: sound === "mute",
    speed: { factor, keepPitch: sound === "pitch" },
  };
  return (
    <>
      {!stage.canPlay && <NoPreview />}
      <video
        {...stage.video}
        muted={sound === "mute"}
        loop={isLoop}
        className={
          stage.canPlay ? "max-h-112 w-full rounded-lg bg-black" : "hidden"
        }
      />
      {stage.canPlay && (
        <PlayBar player={stage.player} duration={info.duration} />
      )}
      <div className="space-y-3">
        <Slider
          label="Speed"
          unit="×"
          min={0.25}
          max={4}
          step={0.05}
          value={factor}
          onChange={setFactor}
        />
        <div className="flex flex-wrap gap-2">
          {SPEEDS.map((speed) => (
            <Button
              key={speed}
              variant="secondary"
              size="sm"
              aria-pressed={factor === speed}
              onClick={() => setFactor(speed)}
            >
              {speed}×
            </Button>
          ))}
        </div>
      </div>
      <OptionBar>
        {info.audio && (
          <InlineSelect
            label="Sound"
            value={sound}
            options={SOUNDS}
            onChange={setSound}
          />
        )}
        <InlineSelect
          label="Quality"
          value={quality}
          options={VIDEO_QUALITIES}
          onChange={setQuality}
        />
        <Checkbox
          label="Repeat the preview"
          checked={isLoop}
          onChange={(event) => setIsLoop(event.target.checked)}
        />
      </OptionBar>
      <p role="status" className="text-sm text-muted tabular-nums">
        {writeTime(info.duration, 1)} becomes{" "}
        {writeTime(info.duration / factor, 1)}.
        {factor < 0.5 &&
          " This slow, single frames become visible unless the video was recorded with many of them."}
      </p>
      <VideoAction
        entry={entry}
        change={change}
        suffix={`${factor}x`}
        label="Change speed"
        busyLabel="Changing the speed"
        icon={Gauge}
        disabled={factor === 1}
        share={1 / factor}
      />
    </>
  );
};

/** Video Speed Changer: makes videos faster or slower, with voices that stay natural. */
const VideoSpeedChanger = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default VideoSpeedChanger;
