import { useEffect, useRef, useState } from "react";

import type { RegexReport, RegexTask } from "./run";
import type { RegexReply, RegexRequest } from "./worker";

/** A pattern that takes longer than this is stopped. */
const TIME_LIMIT = 1500;

export type RegexOutcome =
  { state: "done"; report: RegexReport } | { state: "timeout" | "failed" };

/** Runs a memoised task in a background worker that is stopped when the pattern takes too long. */
export const useRegex = (task: RegexTask | null): RegexOutcome | undefined => {
  const worker = useRef<Worker | null>(null);
  const lastId = useRef(0);
  const [result, setResult] = useState<{
    task: RegexTask;
    outcome: RegexOutcome;
  } | null>(null);

  useEffect(() => {
    // The server never runs patterns, so this keeps the worker out of the server bundle.
    if (import.meta.env.SSR || !task) return;
    const current = (worker.current ??= new Worker(
      new URL("./worker.ts", import.meta.url),
      { type: "module" },
    ));
    const id = ++lastId.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = true;
    /** Shows an outcome and stops the clock. */
    const finish = (outcome: RegexOutcome) => {
      running = false;
      clearTimeout(timer);
      setResult({ task, outcome });
    };
    /** Ends a worker that is stuck; the next task gets a new one. */
    const drop = () => {
      current.terminate();
      if (worker.current === current) worker.current = null;
    };
    /** Handles replies to this task only. */
    const listen = ({ data }: MessageEvent<RegexReply>) => {
      if (data.id !== id) return;
      if (data.state === "started")
        timer = setTimeout(() => {
          drop();
          finish({ state: "timeout" });
        }, TIME_LIMIT);
      else if (data.state === "done")
        finish({ state: "done", report: data.report });
      else finish({ state: "failed" });
    };
    /** Reports a worker that couldn't load or crashed. */
    const crash = () => {
      drop();
      finish({ state: "failed" });
    };
    current.addEventListener("message", listen);
    current.addEventListener("error", crash);
    current.postMessage({ id, task } satisfies RegexRequest);
    return () => {
      current.removeEventListener("message", listen);
      current.removeEventListener("error", crash);
      clearTimeout(timer);
      // An older task may be stuck, and would hold up the next one.
      if (running) drop();
    };
  }, [task]);

  useEffect(
    () => () => {
      worker.current?.terminate();
      worker.current = null;
    },
    [],
  );

  return task ? result?.outcome : undefined;
};
