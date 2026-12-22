import { useEffect, useRef, useState } from "react";

import type { TaskReply, TaskRequest } from "./worker-task";

export type TaskOutcome<Result> =
  { state: "done"; result: Result } | { state: "timeout" | "failed" };

/**
 * Runs a memoised task in a background worker and stops the worker when the task takes longer than
 * `timeLimit`, so a runaway regular expression can't freeze the page. `createWorker` must be a stable
 * function, written as `import.meta.env.SSR ? null : () => new Worker(new URL("./worker.ts", import.meta.url), { type: "module" })`
 * at the top of a module so the worker stays out of the server bundle.
 */
export const useWorkerTask = <Task, Result>(
  task: Task | null,
  createWorker: (() => Worker) | null,
  timeLimit = 1500,
): TaskOutcome<Result> | undefined => {
  const worker = useRef<Worker | null>(null);
  const lastId = useRef(0);
  const [latest, setLatest] = useState<{
    task: Task;
    outcome: TaskOutcome<Result>;
  } | null>(null);

  useEffect(() => {
    if (!createWorker || !task) return;
    const current = (worker.current ??= createWorker());
    const id = ++lastId.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = true;
    /** Shows an outcome and stops the clock. */
    const finish = (outcome: TaskOutcome<Result>) => {
      running = false;
      clearTimeout(timer);
      setLatest({ task, outcome });
    };
    /** Ends a worker that is stuck; the next task gets a new one. */
    const drop = () => {
      current.terminate();
      if (worker.current === current) worker.current = null;
    };
    /** Handles replies to this task only. */
    const listen = ({ data }: MessageEvent<TaskReply<Result>>) => {
      if (data.id !== id) return;
      if (data.state === "started")
        timer = setTimeout(() => {
          drop();
          finish({ state: "timeout" });
        }, timeLimit);
      else if (data.state === "done")
        finish({ state: "done", result: data.result });
      else finish({ state: "failed" });
    };
    /** Reports a worker that couldn't load or crashed. */
    const crash = () => {
      drop();
      finish({ state: "failed" });
    };
    current.addEventListener("message", listen);
    current.addEventListener("error", crash);
    current.postMessage({ id, task } satisfies TaskRequest<Task>);
    return () => {
      current.removeEventListener("message", listen);
      current.removeEventListener("error", crash);
      clearTimeout(timer);
      // An older task may be stuck, and would hold up the next one.
      if (running) drop();
    };
  }, [task, createWorker, timeLimit]);

  useEffect(
    () => () => {
      worker.current?.terminate();
      worker.current = null;
    },
    [],
  );

  return task ? latest?.outcome : undefined;
};
