/**
 * Work that runs in the PDF worker, by name. Each entry loads its code only when it is asked for.
 * Pages may import types from here but never the module itself, or pdf-lib would end up in them.
 */
export const jobs = {
  merge: () => import("../merge-pdf/logic").then((m) => m.mergePdfs),
  split: () => import("../split-pdf/logic").then((m) => m.splitPdf),
  pages: () => import("./pages").then((m) => m.buildPages),
  sample: () => import("./sample").then((m) => m.makeSample),
};

type Jobs = typeof jobs;
export type JobName = keyof Jobs;
type JobRun<N extends JobName> = Awaited<ReturnType<Jobs[N]>>;
export type JobInput<N extends JobName> = Parameters<JobRun<N>>[0];
export type JobOutput<N extends JobName> = Awaited<ReturnType<JobRun<N>>>;

export type JobReply<Output = unknown> =
  | { state: "progress"; done: number; total: number }
  | { state: "done"; output: Output }
  | { state: "failed"; message: string };
