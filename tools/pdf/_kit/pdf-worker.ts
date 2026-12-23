import { jobs, type JobName, type JobReply } from "./jobs";
import { explainProblem } from "./problems";

/** Finds the byte buffers in a result, which can be handed over without copying. */
const buffersIn = (value: unknown): ArrayBuffer[] => {
  if (value instanceof Uint8Array) return [value.buffer as ArrayBuffer];
  if (Array.isArray(value)) return value.flatMap(buffersIn);
  if (typeof value === "object" && value !== null && !(value instanceof Blob))
    return Object.values(value).flatMap(buffersIn);
  return [];
};

/** Sends a message to the page. */
const reply = (message: JobReply, transfer: Transferable[] = []) =>
  postMessage(message, { transfer });

addEventListener(
  "message",
  async ({ data }: MessageEvent<{ name: JobName; input: unknown }>) => {
    try {
      const run = (await jobs[data.name]()) as (
        input: unknown,
        report: (done: number, total: number) => void,
      ) => Promise<unknown>;
      const output = await run(data.input, (done, total) =>
        reply({ state: "progress", done, total }),
      );
      reply({ state: "done", output }, [...new Set(buffersIn(output))]);
    } catch (problem) {
      reply({ state: "failed", message: explainProblem(problem) });
    }
  },
);
