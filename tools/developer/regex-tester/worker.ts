import { runRegex, type RegexReport, type RegexTask } from "./run";

export type RegexRequest = { id: number; task: RegexTask };
export type RegexReply =
  | { id: number; state: "started" }
  | { id: number; state: "done"; report: RegexReport }
  | { id: number; state: "failed" };

addEventListener("message", ({ data }: MessageEvent<RegexRequest>) => {
  const { id, task } = data;
  // Tells the page that the clock can start: loading this file doesn't count.
  postMessage({ id, state: "started" } satisfies RegexReply);
  try {
    postMessage({
      id,
      state: "done",
      report: runRegex(task),
    } satisfies RegexReply);
  } catch {
    postMessage({ id, state: "failed" } satisfies RegexReply);
  }
});
