"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { useAwake, useTabTitle } from "@/tools/time/_kit/use-page";

import { writeTime } from "./clock";
import { startRecorder, type Recording } from "./recorder";
import type { VideoKind } from "./video-formats";

/** Records a stream, with pauses. The page asks before it is closed in the middle of a recording. */
export const useRecorder = (onDone: (recording: Recording) => void) => {
  const [state, setState] = useState<"idle" | "recording" | "paused">("idle");
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<ReturnType<typeof startRecorder>>(undefined);
  const isActive = state !== "idle";
  const finish = useEffectEvent(onDone);

  useAwake(state === "recording");
  useTabTitle(
    isActive
      ? `${state === "paused" ? "❚❚" : "●"} ${writeTime(seconds)}`
      : undefined,
  );
  useEffect(() => {
    if (!isActive) return;
    const timer = setInterval(
      () => setSeconds(recorder.current?.seconds() ?? 0),
      200,
    );
    /** Lets the browser ask whether the recording may be lost. */
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      clearInterval(timer);
      window.removeEventListener("beforeunload", warn);
    };
  }, [isActive]);
  useEffect(() => () => recorder.current?.drop(), []);

  // Set in an effect, so that the recorder always reaches the newest version of the page.
  const done = useRef<(recording: Recording) => void>(undefined);
  useEffect(() => {
    done.current = (recording) => {
      recorder.current = undefined;
      setState("idle");
      finish(recording);
    };
  }, []);

  /** Begins to record. */
  const start = (stream: MediaStream, stem: string, kind?: VideoKind) => {
    recorder.current?.drop();
    setSeconds(0);
    recorder.current = startRecorder(stream, stem, kind, (recording) =>
      done.current?.(recording),
    );
    setState("recording");
  };
  return {
    state,
    seconds,
    start,
    stop: () => recorder.current?.stop(),
    pause: () => {
      recorder.current?.pause();
      setState("paused");
    },
    resume: () => {
      recorder.current?.resume();
      setState("recording");
    },
  };
};

export type Recorder = ReturnType<typeof useRecorder>;
