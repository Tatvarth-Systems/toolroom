"use client";

import { Pause, Play } from "lucide-react";

import { Button } from "@/components/ui/button";

import { writeTime } from "./clock";
import type { usePlayer } from "./use-player";

/** Play button and a slider through the whole video. */
export const PlayBar = ({
  player,
  duration,
}: {
  player: Pick<
    ReturnType<typeof usePlayer>,
    "now" | "isPlaying" | "seek" | "play" | "pause"
  >;
  duration: number;
}) => {
  const { now, isPlaying, seek, play, pause } = player;
  return (
    <div className="flex items-center gap-3">
      <Button
        variant="secondary"
        size="icon"
        aria-label={isPlaying ? "Pause" : "Play"}
        onClick={() =>
          isPlaying ? pause() : play([{ start: 0, end: duration }])
        }
      >
        {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </Button>
      <input
        type="range"
        aria-label="Moment"
        min={0}
        max={duration}
        step={0.1}
        value={Math.min(now, duration)}
        aria-valuetext={writeTime(now, 1)}
        onChange={(event) => seek(Number(event.target.value))}
        className="h-6 min-w-0 flex-1 cursor-pointer accent-accent"
      />
      <span className="text-sm text-muted tabular-nums">
        {writeTime(now)} / {writeTime(duration)}
      </span>
    </div>
  );
};
