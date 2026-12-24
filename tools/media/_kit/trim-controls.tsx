"use client";

import { Pause, Play } from "lucide-react";

import { Button } from "@/components/ui/button";

import { writeTime } from "./clock";
import { TimeField } from "./time-field";
import { moveEnd } from "./timeline";
import type { Range } from "./types";

/** Play button, time fields and buttons that set the marks to where the player is. */
export const TrimControls = ({
  range,
  duration,
  now,
  isPlaying,
  canPlay = true,
  length,
  playLabel = "Play result",
  onRange,
  onSeek,
  onPlay,
  onPause,
}: {
  range: Range;
  duration: number;
  now: number;
  isPlaying: boolean;
  canPlay?: boolean;
  /** Length of the result in seconds. */
  length: number;
  playLabel?: string;
  onRange: (range: Range) => void;
  onSeek: (time: number) => void;
  onPlay: () => void;
  onPause: () => void;
}) => (
  <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
    {canPlay && (
      <Button variant="secondary" onClick={isPlaying ? onPause : onPlay}>
        {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        {isPlaying ? "Pause" : playLabel}
      </Button>
    )}
    {(["start", "end"] as const).map((end) => (
      <div key={end} className="flex items-end gap-2">
        <TimeField
          label={end === "start" ? "Start" : "End"}
          value={range[end]}
          onChange={(time) => {
            const next = moveEnd(range, end, time, duration);
            onRange(next);
            onSeek(next[end]);
          }}
        />
        {canPlay && (
          <Button
            variant="ghost"
            size="sm"
            className="mb-1"
            onClick={() => onRange(moveEnd(range, end, now, duration))}
          >
            {end === "start" ? "Start here" : "End here"}
          </Button>
        )}
      </div>
    ))}
    <p className="pb-2 text-sm text-muted tabular-nums">
      Player at {writeTime(now, 1)} · Result {writeTime(length, 1)}
    </p>
  </div>
);
