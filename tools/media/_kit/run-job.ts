import type { JobInput, JobName, JobOutput, JobReply } from "./jobs";
import type { Report } from "./types";

/** Runs a job in a worker of its own, which ends with the job or when it is cancelled. */
export const runJob = <N extends JobName>(
  name: N,
  input: JobInput<N>,
  { report, signal }: { report?: Report; signal?: AbortSignal } = {},
): Promise<JobOutput<N>> =>
  new Promise((resolve, reject) => {
    // Keeps the worker and its libraries out of the server bundle.
    if (import.meta.env.SSR) return;
    const worker = new Worker(new URL("./media-worker.ts", import.meta.url), {
      type: "module",
    });
    /** Ends the worker, then passes on the outcome. */
    const finish = (settle: () => void) => {
      worker.terminate();
      signal?.removeEventListener("abort", cancel);
      settle();
    };
    /** Stops at once; the caller has lost interest. */
    const cancel = () =>
      finish(() => reject(new DOMException("Cancelled", "AbortError")));
    worker.onmessage = ({ data }: MessageEvent<JobReply<JobOutput<N>>>) => {
      if (data.state === "progress") report?.(data.done, data.total);
      else if (data.state === "done") finish(() => resolve(data.output));
      else finish(() => reject(new Error(data.message)));
    };
    worker.onerror = () =>
      finish(() =>
        reject(
          new Error(
            "The media engine couldn't start or ran out of memory. Reload the page and try again.",
          ),
        ),
      );
    if (signal?.aborted) cancel();
    else {
      signal?.addEventListener("abort", cancel);
      worker.postMessage({ name, input });
    }
  });
