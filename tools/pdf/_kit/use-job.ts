"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { JobInput, JobName, JobOutput } from "./jobs";
import { runJob } from "./run-job";

type JobState<N extends JobName> = {
  input: JobInput<N>;
  progress?: { done: number; total: number };
  output?: JobOutput<N>;
  error?: string;
};

/**
 * Runs one kind of job at a time. The outcome belongs to the exact input it was made from, so pass
 * the current input to `read` and a result vanishes as soon as the visitor changes a setting.
 */
export const useJob = <N extends JobName>(name: N) => {
  const [state, setState] = useState<JobState<N>>();
  const running = useRef<AbortController | null>(null);

  /** Stops the job and forgets it. */
  const cancel = useCallback(() => {
    running.current?.abort();
    running.current = null;
    setState(undefined);
  }, []);
  useEffect(() => () => running.current?.abort(), []);

  /** Starts a job and gives its output, or undefined when it failed or was cancelled. */
  const run = useCallback(
    async (input: JobInput<N>): Promise<JobOutput<N> | undefined> => {
      running.current?.abort();
      const control = new AbortController();
      running.current = control;
      setState({ input });
      try {
        const output = await runJob(name, input, {
          signal: control.signal,
          report: (done, total) =>
            setState({ input, progress: { done, total } }),
        });
        setState({ input, output });
        return output;
      } catch (problem) {
        if (!control.signal.aborted)
          setState({
            input,
            error: problem instanceof Error ? problem.message : String(problem),
          });
        return undefined;
      }
    },
    [name],
  );

  /** Gives the state of the job that belongs to this input. */
  const read = (input: JobInput<N> | null) => {
    const current = state && state.input === input ? state : undefined;
    return {
      busy: Boolean(current && !current.output && !current.error),
      progress: current?.progress,
      output: current?.output,
      error: current?.error,
    };
  };

  return { run, cancel, read };
};
