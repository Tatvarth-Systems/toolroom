"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { HashJob, HashReport } from "./password-hash-types";

type State = { busy: boolean; failed: boolean; report?: HashReport };

const IDLE: State = { busy: false, failed: false };

/** Runs slow password hashing in a worker, one job at a time; a new job or leaving the page stops the last one. */
export const useHashJob = () => {
  const [state, setState] = useState<State>(IDLE);
  const worker = useRef<Worker | null>(null);

  /** Stops the job, if any, and forgets its result. */
  const clear = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
    setState(IDLE);
  }, []);

  /** Starts a job. */
  const run = useCallback(
    (job: HashJob) => {
      // The server never hashes, so this keeps the worker and its libraries out of the server bundle.
      if (import.meta.env.SSR) return;
      clear();
      const current = new Worker(
        new URL("./password-worker.ts", import.meta.url),
        { type: "module" },
      );
      worker.current = current;
      setState({ busy: true, failed: false });
      /** Shows the outcome and ends the worker. */
      const finish = (next: State) => {
        current.terminate();
        if (worker.current === current) setState(next);
      };
      current.onmessage = ({ data }: MessageEvent<HashReport>) =>
        finish({ busy: false, failed: false, report: data });
      current.onerror = () => finish({ busy: false, failed: true });
      current.postMessage(job);
    },
    [clear],
  );

  useEffect(() => () => worker.current?.terminate(), []);

  return { ...state, run, clear };
};
