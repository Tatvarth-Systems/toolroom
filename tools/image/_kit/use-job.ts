"use client";

import { useEffect, useRef, useState } from "react";

import type { JobInput, JobName, JobOutput } from "./jobs";
import { runJob } from "./run-job";

export type JobState<Output> = { output?: Output; error?: string };

/** Waits a moment, so that dragging doesn't start work at every step. */
const PAUSE = 250;

/** Runs a job by itself, and again whenever its settings change. Leave the input out while something is missing. */
export const useJob = <N extends JobName>(
  name: N,
  input: JobInput<N> | undefined,
  /** Ids of the pictures, since files can't be compared. */
  ids: string,
): JobState<JobOutput<N>> => {
  const [done, setDone] = useState<JobState<JobOutput<N>> & { key: string }>();
  const latest = useRef(input);
  const key = input && `${name} ${ids} ${JSON.stringify(input)}`;

  useEffect(() => {
    latest.current = input;
  });

  useEffect(() => {
    if (!key) return;
    const control = new AbortController();
    const timer = setTimeout(async () => {
      const state = await runJob(name, latest.current!, control.signal)
        .then((output) => ({ output }))
        .catch((problem: Error) => ({ error: problem.message }));
      if (!control.signal.aborted) setDone({ ...state, key });
    }, PAUSE);
    return () => {
      clearTimeout(timer);
      control.abort();
    };
  }, [name, key]);

  return done && done.key === key ? done : {};
};
