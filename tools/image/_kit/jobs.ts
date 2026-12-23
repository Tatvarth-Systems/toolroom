/** Work that runs in the image worker, by name; pages may import types from here but never the module itself. */
export const jobs = {
  look: () => import("./look").then((m) => m.lookAt),
  open: () => import("./open").then((m) => m.openPicture),
  make: () => import("./make").then((m) => m.makePicture),
};

type Jobs = typeof jobs;
export type JobName = keyof Jobs;
type JobRun<N extends JobName> = Awaited<ReturnType<Jobs[N]>>;
export type JobInput<N extends JobName> = Parameters<JobRun<N>>[0];
export type JobOutput<N extends JobName> = Awaited<ReturnType<JobRun<N>>>;

export type JobReply<Output = unknown> =
  { state: "done"; output: Output } | { state: "failed"; message: string };
