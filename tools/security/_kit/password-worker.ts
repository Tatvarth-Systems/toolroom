import { runHashJob } from "./password-hash";
import type { HashJob } from "./password-hash-types";

addEventListener("message", ({ data }: MessageEvent<HashJob>) => {
  postMessage(runHashJob(data));
});
