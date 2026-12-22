import type { ChecksumName, Checksums } from "./logic";
import type { HashReply, HashRequest } from "./worker";

/** Hashes a file in a background worker; gives undefined when it is stopped or the file can't be read. */
export const hashFile = (
  file: File,
  types: readonly ChecksumName[],
  onProgress: (done: number) => void,
  signal: AbortSignal,
): Promise<Checksums | undefined> =>
  new Promise((resolve) => {
    // The server never hashes, so this keeps the worker and its library out of the server bundle.
    if (import.meta.env.SSR || signal.aborted) return resolve(undefined);
    const worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });
    /** Ends the worker and hands over the result. */
    const finish = (checksums?: Checksums) => {
      worker.terminate();
      resolve(checksums);
    };
    signal.addEventListener("abort", () => finish(), { once: true });
    worker.onerror = () => finish();
    worker.onmessage = ({ data }: MessageEvent<HashReply>) => {
      if (data.state === "progress") onProgress(data.done);
      else finish(data.state === "finished" ? data.checksums : undefined);
    };
    worker.postMessage({ file, types } satisfies HashRequest);
  });
