import { jobs, type JobName, type JobReply } from "./jobs";
import { explainProblem } from "./problems";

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
      const output = await run(data.input, (done, total) =>
        reply({ state: "progress", done, total }),
      );
      reply({ state: "done", output });
    } catch (problem) {
      reply({ state: "failed", message: explainProblem(problem) });
    }
  },
);
