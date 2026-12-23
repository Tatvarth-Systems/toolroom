"use client";

import { useEffect } from "react";

import type { JobInput, JobName } from "./jobs";
import { useJob } from "./use-job";

/** Runs a job by itself whenever its input changes, for looking into files right after they were chosen. */
export const useAutoJob = <N extends JobName>(
  name: N,
  input: JobInput<N> | null,
) => {
  const { run, cancel, read } = useJob(name);
  useEffect(() => {
    if (input) void run(input);
    else cancel();
  }, [input, run, cancel]);
  return { ...read(input), cancel };
};
