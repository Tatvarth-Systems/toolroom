import type { JobInput, JobName, JobOutput, JobReply } from "./jobs";

/** The worker is kept between jobs, because loading the codecs again for every picture would take time. */
let worker: Worker | undefined;
/** Ends the worker after a while, which gives its memory back. */
let rest: ReturnType<typeof setTimeout> | undefined;
/** Jobs run one after another, so that only one picture is unpacked at a time. */
let queue: Promise<unknown> = Promise.resolve();

const REST_AFTER = 30_000;

/** Ends the worker; the next job starts a new one. */
const stop = () => {
  worker?.terminate();
  worker = undefined;
};

/** Runs one job in the worker. */
const perform = <N extends JobName>(
  name: N,
  input: JobInput<N>,
  signal?: AbortSignal,
): Promise<JobOutput<N>> =>
  new Promise((resolve, reject) => {
    // Keeps the worker and its libraries out of the server bundle.
    if (import.meta.env.SSR) return;
    if (signal?.aborted) {
      reject(new DOMException("Cancelled", "AbortError"));
      return;
    }
    clearTimeout(rest);
    worker ??= new Worker(new URL("./image-worker.ts", import.meta.url), {
      type: "module",
    });
    /** Tidies up, then passes on the outcome. */
    const finish = (settle: () => void) => {
      signal?.removeEventListener("abort", cancel);
      rest = setTimeout(stop, REST_AFTER);
      settle();
    };
    /** Stops at once; the caller has lost interest. */
    const cancel = () => {
      stop();
      finish(() => reject(new DOMException("Cancelled", "AbortError")));
    };
    worker.onmessage = ({ data }: MessageEvent<JobReply<JobOutput<N>>>) =>
      finish(() =>
        data.state === "done"
          ? resolve(data.output)
          : reject(new Error(data.message)),
      );
    worker.onerror = () => {
      stop();
      finish(() =>
        reject(
          new Error(
            "The image engine couldn't start or ran out of memory. Reload the page and try again.",
          ),
        ),
      );
    };
    signal?.addEventListener("abort", cancel);
    worker.postMessage({ name, input });
  });

/** Runs a job in the image worker once the ones before it are done. */
export const runJob = <N extends JobName>(
  name: N,
  input: JobInput<N>,
  signal?: AbortSignal,
): Promise<JobOutput<N>> => {
  const result = queue.then(() => perform(name, input, signal));
  queue = result.catch(() => undefined);
  return result;
};
