import { jobs, type JobName, type JobReply } from "./jobs";
import { explainProblem } from "./problems";

/** Progress is told ten times a second at most, since long files are made of many small pieces. */
const PAUSE = 100;

/** Sends a message to the page. */
const reply = (message: JobReply) => postMessage(message);

addEventListener(
  "message",
  async ({ data }: MessageEvent<{ name: JobName; input: unknown }>) => {
    try {
      const run = (await jobs[data.name]()) as (
        input: unknown,
        report: (done: number, total: number) => void,
      ) => Promise<unknown>;
      let told = 0;
      const output = await run(data.input, (done, total) => {
        const now = performance.now();
        if (now - told < PAUSE) return;
        told = now;
        reply({ state: "progress", done, total });
      });
      reply({ state: "done", output });
    } catch (problem) {
      reply({ state: "failed", message: explainProblem(problem) });
    }
  },
);
