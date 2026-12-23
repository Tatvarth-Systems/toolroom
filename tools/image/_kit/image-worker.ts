import { jobs, type JobName, type JobReply } from "./jobs";
import { explainProblem, Problem } from "./problems";

/** Finds what can be handed over without copying it. */
const transfersIn = (value: unknown): Transferable[] => {
  if (value instanceof Uint8Array) return [value.buffer as ArrayBuffer];
  if (value instanceof ImageBitmap) return [value];
  if (Array.isArray(value)) return value.flatMap(transfersIn);
  if (typeof value === "object" && value !== null && !(value instanceof Blob))
    return Object.values(value).flatMap(transfersIn);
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
      ) => Promise<unknown>;
      const output = await run(data.input);
      reply({ state: "done", output }, [...new Set(transfersIn(output))]);
    } catch (problem) {
      // A Problem is told to the visitor; anything else is a fault of the program.
      if (!(problem instanceof Problem)) console.error(problem);
      reply({ state: "failed", message: explainProblem(problem) });
    }
  },
);
