import { useWorkerTask, type TaskOutcome } from "../_kit/use-worker-task";
import type { RegexReport, RegexTask } from "./run";

export type RegexOutcome = TaskOutcome<RegexReport>;

// The server never runs patterns, so the worker stays out of the server bundle.
const createWorker = import.meta.env.SSR
  ? null
  : () =>
      new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

/** Runs a memoised regex task in a background worker that is stopped when the pattern takes too long. */
export const useRegex = (task: RegexTask | null): RegexOutcome | undefined =>
  useWorkerTask<RegexTask, RegexReport>(task, createWorker);
