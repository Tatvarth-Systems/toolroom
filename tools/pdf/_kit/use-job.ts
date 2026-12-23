"use client";

import type { JobInput, JobName, JobOutput } from "./jobs";
import { runJob } from "./run-job";
import { useTask } from "./use-task";

/** Runs one kind of worker job at a time. Pass the current input to `read` to get only what belongs to it. */
export const useJob = <N extends JobName>(name: N) =>
  useTask<JobInput<N>, JobOutput<N>>((input, options) =>
    runJob(name, input, options),
  );
