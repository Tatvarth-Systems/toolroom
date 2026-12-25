"use client";

import { Pause, Play, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { writeTime } from "./clock";
import type { Recorder } from "./use-recorder";

/** Time and buttons while something is being recorded. */
export const RecorderBar = ({
  recorder: { state, seconds, stop, pause, resume },
}: {
  recorder: Recorder;
}) => (
  <div className="flex flex-wrap items-center gap-3">
    <p className="flex items-center gap-2 text-2xl font-semibold tabular-nums">
      <span
        aria-hidden="true"
        className={cn(
          "size-3 rounded-full",
          state === "paused"
            ? "bg-muted"
            : "bg-danger motion-safe:animate-pulse",
        )}
      />
      {writeTime(seconds)}
    </p>
    <span role="status" className="text-sm text-muted">
      {state === "paused" ? "Paused" : "Recording"}
    </span>
    <div className="flex gap-2">
      <Button variant="secondary" onClick={state === "paused" ? resume : pause}>
        {state === "paused" ? (
          <Play aria-hidden="true" />
        ) : (
          <Pause aria-hidden="true" />
        )}
        {state === "paused" ? "Go on" : "Pause"}
      </Button>
      <Button onClick={stop}>
        <Square aria-hidden="true" />
        Finish
      </Button>
    </div>
  </div>
);
