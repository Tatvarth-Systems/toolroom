"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Report } from "./document";

/** Work that can be watched and stopped. */
export type Task<Input, Output> = (
  input: Input,
  options: { report: Report; signal: AbortSignal },
) => Promise<Output>;

type TaskState<Input, Output> = {
  input: Input;
  progress?: { done: number; total: number };
  output?: Output;
  error?: string;
};

/** Runs one task at a time. An outcome belongs to the exact input it was made from, so it vanishes when `read` gets another one. */
export const useTask = <Input, Output>(task: Task<Input, Output>) => {
  const [state, setState] = useState<TaskState<Input, Output>>();
  const running = useRef<AbortController | null>(null);
  const latest = useRef(task);
  useEffect(() => {
    latest.current = task;
  }, [task]);

  /** Stops the task and forgets it. */
  const cancel = useCallback(() => {
    running.current?.abort();
    running.current = null;
    setState(undefined);
  }, []);
  useEffect(() => () => running.current?.abort(), []);

  /** Starts the task and gives its output, or undefined when it failed or was stopped. */
  const run = useCallback(async (input: Input): Promise<Output | undefined> => {
    running.current?.abort();
    const control = new AbortController();
    const { signal } = control;
    running.current = control;
    setState({ input });
    try {
      const output = await latest.current(input, {
        signal,
        report: (done, total) =>
          !signal.aborted && setState({ input, progress: { done, total } }),
      });
      if (signal.aborted) return undefined;
      setState({ input, output });
      return output;
    } catch (problem) {
      if (!signal.aborted)
        setState({
          input,
          error: problem instanceof Error ? problem.message : String(problem),
        });
      return undefined;
    }
  }, []);

  /** Gives the state of the task that belongs to this input. */
  const read = (input: Input | null) => {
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
