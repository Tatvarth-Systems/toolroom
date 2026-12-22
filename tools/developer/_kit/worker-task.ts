/** Messages between a page and a worker that runs one kind of task, such as a regular expression. */

export type TaskRequest<Task> = { id: number; task: Task };
export type TaskReply<Result> =
  | { id: number; state: "started" }
  | { id: number; state: "done"; result: Result }
  | { id: number; state: "failed" };

/** Answers task messages in a worker file by running `run` on each one. */
export const serveTasks = <Task, Result>(run: (task: Task) => Result) => {
  addEventListener("message", ({ data }: MessageEvent<TaskRequest<Task>>) => {
    const { id, task } = data;
    // Tells the page that the clock can start: loading the worker doesn't count.
    postMessage({ id, state: "started" } satisfies TaskReply<Result>);
    try {
      postMessage({
        id,
        state: "done",
        result: run(task),
      } satisfies TaskReply<Result>);
    } catch {
      postMessage({ id, state: "failed" } satisfies TaskReply<Result>);
    }
  });
};
